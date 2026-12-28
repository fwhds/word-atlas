import { packs, entries } from "../../.pages-generated/media-index.mjs";
import { serveMedia } from "../../scripts/pages-media-response.mjs";

export function onRequest({ request, env }) {
  return serveMedia(request, env.ATLAS_MEDIA, packs, entries);
}
