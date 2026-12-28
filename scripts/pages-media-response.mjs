function rangeFor(header, size) {
  const match = /^bytes=(\d*)-(\d*)$/i.exec(header ?? "");
  if (!match || (!match[1] && !match[2])) return null;
  if (!match[1]) {
    const length = Number(match[2]);
    if (!Number.isSafeInteger(length) || length <= 0) return false;
    return [Math.max(0, size - length), size - 1];
  }
  const start = Number(match[1]);
  const end = match[2] ? Math.min(Number(match[2]), size - 1) : size - 1;
  if (
    !Number.isSafeInteger(start) ||
    !Number.isSafeInteger(end) ||
    start >= size ||
    end < start
  )
    return false;
  return [start, end];
}

function contentType(key) {
  if (key.endsWith(".webp")) return "image/webp";
  if (key.endsWith(".mp3")) return "audio/mpeg";
  return "application/octet-stream";
}

export async function serveMedia(
  request,
  { bucket, assets, waitUntil },
  { packs, packSizes, entries },
) {
  const method = request.method;
  if (method !== "GET" && method !== "HEAD") {
    return new Response(null, { status: 405, headers: { Allow: "GET, HEAD" } });
  }

  let key;
  try {
    key = decodeURIComponent(new URL(request.url).pathname).replace(
      /^\/atlas\//,
      "",
    );
  } catch {
    return new Response("Invalid path", { status: 400 });
  }
  if (!Object.hasOwn(entries, key))
    return new Response("Not found", { status: 404 });

  const [packIndex, offset, size] = entries[key];
  const pack = packs[packIndex];
  const etag = `"${pack}-${offset}-${size}"`;
  const headers = new Headers({
    "Content-Type": contentType(key),
    "Cache-Control": "public, max-age=86400",
    "Accept-Ranges": "bytes",
    ETag: etag,
  });
  const matches = request.headers
    .get("If-None-Match")
    ?.split(",")
    .map((value) => value.trim().replace(/^W\//, ""));
  if (matches?.includes(etag) || matches?.includes("*"))
    return new Response(null, { status: 304, headers });

  const ifRange = request.headers.get("If-Range");
  const range =
    method === "GET" && (!ifRange || ifRange === etag)
      ? rangeFor(request.headers.get("Range"), size)
      : null;
  if (range === false) {
    headers.set("Content-Range", `bytes */${size}`);
    return new Response(null, { status: 416, headers });
  }
  const [start, end] = range ?? [0, size - 1];
  const length = end - start + 1;
  headers.set("Content-Length", String(length));
  if (range) headers.set("Content-Range", `bytes ${start}-${end}/${size}`);
  if (method === "HEAD") return new Response(null, { headers });

  const packOffset = offset + start;
  let body;
  if (bucket) {
    try {
      const object = await bucket.get(pack, {
        range: { offset: packOffset, length },
      });
      body = object?.body;
    } catch {
      console.warn("R2 media read failed; using the Pages pack.");
    }
  }

  if (!body) {
    // The initial deployment includes all immutable packs as Pages assets.
    // On an R2 cache miss, hydrate the private bucket through its binding;
    // the requested media remains available even if that write fails.
    const url = new URL(request.url);
    url.pathname = `/${pack}`;
    url.search = "";
    let data;
    try {
      const asset = await assets.fetch(url);
      if (asset.status !== 200)
        return new Response("Media unavailable", { status: 503 });
      data = await asset.arrayBuffer();
    } catch {
      return new Response("Media unavailable", { status: 503 });
    }
    if (data.byteLength !== packSizes[packIndex]) {
      return new Response("Media pack size mismatch", { status: 503 });
    }
    body = data.slice(packOffset, packOffset + length);

    if (bucket) {
      waitUntil(
        bucket
          .put(pack, data, {
            onlyIf: new Headers({ "If-None-Match": "*" }),
            httpMetadata: { contentType: "application/octet-stream" },
          })
          .catch(() => {
            console.warn(
              "R2 media write failed; the Pages pack remains available.",
            );
          }),
      );
    }
  }
  return new Response(body, { headers, status: range ? 206 : 200 });
}
