import { createHash } from "node:crypto";
import { readdir, readFile, writeFile, mkdir, rm } from "node:fs/promises";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { setTimeout as delay } from "node:timers/promises";

const MEDIA_DIRS = ["img", "thumb", "audio"];
const PACK_PREFIX = "word-atlas-packs/v1/";
const MAX_PACK_SIZE = 32 * 1024 * 1024;

function hash(value) {
  return createHash("sha256").update(value).digest("hex");
}

async function walk(root, prefix) {
  const files = [];
  for (const item of await readdir(join(root, prefix), {
    withFileTypes: true,
  })) {
    const key = `${prefix}/${item.name}`;
    if (item.isDirectory()) files.push(...(await walk(root, key)));
    else if (item.isFile()) files.push(key);
  }
  return files.sort();
}

// Group by a stable hash of the filename, so changing a media file does not
// shift pack boundaries across the entire dataset. Packs are immutable by hash.
export async function packMedia(root, store) {
  const groups = new Map();
  const packs = [];
  const entries = Object.create(null);
  let bytes = 0;
  let uploaded = 0;

  for (const dir of MEDIA_DIRS) {
    const files = await walk(root, dir);
    if (!files.length)
      throw new Error(
        `No media files found in ${dir}; use a complete repository checkout.`,
      );
    for (const key of files) {
      const group = hash(key).slice(0, 2);
      if (!groups.has(group)) groups.set(group, []);
      groups.get(group).push(key);
    }
  }

  for (const [, keys] of [...groups].sort(([a], [b]) => a.localeCompare(b))) {
    let parts = [];
    let size = 0;
    let positions = [];

    async function flush() {
      if (!parts.length) return;
      const buffer = Buffer.concat(parts, size);
      const objectKey = `${PACK_PREFIX}${hash(buffer)}.bin`;
      if (await store.putIfMissing(objectKey, buffer)) uploaded++;
      const packIndex = packs.push(objectKey) - 1;
      for (const [key, offset, length] of positions)
        entries[key] = [packIndex, offset, length];
      bytes += size;
      parts = [];
      positions = [];
      size = 0;
    }

    for (const key of keys.sort()) {
      const data = await readFile(join(root, key));
      if (!data.length || data.length > MAX_PACK_SIZE)
        throw new Error(`Unexpected media file size: ${key}`);
      if (size + data.length > MAX_PACK_SIZE) await flush();
      positions.push([key, size, data.length]);
      parts.push(data);
      size += data.length;
    }
    await flush();
  }

  return { packs, entries, bytes, uploaded };
}

export async function openR2Store(accountId, token, bucket, fetcher = fetch) {
  if (!/^[a-f\d]{32}$/i.test(accountId ?? "") || !token) {
    throw new Error(
      "Set CF_ACCOUNT_ID and CF_R2_API_TOKEN in Cloudflare Pages production settings.",
    );
  }
  const base = `https://api.cloudflare.com/client/v4/accounts/${accountId}/r2/buckets`;
  const bucketUrl = `${base}/${encodeURIComponent(bucket)}`;
  async function api(url, options = {}, accepted = []) {
    for (let attempt = 0; attempt < 5; attempt++) {
      let response;
      try {
        response = await fetcher(url, {
          ...options,
          headers: { Authorization: `Bearer ${token}`, ...options.headers },
          signal: AbortSignal.timeout(120_000),
        });
      } catch {
        if (attempt === 4)
          throw new Error("Unable to reach Cloudflare R2 API after retries.");
        await delay(1000 * 2 ** attempt);
        continue;
      }
      if ((response.status === 429 || response.status >= 500) && attempt < 4) {
        const retryAfter = Number(response.headers.get("Retry-After"));
        await response.body?.cancel();
        await delay(
          Math.max(
            1000 * 2 ** attempt,
            Math.min(60_000, (retryAfter || 0) * 1000),
          ),
        );
        continue;
      }
      const body = await response.json();
      if (response.ok && body.success) return body;
      if (accepted.includes(response.status)) return null;
      throw new Error(
        `R2 API request failed (HTTP ${response.status}; codes: ${body.errors?.map((error) => error.code).join(", ") || "unknown"}). Check the account, token permissions and R2 subscription.`,
      );
    }
    throw new Error("R2 API retries exhausted.");
  }

  let existingBucket = await api(bucketUrl, {}, [404]);
  if (!existingBucket) {
    await api(
      base,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: bucket, storage_class: "Standard" }),
      },
      [409],
    );
    existingBucket = await api(bucketUrl);
  }
  if (existingBucket.result.storage_class !== "Standard") {
    throw new Error(
      "The configured R2 bucket must use Standard storage for this deployment.",
    );
  }

  const objects = new Map();
  let cursor;
  do {
    const query = new URLSearchParams({
      prefix: PACK_PREFIX,
      per_page: "1000",
    });
    if (cursor) query.set("cursor", cursor);
    const result = await api(`${bucketUrl}/objects?${query}`);
    for (const item of result.result) objects.set(item.key, item.size);
    cursor = result.result_info?.is_truncated
      ? result.result_info.cursor
      : undefined;
    if (result.result_info?.is_truncated && !cursor)
      throw new Error("R2 list response is missing its pagination cursor.");
  } while (cursor);

  return {
    async putIfMissing(key, data) {
      if (objects.get(key) === data.length) return false;
      const encodedKey = key.split("/").map(encodeURIComponent).join("/");
      const response = await api(`${bucketUrl}/objects/${encodedKey}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/octet-stream",
          "cf-r2-storage-class": "Standard",
        },
        body: data,
      });
      if (Number(response.result?.size) !== data.length)
        throw new Error(`R2 upload size mismatch: ${key}`);
      objects.set(key, data.length);
      return true;
    },
  };
}

export async function preparePages(dist, store, generated) {
  const atlas = join(dist, "atlas");
  const result = await packMedia(atlas, store);

  // Publish the index only after every referenced R2 pack has been verified.
  await mkdir(generated, { recursive: true });
  const source = `export const packs = ${JSON.stringify(result.packs)};\nexport const entries = ${JSON.stringify(result.entries)};\n`;
  await writeFile(join(generated, "media-index.mjs"), source, "utf8");

  // Keep dataset JSON, app assets and service worker on Pages. Only requests
  // for large media should invoke a Pages Function and use its request quota.
  await writeFile(
    join(dist, "_routes.json"),
    JSON.stringify({
      version: 1,
      include: MEDIA_DIRS.map((dir) => `/atlas/${dir}/*`),
      exclude: [],
    }),
    "utf8",
  );
  const sw = join(dist, "sw.js");
  const worker = await readFile(sw, "utf8");
  const version = hash(source + worker).slice(0, 16);
  await writeFile(
    sw,
    worker.replace(
      /const VERSION = "[^"]+";/,
      `const VERSION = "atlas-pages-${version}";`,
    ),
    "utf8",
  );
  await writeFile(
    join(dist, "_headers"),
    "/index.html\n  Cache-Control: no-cache\n/sw.js\n  Cache-Control: no-cache\n/atlas/index.json\n  Cache-Control: no-cache\n/atlas/entries/*\n  Cache-Control: no-cache\n/assets/*\n  Cache-Control: public, max-age=31536000, immutable\n",
    "utf8",
  );
  for (const dir of MEDIA_DIRS) await rm(join(atlas, dir), { recursive: true });
  return result;
}

async function main() {
  const config = JSON.parse(await readFile("wrangler.json", "utf8"));
  const bucket = config.r2_buckets.find(
    (binding) => binding.binding === "ATLAS_MEDIA",
  )?.bucket_name;
  if (!bucket) throw new Error("Missing ATLAS_MEDIA bucket in wrangler.json.");
  const store = await openR2Store(
    process.env.CF_ACCOUNT_ID,
    process.env.CF_R2_API_TOKEN,
    bucket,
  );
  const result = await preparePages(
    resolve(config.pages_build_output_dir),
    store,
    resolve(".pages-generated"),
  );
  console.log(
    `Pages media: ${Object.keys(result.entries).length} files, ${(result.bytes / 1048576).toFixed(1)} MiB, ${result.packs.length} packs (${result.uploaded} uploaded).`,
  );
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(resolve(process.argv[1])).href
) {
  main().catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
