
<div align="center">

<a href="https://0xlei.tech/words/"><img src="docs/assets/cover-v2.jpg" alt="词光 Word Atlas — 一词一画，点亮雅思" width="100%"></a>

# 词光 · Word Atlas

**把单词变成画面，让复习有迹可循。**

7,298 个雅思词条 · 原创插画 · 英美发音 · FSRS 间隔复习

[**Cloudflare Pages 一键部署**](#cloudflare-pages-一键部署)　 /　 [原版体验 ↗](https://0xlei.tech/words/)　 /　 [48 秒介绍](docs/assets/launch.mp4)　 /　 [下载词库](data/)　 /　 [繁體中文](README.zh-TW.md)　 /　 [English](README.en.md)　 /　 [日本語](README.ja.md)　 /　 [한국어](README.ko.md)

[![CI](https://img.shields.io/github/actions/workflow/status/designfuchen/word-atlas/check.yml?branch=main&label=CI&style=flat-square)](https://github.com/designfuchen/word-atlas/actions/workflows/check.yml)
[![Code: MIT](https://img.shields.io/badge/Code-MIT-17283B?style=flat-square)](LICENSE)
[![Dataset: CC BY 4.0](https://img.shields.io/badge/Dataset-CC_BY_4.0-AD5038?style=flat-square)](CONTENT_LICENSE.md)
[![GitHub Discussions](https://img.shields.io/badge/GitHub-Discussions-4B6382?style=flat-square&logo=github)](https://github.com/designfuchen/word-atlas/discussions)

<br>

**词光 iOS 原生 App 已上架 App Store**：3D Metal 词光星图 · 7,298 词一词一画 · 原版书与 AI 雅思口语写作 · 支持导入网页版进度<br>[App Store 免费下载](https://apps.apple.com/app/id6827459612)　/　[**领取 3 天 Pro 官方体验码 `WORDATLAS3`**](https://apps.apple.com/redeem?ctx=offercodes&id=6827459612&code=WORDATLAS3)　/　[简体中文](https://api.billswise.cn/app/)　/　[繁體中文](https://api.billswise.cn/app/tw/)　/　[English](https://api.billswise.cn/app/en/)　/　[日本語](https://api.billswise.cn/app/ja/)　/　[한국어](https://api.billswise.cn/app/ko/)　/　[澳洲专页](https://api.billswise.cn/app/au/)
- **澳洲专项直达**：[澳洲雅思 7/8 炸专页](https://api.billswise.cn/app/au/) · [澳洲 PTE 7/8 炸高频搭配专页](https://api.billswise.cn/app/au/pte/) · [悉尼/墨尔本澳洲八大留学生专页](https://api.billswise.cn/app/au/sydney-melbourne-ielts/)
- **加/英/美高分备考**：[Canada Express Entry CLB 9](https://api.billswise.cn/app/en/canada-express-entry-ielts/) · [UK Russell Group IELTS](https://api.billswise.cn/app/en/uk-universities-ielts-oet/) · [US TOEFL / Grad Vocab](https://api.billswise.cn/app/en/usa-toefl-gre-grad-vocab/)

> **🎄 圣诞 & 2027 新年特别活动（截至 2027 年 1 月 1 日 24:00）｜感谢 6,244+ GitHub Stars（已收录于 `awesome-english` 5.1k★ 与 `awesome-ielts` 1.1k★）**：词光 iOS `v1.2.6` 现已开放**圣诞/新年限时终身买断方案**（零广告、100% 离线 FSRS-6，具体以所在地区 App Store 展示为准），也可直接领取官方兑换码 [`WORDATLAS3`](https://apps.apple.com/redeem?ctx=offercodes&id=6827459612&code=WORDATLAS3) **免费体验 3 天完整 Pro**。[查看圣诞版 Release 说明](https://github.com/designfuchen/word-atlas/releases/tag/v1.2.6-christmas-2026) · [2027 全球备考指南 (250 页)](https://api.billswise.cn/app/en/guides/)

[![关注 @yangleiocx3](https://img.shields.io/badge/%E5%85%B3%E6%B3%A8%E6%88%91-@yangleiocx3-000000?style=for-the-badge&logo=x&logoColor=white)](https://x.com/yangleiocx3)

</div>

---

词光是一款以插画和语境为核心的雅思背词应用。看画面理解词义，听发音建立联系，再用主动回忆和间隔复习巩固记忆。无需账号，学习进度保存在自己的设备上。

> **版本说明**：这个仓库提供词光的开源基础版及配套数据集。在线网站独立迭代，功能与仓库可能不同；仓库里的代码和内容分别遵循下方的 MIT / CC BY 4.0 授权。

[Cloudflare Pages 一键部署](#cloudflare-pages-一键部署) · [产品预览](#产品预览) · [学习方式](#学习方式) · [本地运行](#本地运行) · [开放数据](#开放数据) · [社区生态](#社区生态) · [参与贡献](#参与贡献)

## Cloudflare Pages 一键部署

本 fork（[fwhds/word-atlas](https://github.com/fwhds/word-atlas)）支持 Cloudflare Pages 的 GitHub 原生集成与私有 R2。首次设置完成后，每次推送或合并到 `main` 都会自动构建和部署。词库 JSON、网页、Service Worker 和打包媒体由 Pages 提供，首次访问媒体时 Pages Functions 通过 R2 绑定按需填充存储桶。无需购买域名、配置 API Token、手动上传媒体文件或开放 R2 公共访问。

### 1. 创建 R2 存储桶

1. 登录 [Cloudflare Dashboard](https://dash.cloudflare.com/)，打开 **R2 Object Storage** 并开通服务。使用标准存储免费额度，超额用量可能产生费用。
2. 点击 **Create bucket**，存储桶名称填写 `word-atlas-media`，存储类型选择 **Standard**。保持存储桶私有即可。
3. 仓库的 `wrangler.json` 已声明 `ATLAS_MEDIA` 绑定，部署时会连接同一 Cloudflare 账户下的这个存储桶。若使用已有的其他桶，请在 `wrangler.json` 中将 `bucket_name` 改为真实名称。

### 2. 连接 GitHub 仓库

1. 在 Dashboard 打开 **Workers & Pages → Create application → Pages → Import an existing Git repository**。
2. 授权 GitHub，选择 `fwhds/word-atlas`（或你自己的 fork）。
3. 按下表填写构建配置。

| 配置项 | 值 |
| --- | --- |
| Project name | `word-atlas`（须与 `wrangler.json` 的 `name` 一致） |
| Production branch | `main` |
| Framework preset | Vite |
| Build command | `npm run build:pages` |
| Build output directory | `dist` |
| Root directory | 留空 |

4. 点击 **Save and Deploy**。无需添加账户 ID、API Token 或其他必须的环境变量。Node.js 版本由 `.node-version` 指定为 22。
5. 在 **Settings → Build → Branch control** 确认已启用 `main` 自动生产部署。若之前已创建 Pages 项目，只需保留上述构建命令并重新部署。
6. 部署后到 **Settings → Bindings** 核对 R2 绑定名 `ATLAS_MEDIA` 和存储桶 `word-atlas-media`。仓库配置管理绑定时，Dashboard 可能显示不可直接编辑，此时无需再增加重复绑定。

构建脚本会校验完整词库，将数万个图片和音频文件打包为不超过 16 MiB 的内容寻址静态资源，从而满足 Pages 免费版的文件数量及单文件大小限制。第一次访问某个媒体包时，Pages Functions 从本次部署的静态资源读取并通过 R2 绑定按需写入；已存在的包直接从 R2 读取。写入暂时失败时仍可以使用 Pages 中的资源，后续访问可以重试。无需在构建环境保存任何上传凭据。后续只需更新仓库代码。

### 3. 验证和排错

- 部署成功后使用 Dashboard 显示的 `*.pages.dev` 地址访问网站。在词汇图鉴中打开 `abandon`，检查图片、英音、美音和复习功能。
- 用浏览器打开 `/atlas/index.json`、`/atlas/img/abandon.webp`、`/atlas/audio/uk/abandon.mp3`，确认返回词库数据、图片和音频。
- 如果部署报告 R2 绑定错误，确认和 Pages 同属一个 Cloudflare 账户的 `word-atlas-media` 标准存储桶已创建，且 `wrangler.json` 中的名称一致，再重试部署。
- 刚部署成功时 R2 存储桶为空是正常现象。浏览词卡和播放音频会逐步初始化所需的媒体包。
- 如果项目名称已被使用，在 `wrangler.json` 中调整 `name` 并重新选择相同的 Pages 项目名称。存储桶名称也可通过该文件的 `bucket_name` 修改。
- 资源更新会新增不同哈希的包，按需查看 R2 用量及账单。旧版本静态资源仍随该 Pages 部署保留。学习记录保存在浏览器本地，迁移域名前请导出备份。

参考：[Pages Git 集成](https://developers.cloudflare.com/pages/get-started/git-integration/) · [R2 计费](https://developers.cloudflare.com/r2/pricing/) · [Pages R2 绑定](https://developers.cloudflare.com/pages/functions/bindings/#r2-buckets)

### English — Cloudflare Pages deployment

Create a private Standard R2 bucket named `word-atlas-media` in your Cloudflare account. In the Dashboard, create a Pages project from this GitHub repository, set the project name to `word-atlas`, production branch to `main`, preset to Vite, build command to `npm run build:pages`, and output directory to `dist`. No API token or account ID environment variables are required. Save and deploy. The build bundles media into static packs, and Pages Functions populate the private bucket on demand through the `ATLAS_MEDIA` binding declared in `wrangler.json`. Enable automatic production deployments for `main`. See [the full English instructions](README.en.md#cloudflare-pages-deployment).

## 产品预览

### 一本可以听、可以练的单词图鉴

<img src="docs/assets/atlas-desktop.jpg" alt="开源版桌面图鉴：插画词卡和词汇浏览" width="100%">

<table>
<tr>
<td width="50%"><img src="docs/assets/today-mobile.jpg" alt="手机端今日学习页" width="100%"></td>
<td width="50%"><img src="docs/assets/word-mobile.jpg" alt="手机端词卡，展示插画、英美发音与例句" width="100%"></td>
</tr>
<tr><td align="center">每日计划，把注意力放在今天</td><td align="center">插画、词义、发音，在一张词卡里</td></tr>
</table>

<sub>以上为仓库开源版的实际界面。页首为品牌概念插画。</sub>

### 学过的词，汇成自己的星图

<img src="docs/assets/galaxy.jpg" alt="词汇星图界面：按话题组织单词，展示学习进度" width="100%">

19 个话题组成词汇星图。拖动旋转、滚动缩放，点击星星打开词卡；学习状态用不同亮度呈现。采用 WebGL2 渲染，不支持的设备提供降级显示。

<details>
<summary><b>看 48 秒宣传片</b></summary>

<a href="docs/assets/launch.mp4"><img src="docs/assets/launch-preview.webp" alt="点击观看词光宣传片" width="100%"></a>

[播放完整视频（含声音）](docs/assets/launch.mp4)

</details>

## 学习方式

| 环节 | 你会做什么 |
| :--- | :--- |
| **看见** | 每个词配一幅插画、中英释义、两条原创例句，以及搭配、词族和用法提示。 |
| **听见** | 切换英音、美音，听日常例句朗读；部分词条另含第二条例句录音。 |
| **想起** | 看义选词、看图补句、听音辨词、拼写，逐步练习主动回忆。 |
| **复习** | FSRS 根据学习记录安排复习，目标记忆率可调。只有首次作答计入正确率。 |
| **积累** | 星图展示学习进度；打字练习独立统计；支持导出和恢复本地进度。 |

**本地优先。** 无需注册；看过的词条与媒体可缓存供离线使用。换设备前，请先导出进度备份。

<details>
<summary><b>听发音、例句与环境声样本</b></summary>



拿 *abandon* 举例，点开就能听（在线播放）：

| | |
|---|---|
| 🇬🇧 英音 | [abandon /əˈbændən/](https://0xlei.tech/words/atlas/audio/uk/abandon.mp3) |
| 🇺🇸 美音 | [abandon /əˈbændən/](https://0xlei.tech/words/atlas/audio/us/abandon.mp3) |
| 📖 例句朗读 | [We had to abandon our car in the snow.](https://0xlei.tech/words/atlas/audio/ex/abandon.mp3) |

全部 7,298 个词都有英音、美音和例句朗读，还有 1,011 个重点词的第二条例句也配了朗读。

### 环境声与交互声音

| | |
|---|---|
| 🎙 **开屏配音** | [「欢迎打开雅思大门」](https://0xlei.tech/words/sfx/splash-voice.mp3)：星尘汇聚成“词光”，大门打开 |
| 🌌 **星图配音** | [「这是你的词汇星图。每学会一个词，就点亮一颗星。」](https://0xlei.tech/words/sfx/voice-galaxy-hello.mp3) |
| 🎵 **星空音乐** | [一段可无缝循环的原创配乐](https://0xlei.tech/words/sfx/amb-stars.mp3)，默认陪你背词 |
| 🌧 **6 段环境声** | [雨天图书馆](https://0xlei.tech/words/sfx/amb-rain.mp3) · [清晨海岸](https://0xlei.tech/words/sfx/amb-sea.mp3) · [林间早晨](https://0xlei.tech/words/sfx/amb-forest.mp3) · [夜晚壁炉](https://0xlei.tech/words/sfx/amb-fire.mp3) · [远航船舱](https://0xlei.tech/words/sfx/amb-voyage.mp3) · [安静咖啡馆](https://0xlei.tech/words/sfx/amb-cafe.mp3) |
| ✨ **界面音效** | 答对、答错、翻卡、打字、连胜、点亮星星……每个操作都有自己的声音；读单词时背景音会自动压低 |

全部素材都在仓库里：插画在 `public/atlas/img/`，词条录音在 `public/atlas/audio/`，界面音效与环境声在 `public/sfx/`，均按 [CC BY 4.0](CONTENT_LICENSE.md) 开放。


</details>

## 本地运行

需要 **Node.js 20+** 和 npm。仓库含完整图片与录音，首次下载可能较久。

```bash
git clone --depth 1 https://github.com/fwhds/word-atlas.git
cd word-atlas
npm ci
npm run dev
```

打开 **http://localhost:5188**。

```bash
npm test             # 前端单元测试
npm run test:py      # Python 打包脚本单元测试
npm run check:atlas  # 词库结构与媒体校验
npm run build        # 构建到 dist/
```

子路径部署：`ATLAS_BASE=/words/ npm run build`。完整说明见 [部署文档](docs/deployment.md)。

> **本地运行提示**：
> - **端口 `5188` 被占用**：项目启用了 `strictPort: true`，可先释放 5188 端口，或临时改端口启动：`npx vite --port 5189`。
> - **IPv6 / 网络监听**：纯 IPv6 环境可使用 `npx vite --host ::`；若目录中含 `.local/` 私有素材，建议使用 `npx vite --host 127.0.0.1` 仅限本机访问。

**技术栈**：React 19 · TypeScript · Vite · ts-fsrs · WebGL2

## 开放数据

不仅可以直接使用应用，也可以把词库用于自己的学习工具、Anki 牌组或研究项目。

| 资源 | 开源版内容 | 入口 |
| :--- | :--- | :--- |
| 词条 | **7,298** 条，CEFR A1–C2、19 个话题 | [JSON](data/word-atlas.json) · [CSV](data/word-atlas.csv) |
| 例句 | **14,596** 条，日常与雅思语境，附中文翻译 | [字段说明](docs/dataset.md) |
| 插画 | **7,298** 幅，512 px WebP，另有缩略图 | [图片目录](public/atlas/img/) |
| 录音 | **22,905** 段，英音、美音与例句朗读 | [音频目录](public/atlas/audio/) |

```python
import json
from pathlib import Path

words = json.loads(Path("data/word-atlas.json").read_text(encoding="utf-8"))
b2_environment = [w for w in words if w["cefr"] == "B2" and w["topic"] == "environment"]
```

<details>
<summary><b>查看一条词条的数据结构</b></summary>

```json
{
  "id": "principle",
  "w": "principle",
  "uk": "/ˈprɪnsəpəl/",
  "us": "/ˈprɪnsəpəl/",
  "senses": [{ "pos": "n.", "zh": "原则；行为准则", "en": "A belief or rule that guides decisions and behaviour." }],
  "ex": [
    { "en": "I refused the extra money as a matter of principle.", "zh": "出于原则，我拒绝了那笔额外的钱。" },
    { "en": "The principle of equal opportunity should guide policies designed to improve access to higher education.", "zh": "…" }
  ],
  "col": ["in principle｜原则上", "basic principle｜基本原则"],
  "fam": ["principled (adj.)"],
  "tip": "principle 是原则；principal 是校长、主要的。",
  "cefr": "B2",
  "topic": "thinking"
}
```

</details>

### 内容来源与局限

释义、例句、插画和录音为本项目生成：文字与插画使用生成式 AI，语音使用 ElevenLabs。内容经过自动结构与一致性校验，**尚未逐条人工审校**，可能出现释义、例句、插画或发音错误。它不是官方雅思词表，也不承诺提分。

[内容生成流程](docs/pipeline.md) · [记忆模型](docs/learning-model.md) · [生成脚本](scripts/atlas/)

## 社区生态

基于词光代码或开源词库衍生的社区项目：

| 项目 | 简介 | 链接 |
| :--- | :--- | :--- |
| **英语星空** | 面向人教版初中英语学习者的词汇学习站 | [GitHub](https://github.com/wenchester8-droid/english-starry-sky) · [在线访问 ↗](https://gjenglish.com) |
| **Word Atlas Russian Edition** | 面向俄语学习者的社区衍生适配版 | [GitHub](https://github.com/ivkiwi/word-atlas) |

欢迎在 [GitHub Discussions](https://github.com/designfuchen/word-atlas/discussions) 分享你基于词光制作的衍生应用、词库或工具。

## 参与贡献

发现问题时，请附上**词条 ID、复现步骤和预期结果**。内容纠错如有词典或其他可靠依据，也请一并提供。

- [报告问题](https://github.com/designfuchen/word-atlas/issues/new/choose)：词条纠错、界面问题或功能建议。
- [社区讨论](https://github.com/designfuchen/word-atlas/discussions)：使用问答、部署交流与衍生项目展示。
- [贡献指南](CONTRIBUTING.md) · [行为准则](CODE_OF_CONDUCT.md) · [更新日志](CHANGELOG.md) · [安全政策](SECURITY.md)

## 授权

| 范围 | 许可 |
| :--- | :--- |
| 应用代码 | [MIT](LICENSE) |
| 词库文本、插画、词条录音与界面音效（`public/sfx/`） | [CC BY 4.0](CONTENT_LICENSE.md)，署名 Word Atlas contributors（词光） |
| 第三方依赖与字体 | 遵循各自许可，详见相应文件 |

学术或课程材料引用请参见 [CITATION.cff](CITATION.cff)。

---

由 [@designfuchen](https://github.com/designfuchen) 制作。产品进展与制作过程见 [X · @yangleiocx3](https://x.com/yangleiocx3)。

如果词光对你有用，欢迎 Star，或把它分享给正在学英语的朋友。

- **澳洲在职高分专页**：[澳洲护士 AHPRA / 会计 CPA / 工程 EA 职业评估雅思与 PTE 专页](https://api.billswise.cn/app/au/nursing-accounting-engineering-ielts/) · [PTE Reading FIB 搭配](https://api.billswise.cn/app/en/pte-reading-fill-in-the-blanks/) · [IELTS Writing Task 2](https://api.billswise.cn/app/en/ielts-writing-task-2-vocabulary/)

- **开发者官方认证主页**：[Google Search Profile (@yangleiocx3)](https://profile.google/@yangleiocx3)
