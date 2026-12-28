import {
  packs,
  packSizes,
  entries,
} from "../../.pages-generated/media-index.mjs";
import { serveMedia } from "../../scripts/pages-media-response.mjs";

export function onRequest(context) {
  return serveMedia(
    context.request,
    {
      bucket: context.env.ATLAS_MEDIA,
      assets: context.env.ASSETS,
      waitUntil: (promise) => context.waitUntil(promise),
    },
    { packs, packSizes, entries },
  );
}
