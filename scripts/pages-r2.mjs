import { createHash } from "node:crypto";
import { readdir, readFile, writeFile, mkdir, rm } from "node:fs/promises";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const MEDIA_DIRS = ["img", "thumb", "audio"];
const PACK_PREFIX = "word-atlas-packs/v1/";
// Each pack is a Pages static asset, which has a 25 MiB maximum.
const MAX_PACK_SIZE = 16 * 1024 * 1024;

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
export async function packMedia(root, output) {
  const groups = new Map();
  const packs = [];
  const packSizes = [];
  const entries = Object.create(null);
  let bytes = 0;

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

  await mkdir(join(output, PACK_PREFIX), { recursive: true });

  for (const [, keys] of [...groups].sort(([a], [b]) => a.localeCompare(b))) {
    let parts = [];
    let size = 0;
    let positions = [];

    async function flush() {
      if (!parts.length) return;
      const buffer = Buffer.concat(parts, size);
      const objectKey = `${PACK_PREFIX}${hash(buffer)}.bin`;
      await writeFile(join(output, objectKey), buffer);
      const packIndex = packs.push(objectKey) - 1;
      packSizes.push(size);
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

  return { packs, packSizes, entries, bytes };
}

export async function preparePages(dist, generated) {
  const atlas = join(dist, "atlas");
  const result = await packMedia(atlas, dist);

  // Publish the index only after every referenced Pages pack has been written.
  await mkdir(generated, { recursive: true });
  const source = `export const packs = ${JSON.stringify(result.packs)};\nexport const packSizes = ${JSON.stringify(result.packSizes)};\nexport const entries = ${JSON.stringify(result.entries)};\n`;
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
    "/index.html\n  Cache-Control: no-cache\n/sw.js\n  Cache-Control: no-cache\n/atlas/index.json\n  Cache-Control: no-cache\n/atlas/entries/*\n  Cache-Control: no-cache\n/assets/*\n  Cache-Control: public, max-age=31536000, immutable\n/word-atlas-packs/*\n  Cache-Control: public, max-age=31536000, immutable\n",
    "utf8",
  );
  for (const dir of MEDIA_DIRS) await rm(join(atlas, dir), { recursive: true });
  return result;
}

async function main() {
  const config = JSON.parse(await readFile("wrangler.json", "utf8"));
  const result = await preparePages(
    resolve(config.pages_build_output_dir),
    resolve(".pages-generated"),
  );
  console.log(
    `Pages media: ${Object.keys(result.entries).length} files, ${(result.bytes / 1048576).toFixed(1)} MiB, ${result.packs.length} static packs. R2 will be populated on demand by the ATLAS_MEDIA binding.`,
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
