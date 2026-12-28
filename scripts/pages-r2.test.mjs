import assert from "node:assert/strict";
import {
  access,
  mkdtemp,
  mkdir,
  readFile,
  writeFile,
  rm,
} from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { packMedia, preparePages } from "./pages-r2.mjs";
import { serveMedia } from "./pages-media-response.mjs";

const fixtures = {
  "img/word.webp": "image bytes",
  "thumb/word.webp": "thumbnail bytes",
  "audio/uk/word.mp3": "audio example bytes",
};

async function writeFixtures(root, files) {
  for (const [key, content] of Object.entries(files)) {
    const path = join(root, key);
    await mkdir(dirname(path), { recursive: true });
    await writeFile(path, content);
  }
}

test("content-addressed Pages packs hydrate R2 and serve full and ranged media", async () => {
  const root = await mkdtemp(join(tmpdir(), "atlas-media-test-"));
  try {
    const source = join(root, "atlas");
    const output = join(root, "dist");
    await writeFixtures(source, fixtures);
    const first = await packMedia(source, output);
    const second = await packMedia(source, output);
    assert.deepEqual(first, second);

    for (const [key, content] of Object.entries(fixtures)) {
      const [packIndex, offset, size] = first.entries[key];
      const pack = await readFile(join(output, first.packs[packIndex]));
      assert.equal(pack.length, first.packSizes[packIndex]);
      assert.equal(pack.subarray(offset, offset + size).toString(), content);
    }

    const objects = new Map();
    const tasks = [];
    let assetReads = 0;
    const bucket = {
      async get(key, { range }) {
        const data = objects.get(key);
        return (
          data && {
            body: data.subarray(range.offset, range.offset + range.length),
          }
        );
      },
      async put(key, data, options) {
        assert.equal(options.onlyIf.get("If-None-Match"), "*");
        if (!objects.has(key)) objects.set(key, Buffer.from(data));
      },
    };
    const assets = {
      async fetch(url) {
        assetReads++;
        return new Response(
          await readFile(join(output, url.pathname.slice(1))),
        );
      },
    };
    const serve = (key, init, media = first, storage = bucket) =>
      serveMedia(
        new Request(`https://example.test/atlas/${key}`, init),
        {
          bucket: storage,
          assets,
          waitUntil: (promise) => tasks.push(promise),
        },
        media,
      );

    // The first read succeeds with an empty R2. Subsequent reads use R2.
    for (const [key, content] of Object.entries(fixtures)) {
      const response = await serve(key);
      assert.equal(response.status, 200);
      assert.equal(await response.text(), content);
      assert.equal(
        response.headers.get("Content-Length"),
        String(content.length),
      );
      await Promise.all(tasks.splice(0));
    }
    assert.equal(objects.size, new Set(first.packs).size);
    const coldReads = assetReads;
    const partial = await serve("audio/uk/word.mp3", {
      headers: { Range: "bytes=6-12" },
    });
    assert.equal(partial.status, 206);
    assert.equal(partial.headers.get("Content-Range"), "bytes 6-12/19");
    assert.equal(await partial.text(), "example");
    const suffix = await serve("audio/uk/word.mp3", {
      headers: { Range: "bytes=-5" },
    });
    assert.equal(await suffix.text(), "bytes");
    assert.equal(assetReads, coldReads);
    assert.equal(
      (await serve("audio/uk/word.mp3", { headers: { Range: "bytes=99-" } }))
        .status,
      416,
    );
    assert.equal(
      (await serve("audio/uk/word.mp3", { method: "HEAD" })).headers.get(
        "Content-Type",
      ),
      "audio/mpeg",
    );
    assert.equal((await serve("unknown")).status, 404);
    assert.equal(
      (await serve("img/word.webp", { method: "POST" })).status,
      405,
    );
    const image = await serve("img/word.webp");
    assert.equal(
      (
        await serve("img/word.webp", {
          headers: { "If-None-Match": image.headers.get("ETag") },
        })
      ).status,
      304,
    );

    // A missing binding or unavailable R2 does not break static media access.
    const cold = await serve(
      "audio/uk/word.mp3",
      { headers: { Range: "bytes=0-4" } },
      first,
      null,
    );
    assert.equal(cold.status, 206);
    assert.equal(await cold.text(), "audio");
    const unavailable = {
      get: async () => {
        throw new Error("R2 down");
      },
      put: async () => {
        throw new Error("R2 down");
      },
    };
    const fallback = await serve("img/word.webp", {}, first, unavailable);
    assert.equal(await fallback.text(), fixtures["img/word.webp"]);
    await Promise.all(tasks.splice(0));

    // A changed file produces a new pack without invalidating an older deployment.
    await writeFile(join(source, "img/word.webp"), "updated image bytes");
    const changed = await packMedia(source, output);
    assert.equal(
      changed.packs.filter((key) => !first.packs.includes(key)).length,
      1,
    );
    assert.equal(
      await (await serve("img/word.webp", {}, changed)).text(),
      "updated image bytes",
    );
    await Promise.all(tasks.splice(0));
    assert.equal(
      await (await serve("img/word.webp")).text(),
      fixtures["img/word.webp"],
    );
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("Pages output retains the dataset and removes original media after packing", async () => {
  const root = await mkdtemp(join(tmpdir(), "atlas-pages-test-"));
  try {
    const dist = join(root, "dist");
    const atlas = join(dist, "atlas");
    const generated = join(root, "generated");
    await writeFixtures(atlas, {
      ...fixtures,
      "entries/0.json": "{}",
      "index.json": "{}",
    });
    await writeFile(join(dist, "sw.js"), 'const VERSION = "atlas-v2";');
    // An unsuccessful pack build leaves all original media intact.
    await writeFile(
      join(atlas, "img/word.webp"),
      Buffer.alloc(16 * 1024 * 1024 + 1),
    );
    await assert.rejects(
      preparePages(dist, generated),
      /Unexpected media file size/,
    );
    await access(join(atlas, "img/word.webp"));
    await writeFile(join(atlas, "img/word.webp"), fixtures["img/word.webp"]);

    const result = await preparePages(dist, generated);
    assert.equal(Object.keys(result.entries).length, 3);
    await assert.rejects(access(join(atlas, "img")), { code: "ENOENT" });
    await access(join(atlas, "index.json"));
    await access(join(atlas, "entries/0.json"));
    for (const key of result.packs) await access(join(dist, key));
    const routes = JSON.parse(
      await readFile(join(dist, "_routes.json"), "utf8"),
    );
    assert.deepEqual(routes.include, [
      "/atlas/img/*",
      "/atlas/thumb/*",
      "/atlas/audio/*",
    ]);
    assert.match(
      await readFile(join(dist, "sw.js"), "utf8"),
      /atlas-pages-[a-f0-9]{16}/,
    );
    const index = await readFile(join(generated, "media-index.mjs"), "utf8");
    assert.match(index, /audio\/uk\/word.mp3/);
    assert.match(index, /export const packSizes/);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});
