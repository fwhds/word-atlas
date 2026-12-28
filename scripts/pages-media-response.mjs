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

export async function serveMedia(request, bucket, packs, entries) {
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

  if (!bucket) return new Response("R2 binding unavailable", { status: 503 });
  const object = await bucket.get(pack, {
    range: { offset: offset + start, length },
  });
  if (!object) return new Response("Media unavailable", { status: 503 });
  return new Response(object.body, { headers, status: range ? 206 : 200 });
}
