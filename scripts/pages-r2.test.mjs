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
import { openR2Store, packMedia, preparePages } from "./pages-r2.mjs";
import { serveMedia } from "./pages-media-response.mjs";

test("packing preserves every byte, reuses unchanged packs and serves media ranges", async () => {
  const root = await mkdtemp(join(tmpdir(), "atlas-media-test-"));
  try {
    const fixtures = {
      "img/word.webp": "image bytes",
      "thumb/word.webp": "thumbnail bytes",
      "audio/uk/word.mp3": "audio example bytes",
    };
    for (const [key, content] of Object.entries(fixtures)) {
      await mkdir(dirname(join(root, key)), { recursive: true });
      await writeFile(join(root, key), content);
    }
    const objects = new Map();
    const store = {
      async putIfMissing(key, buffer) {
        if (objects.has(key)) return false;
        objects.set(key, buffer);
        return true;
      },
    };
    const first = await packMedia(root, store);
    const second = await packMedia(root, store);
    assert.equal(second.uploaded, 0);
    assert.deepEqual(first.entries, second.entries);
    assert.ok(first.uploaded > 0);

    const bucket = {
      async get(key, { range }) {
        const data = objects.get(key);
        return (
          data && {
            body: data.subarray(range.offset, range.offset + range.length),
          }
        );
      },
    };
    const request = (key, init) =>
      new Request(`https://example.test/atlas/${key}`, init);
    const serve = (key, init) =>
      serveMedia(request(key, init), bucket, first.packs, first.entries);
    for (const [key, content] of Object.entries(fixtures)) {
      const response = await serve(key);
      assert.equal(response.status, 200);
      assert.equal(await response.text(), content);
      assert.equal(
        response.headers.get("Content-Length"),
        String(content.length),
      );
    }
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

    await writeFile(join(root, "img/word.webp"), "updated image bytes");
    const changed = await packMedia(root, store);
    assert.equal(changed.uploaded, 1);
    assert.equal(
      await (await serve("img/word.webp")).text(),
      fixtures["img/word.webp"],
    );
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("R2 auto-creates a missing bucket and skips previously verified packs", async () => {
  let created = false;
  const calls = [];
  const stored = new Map();
  const mock = async (url, options) => {
    const path = new URL(url).pathname;
    const method = options.method ?? "GET";
    calls.push([method, path]);
    const success = (result, extra = {}) =>
      Response.json({ success: true, result, ...extra });
    if (path.endsWith("/buckets") && method === "POST") {
      created = true;
      return success({ name: "word-atlas-media", storage_class: "Standard" });
    }
    if (path.endsWith("/word-atlas-media")) {
      return created
        ? success({ storage_class: "Standard" })
        : Response.json(
            { success: false, errors: [{ code: 10006 }] },
            { status: 404 },
          );
    }
    if (path.endsWith("/objects"))
      return success([...stored].map(([key, size]) => ({ key, size })));
    if (method === "PUT") {
      stored.set(path.split("/objects/")[1], options.body.length);
      return success({ size: String(options.body.length) });
    }
    assert.fail(`unexpected request ${method} ${path}`);
  };
  const store = await openR2Store(
    "0".repeat(32),
    "test-token",
    "word-atlas-media",
    mock,
  );
  assert.ok(created);
  const key = "word-atlas-packs/v1/demo.bin";
  assert.equal(await store.putIfMissing(key, Buffer.from("abc")), true);
  assert.equal(await store.putIfMissing(key, Buffer.from("abc")), false);
  const next = await openR2Store(
    "0".repeat(32),
    "test-token",
    "word-atlas-media",
    mock,
  );
  assert.equal(await next.putIfMissing(key, Buffer.from("abc")), false);
  assert.equal(calls.filter(([method]) => method === "PUT").length, 1);
});

test("Pages output retains the dataset and strips media only after upload succeeds", async () => {
  const root = await mkdtemp(join(tmpdir(), "atlas-pages-test-"));
  try {
    const dist = join(root, "dist");
    const generated = join(root, "generated");
    for (const key of [
      "img/word.webp",
      "thumb/word.webp",
      "audio/uk/word.mp3",
      "entries/0.json",
      "index.json",
    ]) {
      const file = join(dist, "atlas", key);
      await mkdir(dirname(file), { recursive: true });
      await writeFile(file, key);
    }
    await writeFile(join(dist, "sw.js"), 'const VERSION = "atlas-v2";');
    const failedStore = {
      putIfMissing: async () => {
        throw new Error("upload failed");
      },
    };
    await assert.rejects(
      preparePages(dist, failedStore, generated),
      /upload failed/,
    );
    await access(join(dist, "atlas/img/word.webp"));

    const result = await preparePages(
      dist,
      { putIfMissing: async () => true },
      generated,
    );
    assert.equal(Object.keys(result.entries).length, 3);
    await assert.rejects(access(join(dist, "atlas/img")), { code: "ENOENT" });
    await access(join(dist, "atlas/index.json"));
    await access(join(dist, "atlas/entries/0.json"));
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
    assert.match(
      await readFile(join(generated, "media-index.mjs"), "utf8"),
      /audio\/uk\/word.mp3/,
    );
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});
