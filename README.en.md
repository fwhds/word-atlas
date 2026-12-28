> **🎄 Merry Christmas & Happy New Year 2027 Event (Through Jan 1, 2027) · Thank You for 6,244+ GitHub Stars!** Featured in `awesome-english` (5.1k★) & `awesome-ielts` (1.1k★). **Word Atlas (Ciguang) iOS `v1.2.6`** is running its official **Holiday Lifetime Event** (one-time unlock option, zero ads, 100% offline FSRS-6), plus a complimentary **3-day full Pro gift pass** via official offer code [`WORDATLAS3`](https://apps.apple.com/redeem?ctx=offercodes&id=6827459612&code=WORDATLAS3). [🎄 Release Notes](https://github.com/designfuchen/word-atlas/releases/tag/v1.2.6-christmas-2026) · [2027 Study Guides (250 Pages)](https://api.billswise.cn/app/en/guides/)

<div align="center">

<a href="https://0xlei.tech/words/"><img src="docs/assets/cover-v2.jpg" alt="词光 · Word Atlas — an illustrated world of words" width="100%"></a>

# Word Atlas · 词光

**See the word. Hear it. Make it yours.**

7,298 IELTS words · Original illustrations · UK & US audio · Spaced repetition

[**Cloudflare Pages deployment**](#cloudflare-pages-deployment)　 /　 [Try the original Word Atlas ↗](https://0xlei.tech/words/)　 /　 [48-second film](docs/assets/launch.mp4)　 /　 [Get the dataset](data/)　 /　 [简体中文](README.md)　 /　 [繁體中文](README.zh-TW.md)　 /　 [日本語](README.ja.md)　 /　 [한국어](README.ko.md)

[![CI](https://img.shields.io/github/actions/workflow/status/designfuchen/word-atlas/check.yml?branch=main&label=CI&style=flat-square)](https://github.com/designfuchen/word-atlas/actions/workflows/check.yml)
[![Code: MIT](https://img.shields.io/badge/Code-MIT-17283B?style=flat-square)](LICENSE)
[![Dataset: CC BY 4.0](https://img.shields.io/badge/Dataset-CC_BY_4.0-AD5038?style=flat-square)](CONTENT_LICENSE.md)
[![GitHub Discussions](https://img.shields.io/badge/GitHub-Discussions-4B6382?style=flat-square&logo=github)](https://github.com/designfuchen/word-atlas/discussions)

<br>

**Ciguang (Word Atlas) Native iOS App is on the App Store**: 3D Metal Word Galaxy · 7,298 Illustrated IELTS Words · Bilingual Classics & IELTS AI · Import Web Progress<br>[Download Free on App Store](https://apps.apple.com/us/app/id6827459612) · [**Redeem Official 3-Day Pro Free Pass (`WORDATLAS3`)**](https://apps.apple.com/redeem?ctx=offercodes&id=6827459612&code=WORDATLAS3)　/　[English](https://api.billswise.cn/app/en/)　/　[IELTS Guide](https://api.billswise.cn/app/en/ielts-vocabulary/)　/　[Anki Alternative](https://api.billswise.cn/app/en/anki-alternative/)　/　[IELTS Speaking AI](https://api.billswise.cn/app/en/ielts-speaking/)　/　[繁體中文](https://api.billswise.cn/app/tw/)　/　[日本語](https://api.billswise.cn/app/ja/)　/　[한국어](https://api.billswise.cn/app/ko/)

- [Official Press Kit & Review Assets](https://api.billswise.cn/app/press/)
- [30-Day & 90-Day IELTS Band 7.5 Study Plan (FSRS-6)](https://api.billswise.cn/app/en/ielts-study-plan/)
- [Best Visual IELTS Vocabulary App for iPhone (2026)](https://api.billswise.cn/app/en/best-ielts-vocabulary-app/)
- [Quizlet & Magoosh IELTS Vocabulary Alternative (2026)](https://api.billswise.cn/app/en/quizlet-magoosh-alternative/)
- [IELTS Band 7.5–8.0 for Canada Express Entry, Australia PR & UK Visa](https://api.billswise.cn/app/en/ielts-immigration-pr/)
- [Australia PR (189/190/491) IELTS Band 8 Vocabulary Guide](https://api.billswise.cn/app/en/australia-ielts-pr/)
- **Australia PTE Academic (79+ Superior English):** [PTE Academic Vocabulary & Collocations Guide](https://api.billswise.cn/app/en/pte-academic-vocabulary/) · [澳洲 PTE 7/8 炸中文专页](https://api.billswise.cn/app/au/pte/)
- **Sydney & Melbourne Uni / PR Hub:** [澳洲八大与悉尼/墨尔本雅思专页](https://api.billswise.cn/app/au/sydney-melbourne-ielts/)
- **Canada / UK / US High-Score Guides:** [Canada Express Entry CLB 9](https://api.billswise.cn/app/en/canada-express-entry-ielts/) · [UK Universities & UKVI IELTS](https://api.billswise.cn/app/en/uk-universities-ielts-oet/) · [US TOEFL / Grad School Vocab](https://api.billswise.cn/app/en/usa-toefl-gre-grad-vocab/)

> **Holiday & 2027 Guides:** [Christmas iPhone Guide](https://api.billswise.cn/app/en/christmas-2026-english-vocabulary-app-iphone/) · [US GRE & TOEFL Winter Sprint](https://api.billswise.cn/app/en/us-gre-toefl-holiday-vocab-sprint/) · [Visual Anki Alternative (No Subscription)](https://api.billswise.cn/app/en/best-anki-alternative-iphone-no-subscription/) · [Australia 2027 EOI/PTE](https://api.billswise.cn/app/au/2027-pte-ielts-eoi-plan/)

[![Follow @yangleiocx3](https://img.shields.io/badge/Follow_me-@yangleiocx3-000000?style=for-the-badge&logo=x&logoColor=white)](https://x.com/yangleiocx3)

</div>

---

Word Atlas is an illustrated IELTS vocabulary app for Chinese-speaking learners. Connect words with scenes and pronunciation, practise active recall, and return to them with FSRS spaced repetition. No account required. Learning progress stays on your device.

> **Version scope:** This repository contains the open-source foundation of Word Atlas and its dataset. The hosted website evolves separately and may have different features. The code and dataset here remain available under their respective MIT and CC BY 4.0 licenses.

[Cloudflare Pages deployment](#cloudflare-pages-deployment) · [Preview](#preview) · [Learning loop](#learning-loop) · [Quick start](#quick-start) · [Open dataset](#open-dataset) · [Community showcase](#community-showcase) · [Contributing](#contributing)

## Cloudflare Pages deployment

This fork ([fwhds/word-atlas](https://github.com/fwhds/word-atlas)) supports Cloudflare Pages GitHub integration with private R2 storage. Pages serves the site, dataset JSON, service worker and immutable media packs. Pages Functions populate R2 on demand and serve the original `/atlas/` media URLs. No API token, account ID variable, domain purchase or manual media upload is necessary.

1. Open the [Cloudflare Dashboard](https://dash.cloudflare.com/) and enable R2. Standard storage has a free allowance; usage beyond it may be billable.
2. Create a private Standard R2 bucket named `word-atlas-media`. The `ATLAS_MEDIA` binding is declared in `wrangler.json`. If you use a different existing bucket, set its actual name in `bucket_name` in that file.
3. Open **Workers & Pages → Create application → Pages → Import an existing Git repository**. Connect this fork and configure the build.

| Setting | Value |
| --- | --- |
| Project name | `word-atlas` (match `name` in `wrangler.json`) |
| Production branch | `main` |
| Framework preset | Vite |
| Build command | `npm run build:pages` |
| Build output directory | `dist` |
| Root directory | Leave blank |

4. Save and deploy. No API token or account ID environment variables are required. Node.js 22 is selected by `.node-version`.
5. Enable automatic production deployments for `main` under **Settings → Build → Branch control**. Existing Pages projects can retain the above build command and retry the deployment.
6. Check **Settings → Bindings** for the `ATLAS_MEDIA` R2 binding and the correct bucket. If the binding is managed by repository configuration, a duplicate Dashboard binding is unnecessary.

The build validates the dataset and produces content-addressed static media packs at most 16 MiB each, within Pages' Free plan asset limits. On a cache miss, Pages Functions read the pack from Pages and write it to R2 through the binding. Subsequent accesses read directly from R2. If the write fails, the static Pages pack still serves the media and later requests can retry. Subsequent pushes or merges to `main` trigger automatic deployment. Media retains its original URL and byte-range support.

### Verification and troubleshooting

- Open the Pages URL shown in the Dashboard and verify the word `abandon`, its illustration, UK and US audio, and learning exercises.
- Check `/atlas/index.json`, `/atlas/img/abandon.webp`, and `/atlas/audio/uk/abandon.mp3` directly.
- If the deployment reports a missing R2 binding, confirm that the Standard bucket `word-atlas-media` exists in the same Cloudflare account and matches `wrangler.json`, then retry.
- An empty R2 bucket immediately after deployment is expected. Opening word cards and playing audio progressively populates it.
- For a different Pages project or bucket name, update `wrangler.json` accordingly. Monitor R2 usage, and export learning progress before changing domain names.

References: [Pages Git integration](https://developers.cloudflare.com/pages/get-started/git-integration/), [R2 pricing](https://developers.cloudflare.com/r2/pricing/), [Pages R2 bindings](https://developers.cloudflare.com/pages/functions/bindings/#r2-buckets).

## Preview

### A vocabulary atlas you can listen to and practise with

<img src="docs/assets/atlas-desktop.jpg" alt="Open-source edition: desktop vocabulary atlas" width="100%">

<table>
<tr>
<td width="50%"><img src="docs/assets/today-mobile.jpg" alt="Daily study plan on mobile" width="100%"></td>
<td width="50%"><img src="docs/assets/word-mobile.jpg" alt="Illustrated word card with pronunciation and examples" width="100%"></td>
</tr>
<tr><td align="center">A plan for today</td><td align="center">A scene for every word</td></tr>
</table>

<sub>Actual screenshots of the repository edition. The header is a conceptual brand illustration.</sub>

### Watch your vocabulary take shape

<img src="docs/assets/galaxy.jpg" alt="Vocabulary galaxy showing learning progress across topics" width="100%">

Explore 19 topic groups, rotate and zoom the galaxy, and select a star to open its word card. Brightness reflects learning status. Built with WebGL2, with a fallback for unsupported devices.

<details>
<summary><b>Watch the 48-second introduction</b></summary>

<a href="docs/assets/launch.mp4"><img src="docs/assets/launch-preview.webp" alt="Watch the Word Atlas introduction" width="100%"></a>

[Play the full film with sound](docs/assets/launch.mp4)

</details>

## Learning loop

| Step | What you do |
| :--- | :--- |
| **See** | Explore an illustration, bilingual definitions, two original examples, collocations and usage notes. |
| **Hear** | Switch between UK and US pronunciation and listen to example sentences. A subset includes audio for the second example. |
| **Recall** | Practise meaning-to-word, illustrated cloze, listening recognition and spelling. |
| **Review** | Let FSRS schedule reviews based on your history. Only the first answer counts toward accuracy. |
| **Keep** | Track progress in the galaxy, practise typing separately, and export or restore your local progress. |

**Local first.** Visited entries and media can be cached for offline use. Export a progress backup before moving to another device.

Listen to a sample: **abandon** — [UK](https://0xlei.tech/words/atlas/audio/uk/abandon.mp3) · [US](https://0xlei.tech/words/atlas/audio/us/abandon.mp3) · [Example](https://0xlei.tech/words/atlas/audio/ex/abandon.mp3).

## Quick start

Requires **Node.js 20+** and npm. This repository includes the full image and audio collection, so the initial download can take time.

```bash
git clone --depth 1 https://github.com/fwhds/word-atlas.git
cd word-atlas
npm ci
npm run dev
```

Open **http://localhost:5188**.

```bash
npm test             # Frontend unit tests
npm run test:py      # Python packaging script unit tests
npm run check:atlas  # Dataset and media validation
npm run build        # Production build in dist/
```

For a subpath deployment: `ATLAS_BASE=/words/ npm run build`. See the [deployment guide](docs/deployment.md).

> **Local troubleshooting:**
> - **Port `5188` already in use:** Vite runs with `strictPort: true`. Free port `5188` or launch on another port with `npx vite --port 5189`.
> - **IPv6 / bind address:** Use `npx vite --host ::` on IPv6 networks; if you have private `.local/` media, bind loopback-only with `npx vite --host 127.0.0.1`.

**Stack:** React 19 · TypeScript · Vite · ts-fsrs · WebGL2

## Open dataset

Use the app as it is, or build your own learning tools, Anki decks and research projects.

| Resource | Repository edition | Download / documentation |
| :--- | :--- | :--- |
| Entries | **7,298**, CEFR A1–C2, 19 topics | [JSON](data/word-atlas.json) · [CSV](data/word-atlas.csv) |
| Examples | **14,596**, everyday and IELTS contexts, with Chinese translations | [Schema](docs/dataset.md) |
| Illustrations | **7,298**, 512 px WebP plus thumbnails | [Images](public/atlas/img/) |
| Recordings | **22,905**, UK/US words and example sentences | [Audio](public/atlas/audio/) |

```python
import json
from pathlib import Path

words = json.loads(Path("data/word-atlas.json").read_text(encoding="utf-8"))
b2_environment = [w for w in words if w["cefr"] == "B2" and w["topic"] == "environment"]
```

### Provenance and limitations

Text and illustrations were generated for this project using AI; speech was synthesized with ElevenLabs. Automated structure and consistency checks have been performed, but **the entire collection has not been manually reviewed**. Definitions, examples, illustrations or pronunciation may contain errors. This is not an official IELTS list and does not promise score improvements.

[Generation pipeline](docs/pipeline.md) · [Learning model](docs/learning-model.md) · [Scripts](scripts/atlas/)

## Community showcase

Community projects built with Word Atlas code or its open dataset:

| Project | Description | Links |
| :--- | :--- | :--- |
| **英语星空 (English Starry Sky)** | Middle-school English vocabulary learning site (PEP curriculum) | [GitHub](https://github.com/wenchester8-droid/english-starry-sky) · [Live site ↗](https://gjenglish.com) |
| **Word Atlas Russian Edition** | Community-maintained adaptation for Russian-speaking learners | [GitHub](https://github.com/ivkiwi/word-atlas) |

Built something on top of Word Atlas? Share it in [GitHub Discussions](https://github.com/designfuchen/word-atlas/discussions)!

## Contributing

Please include the **word ID, reproduction steps and expected result** when reporting a problem. For vocabulary corrections, reliable dictionary references are welcome.

- [Report an issue](https://github.com/designfuchen/word-atlas/issues/new/choose)
- [GitHub Discussions](https://github.com/designfuchen/word-atlas/discussions)
- [Contribution guide](CONTRIBUTING.md) · [Code of Conduct](CODE_OF_CONDUCT.md) · [Changelog](CHANGELOG.md) · [Security policy](SECURITY.md)

## License

| Scope | License |
| :--- | :--- |
| Application code | [MIT](LICENSE) |
| Vocabulary text, illustrations, audio recordings and UI SFX (`public/sfx/`) | [CC BY 4.0](CONTENT_LICENSE.md); credit “Word Atlas contributors（词光）” |
| Dependencies and fonts | Their respective licenses |

For academic or curriculum citations, see [CITATION.cff](CITATION.cff).

---

Made by [@designfuchen](https://github.com/designfuchen). Follow the build on [X · @yangleiocx3](https://x.com/yangleiocx3).

If Word Atlas helps you, consider starring the repository or sharing it with another learner.

- **New Zealand Skilled Migrant & Uni IELTS:** [New Zealand IELTS & PTE Vocabulary Guide](https://api.billswise.cn/app/en/new-zealand-ielts-pr/)

- **Targeted Exam Guides:** [PTE Reading FIB Collocations](https://api.billswise.cn/app/en/pte-reading-fill-in-the-blanks/) · [IELTS Writing Task 2 Band 7.5–8.5](https://api.billswise.cn/app/en/ielts-writing-task-2-vocabulary/) · [Australia AHPRA / UK NMC Healthcare IELTS & OET](https://api.billswise.cn/app/en/oet-ielts-healthcare-australia/)

- **Verified Creator Profile:** [Google Search Profile (@yangleiocx3)](https://profile.google/@yangleiocx3)
