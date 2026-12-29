# web-home 设计说明

日期：2026-11-01
版本：1.0.0
状态：已实现
实现：Astro 7 + TypeScript 6，静态页面，Cloudflare adapter 部署

## 1. 意图

`huangjiesen.com` 是 Jsen 对外的一张名片。访客可能来自简历、GitHub、微信或朋友转发的链接，停留时间很短。

页面要在三秒内回答两件事：

1. 这是谁？
2. 这里有什么，我该点哪里？

目前只有一个子域 `blog.huangjiesen.com`，但之后会持续增加。因此页面不能围绕「一个博客」设计，而要围绕「一份会生长的目录」设计。

这个页面不是浏览器新标签页，也不是服务器仪表盘。它是一张**封面 + 目录**：上半屏是人的气息，往下是站点的索引。

## 2. 目标

- 访客在首屏知道名字、一句介绍和今天的一句话。
- 访客滑到目录后，能一眼看到所有子域；子域变多后，能用搜索和键盘快速定位。
- 新增一个子域 = 在 TypeScript 数组里加一项，不改布局、不改逻辑。
- 视觉上不像任何一套现成的 startpage / Linktree / 导航站模板。
- 纯静态、几乎不依赖 JavaScript、无外部字体和图片请求。

## 3. 非目标（1.0.0 不做）

- 不做网页搜索引擎、天气、待办、书签导入、RSS 阅读器。
- 不做后台、登录、数据库、CMS。
- 不抓取博客文章列表（以后可以单独讨论）。
- 不做跟随系统的自动明暗切换；默认暗色，提供手动亮色切换（见 §14）。
- 不做多语言切换；页面以中文为主，保留英文标签作为版面元素。
- 不做访问统计（除非以后明确需要）。

## 4. 反目标

以下任何一条出现，都算这次设计失败：

- 看起来像「AI 生成的主页」：紫蓝渐变、玻璃卡片、发光色块、渐变大字、emoji 图标、居中 Hero + 三张功能卡。
- 看起来像没做完：只有一列链接、大片空白、没有任何版面细节。
- 看起来像任意一个模板：换成别人的名字也毫不违和。
- 子域增加后布局崩坏，或者必须改代码结构才能容纳。
- 首屏在手机上溢出，或者搜索框在移动端不可用。

## 5. 内容

### 封面文案

- 名字：`Jsen`
- 介绍：`一切都从此开始`
- 期号：`No.39`（初音未来梗，也是本页唯一的高辨识度装饰）
- 时钟：右上角，显示 **Asia/Shanghai** 时间，标注 `CST`。日期格式 `2026.11.01`，时间 `14:32`。这是「出版地时间」的杂志式细节，不是全站功能。
- 顶栏日期与时钟、每日一言的「今日」，全部使用 **Asia/Shanghai** 的同一天，只做一次日期计算。访客在别的时区也不会看到两个不同的“今天”。
- `No.39` 是固定的初音梗与站点标识，**不是会递增的期号**；1.0.0 永远显示 39。

### 每日一言

- 默认语源由 `quote-config.ts` 的 `DEFAULT_QUOTE_SOURCE` 控制；当前为 `api`。本地模式存于 `src/data/quotes.ts`，不请求任何 API。
- 按 Asia/Shanghai 日期确定性地轮换：同一日期内刷新不变，跨天自动换句。
- 每条包含 `text` 与 `source`。来源必须真实，不使用来源存疑的名人名言。
- 本地句库约 48 条：40 条中文（先秦诸子、唐诗、宋词、魏晋）加莎士比亚一句与 7 条编程格言；例如：
  - `路漫漫其修远兮，吾将上下而求索。` —— 屈原《离骚》
  - `不积跬步，无以至千里。` —— 荀子《劝学》
  - `Talk is cheap. Show me the code.` —— Linus Torvalds
  - `Simplicity is prerequisite for reliability.` —— Edsger W. Dijkstra
  - `Premature optimization is the root of all evil.` —— Donald Knuth
- API 模式默认取 hitokoto.cn 的诗词分类（`c=i`），按日期缓存，失败自动回退本地；分类可在 `quote-config.ts` 调整。

### 底部链接

- GitHub：`https://github.com/Jsenn123`
- 邮箱：`mailto:2969625400@qq.com`
- 版权：`© 2026 Jsen`
- 可选一行：`Astro + TypeScript`

### 子域条目

1.0.0 只有一条：

| 字段 | 值 |
| --- | --- |
| slug | `blog` |
| host | `blog.huangjiesen.com` |
| url | `https://blog.huangjiesen.com` |
| title | `博客` |
| description | `写点东西。`（占位，Jsen 可改） |
| tags | `写作`、`随笔`（占位，可改） |
| pinyin | `bo ke` |
| status | `live` |
| added | `2026-11-01` |

不虚构「即将上线」的条目。`soon` 状态在类型和样式里支持，但 1.0.0 数据中不出现。

## 6. 页面结构

单页，两个纵向段落。桌面端内容最大宽度 `1180px`，左右留白 `clamp(20px, 5vw, 64px)`。

### 6.1 封面（首屏）

`min-height: 100svh`，内部用 grid 分行。

- **顶栏**：左侧小号等宽字 `JSEN`（字距拉开），右侧 `No.39 · 2026.11.01 · 14:32 CST`。顶栏下方不画线，靠留白分组。
- **左侧书脊**：一条 1px 初音青竖线，从顶栏下方一直落到首屏底部，距左边缘约 `clamp(0px, 4vw, 48px)`。名字和介绍都从这条线的右侧开始。移动端可以把线缩短到名字高度，或移到最左侧。
- **主体**（偏左、偏上，不居中）：
  - `Jsen` 用大号衬线体，`clamp(5rem, 16vw, 13rem)`，行高 `0.82`，字距 `-0.03em`。
  - 名字末尾有一个 `--pink` 的句点：`Jsen.`。句点只做装饰，`aria-hidden`。
  - 下方隔 `clamp(20px, 3vw, 40px)` 是介绍：`一切都从此开始`，衬线体，`clamp(1.1rem, 2.2vw, 1.6rem)`，前面可以加一条 24px 的青色短横线。
- **每日一言**（右下，不卡片化）：
  - 顶部一条 1px 细线，线上一行小号等宽字：`今日` + 日期。
  - 正文衬线体，最大宽度 `40ch`。
  - 右下角出处，小号、弱化颜色，前面加 `—`。
- **滚动提示**（左下）：小号等宽字 `目录 / INDEX`，下面一条 1px 竖线 + 一个 `↓`。整块是可点击的锚点，点击平滑滚动到目录（`prefers-reduced-motion` 时取消平滑）。
- **视觉锚点只有两个**：左侧书脊线、`No.39`。其余靠留白、字号和细线。

### 6.2 目录（第二屏）

- **段首**：大号衬线 `目录`，旁边小号等宽 `INDEX`；右侧显示可访问条目数。只有 `live` 时写 `共 N 个`；存在 `soon` 时写 `N 个可用 · M 个筹备中`。上方一条通栏细线。
- **搜索**：
  - 无边框输入框，仅底部 1px 细线；高度约 `56px`；字号 `1.1rem`。
  - placeholder：`搜索子域、描述或拼音`。
  - 右侧 `<kbd>/</kbd>` 提示。聚焦时细线变青。
- **条目列表**：每行是一个整行可点击的 `<a>`，行与行之间 1px 细线。
  - 桌面端列宽：`3.5rem | minmax(0, 1.1fr) | minmax(0, 1.4fr) | auto | 1.5rem`
  - 第一列：编号 `01`，等宽体、tabular figures、青色。
  - 第二列：标题（衬线体 `1.5rem`）+ host（等宽体 `0.75rem`、弱化）。
  - 第三列：description（正文体、弱化）。
  - 第四列：tags，等宽体小字，用 `·` 分隔。
  - 第五列：`↗`，hover 时向右上移动 4px。
  - 行内上下 padding `26px`。
  - hover：整行铺一层 `rgba(57,197,187,0.07)`，标题出现 1px 青色下划线，箭头位移。过渡 `150ms ease-out`。
  - focus-visible：`2px` 青色外框，offset `4px`。
  - `status: "soon"`：整行降低透明度，显示 `筹备中`，不可点击（渲染为 `<div>` 而非 `<a>`）。它可以被搜索到，但不进入键盘的 `↑` / `↓` 活动行序列，避免按 `Enter` 落在死路上。
- **过滤结果**：少于全部时，表头右侧显示 `找到 N 个`。过滤只隐藏行，**保留每行原有的编号**（例如搜索后只剩博客，它仍然是 `01`，不会变成新的 `01`）。没有结果时，列表位置显示一句衬线体 `没有找到。换个词试试。` 和一个 `清除搜索` 按钮。
- **搜索匹配高亮**：标题、host、描述中被匹配到的子串用 `<mark>`，背景 `rgba(232,93,158,0.18)`，无圆角，颜色继承。

### 6.3 页脚

一条细线之上，小号等宽字。左侧 `© 2026 Jsen`、非商业声明与项目版本号，右侧 `GitHub`、`Email`、`回到顶部`。1.0.0 不加 “Astro + TypeScript” 之类的技术署名，保持页脚安静。

链接行为：子域条目在当前标签页打开（它们是这个站点的一部分）；GitHub 与 Email 用 `target="_blank" rel="noreferrer"` 打开。

### 6.4 响应式

- `>= 1024px`：封面与目录按上述多列布局。
- `720–1023px`：封面名字略缩；每日一言移到介绍下方，仍然右对齐；目录行列数改为 `编号 | 标题+host | 描述`，tags 移到描述下方。
- `< 720px`：
  - 封面名字 `clamp(4rem, 20vw, 7rem)`，书脊线移到最左或隐藏。
  - 每日一言不再右下，跟在介绍后面。
  - 目录条目变为纵向堆叠：第一行编号 + 标题，第二行 host，第三行描述，第四行 tags；箭头放在右上角。
  - 搜索框固定在目录段顶部以外的正常流中，不吸顶（避免遮挡）。
  - 手指点击区域高度不小于 `44px`。

## 7. 视觉系统

### 颜色

第一轮视觉迭代起默认暗色；下面的值保留为亮色主题（`html[data-theme="light"]`）的参考，暗色变量见 §14。

```css
--paper: #f7f5ef;        /* 暖白纸底 */
--ink: #16201e;          /* 近黑，带一点绿 */
--ink-soft: #5f6d6a;
--line: rgba(22, 32, 30, 0.14);
--teal: #39c5bb;         /* 初音青，只做装饰与大面积色块 */
--teal-ink: #1c7f79;     /* 可读的深青，用于文字和小面积 */
--pink: #e85d9e;         /* 粉，只做句点、高亮、极少量强调 */
--pink-ink: #b23a6e;     /* 需要文字对比度时使用 */
```

规则：

- 初音青在纸底上的对比度不足以做正文，正文用 `--teal-ink`。
- 粉色只出现在名字句点、搜索高亮、极少量 hover 细节；不做大面积背景。
- `::selection` 用 `--teal` 背景 + `--ink` 文字。

### 字体

不加载网络字体，全部使用系统字体栈：

```css
--font-display: "Iowan Old Style", "Palatino Linotype", "Book Antiqua", Georgia,
                "Songti SC", "Noto Serif SC", "Source Han Serif SC", "SimSun", serif;
--font-body: "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Noto Sans SC",
             system-ui, sans-serif;
--font-mono: "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, Consolas,
             "Courier New", monospace;
```

- 名字、介绍、每日一言、目录标题、条目标题用 `--font-display`。
- 正文描述用 `--font-body`。
- 编号、host、tags、顶栏日期、页脚用 `--font-mono`。

### 形状与动效

- 圆角最大 `2px`；不使用胶囊按钮和圆角卡片。
- 不使用阴影。层次靠细线、留白、字号。
- 动效只允许 `opacity`、`translate`、`background-color`、`text-decoration-color`，时长 `150ms`，缓动 `ease-out`。
- `@media (prefers-reduced-motion: reduce)` 下关闭所有过渡与平滑滚动。
- 不做打字机效果、漂浮、视差、渐变大字。

### 图形

- 全站不使用插图、背景图、图标库。
- favicon：`public/favicon.svg`，青色方块 + 墨色 `J`（或 `J.`），不使用圆角。
- 箭头用字符 `↗`、`↓`，不用 SVG 图标。

## 8. 交互

### 搜索

- 客户端过滤，纯 DOM 操作，不引入搜索库。
- 匹配字段：`slug`、`host`、`title`、`description`、`tags`、`pinyin`、拼音首字母（由 `pinyin` 按空格拆词取首字母，例如 `bo ke` → `bk`）。
- 大小写不敏感，忽略首尾空格。
- 每输入一个字符即时过滤，不做防抖（条目量级很小）。
- 过滤时更新 `aria-live="polite"` 的结果计数。
- 空查询恢复全部条目，并恢复原始编号。

### 键盘

- `/`：聚焦搜索框。若当前焦点已在输入框内，则输入 `/` 本身。
- `Esc`：第一次按下清空搜索并恢复列表；若搜索已空，则让输入框失焦。
- `↑` / `↓`：在过滤后的条目间移动「活动行」。活动行用 `data-active` 标记，样式与 hover 一致。输入框聚焦时同样生效。
- `Enter`：打开活动行；没有活动行时打开第一条。
- 鼠标 hover 同步更新活动行，避免键盘和鼠标状态打架。

### 时钟与每日一言

- 页面只有一个“今天”的来源：按 **Asia/Shanghai** 计算出的年/月/日。顶栏日期和每日一言的日期都用它，`clock.ts` 与 `quote.ts` 不各自计算日期。
- 时钟每 30 秒更新一次，并在分钟边界重新对齐；页面隐藏（`visibilitychange`）时暂停计时。
- 每日一言的轮换索引 = `Asia/Shanghai 当天日期` 的 UTC 天序号对句库长度取模。同一上海日期内刷新不变，跨过上海零点换句。
- 无 JavaScript 时：顶栏日期显示构建时的上海日期，时钟显示 `--:--`，每日一言渲染句库第一条。这三者都只是兜底，不参与交互。
- 两者都不阻塞首屏渲染。

## 9. 数据与 TypeScript

数据与视图分离：

```ts
// src/data/entries.ts
interface EntryBase {
  slug: string;
  host: string;
  title: string;
  description: string;
  tags: string[];
  pinyin: string;
  added: string; // ISO date，只用于排序，不在行内展示
}

export type SubdomainEntry =
  | (EntryBase & { status: "live"; url: string })
  | (EntryBase & { status: "soon"; url?: never });

export const entries: SubdomainEntry[] = [
  {
    slug: "blog",
    host: "blog.huangjiesen.com",
    url: "https://blog.huangjiesen.com",
    title: "博客",
    description: "写点东西。",
    tags: ["写作", "随笔"],
    pinyin: "bo ke",
    status: "live",
    added: "2026-11-01",
  },
];
```

`soon` 条目不需要、也不允许填写 `url`，从类型上杜绝占位链接。

```ts
// src/data/quotes.ts
export interface Quote {
  text: string;
  source: string;
}

export const quotes: Quote[] = [/* 16 条左右 */];
```

约束：

- 渲染前按 `added` 升序排序，同一天按数组顺序；编号 = 排序后的位置 + 1，不写死在数据里。新子域追加为更大的编号，已有条目的编号不会变。`added` 不占行内的一列，只承担排序。
- `soon` 条目计入段首的“筹备中”，可被搜索，但不进入键盘导航；`live` 条目可点击、可搜索、可键盘激活。
- 新增条目只改 `entries.ts`，不改组件和脚本。
- 所有新增文件使用 TypeScript；`tsconfig.json` 继承 `astro/tsconfigs/strict`。
- 增加 `@astrojs/check` 与 `typescript` 作为 devDependencies，`pnpm check` 可跑类型检查。`astro check` 目前不支持 TypeScript 7，因此 TypeScript 固定在 `^6.0.3`。

## 10. 技术实现

- Astro 7，`output: "static"`，单页 `src/pages/index.astro`。
- `astro.config.mjs` 设置 `site: "https://huangjiesen.com"`，用于 canonical 与 OG。
- 组件拆分：
  - `src/layouts/Layout.astro`：文档头、字体与颜色变量、SEO、页脚 slot。
  - `src/components/Cover.astro`
  - `src/components/DailyQuote.astro`
  - `src/components/Directory.astro`
  - `src/components/EntryRow.astro`
  - `src/components/Footer.astro`
- 样式：Astro scoped CSS + `src/styles/global.css` 中的变量与 reset。**不引入 Tailwind**，避免通用工具类带来的模板感，也避免多一层依赖。
- 脚本：`src/scripts/directory.ts`、`clock.ts`、`quote.ts`，由 Astro 以内联模块方式打包。总量控制在 4KB gzip 以内。
- 不使用 React / Vue / Svelte / View Transitions。
- 移除 Astro 示例内容：`Welcome.astro`、示例 `index.astro` 内容、示例素材可删。
- 不加载任何外部字体、图片、脚本、统计。
- 可访问性：
  - `<html lang="zh-CN">`。
  - 搜索使用 `<search>` 或 `role="search"`，有可见或隐藏的 `<label>`。
  - 目录使用 `<ol>` / `<li>`，编号是视觉装饰，`aria-hidden`，不要被读屏重复朗读。
  - 所有交互元素可 Tab 到达，焦点样式清晰。
  - 对比度：正文至少 4.5:1；大标题至少 3:1。

### SEO

- `<title>Jsen — 一切都从此开始</title>`
- description：`Jsen 的个人站点入口。博客与更多项目。`
- canonical：`https://huangjiesen.com/`
- Open Graph：`og:title`、`og:description`、`og:type=website`、`og:locale=zh_CN`、`og:url`。
- OG 图 1.0.0 可以不单独做；如果做，用同一套纸底 + 青线的 1200×630 静态图，不使用插画。
- `<meta name="theme-color" content="#f7f5ef">`。

## 11. 验收标准

- [ ] `pnpm build` 通过，`pnpm check` 无类型错误。
- [ ] 首屏无 JavaScript 时仍能看到名字、介绍、一条每日一言、目录入口。
- [ ] 新增第二条 `entries` 数据后，无需改任何组件即可显示，编号自动顺延，搜索可命中。
- [ ] 搜索：
  - 输入 `blog` 命中博客。
  - 输入 `bo ke` 命中博客。
  - 输入 `bk` 命中博客。
  - 输入 `写作` 命中博客。
  - 输入不存在的内容显示空状态，`清除搜索` 可恢复。
  - 过滤后条目的编号保持原值，不重新编号。
  - 结果计数通过 `aria-live` 播报。
- [ ] 键盘：`/` 聚焦；`↓` `↑` 移动；`Enter` 打开；`Esc` 清空。
- [ ] 375px、768px、1280px 下无横向滚动，封面不溢出，目录可读。
- [ ] 所有可交互元素有 `:focus-visible` 样式。
- [ ] `prefers-reduced-motion: reduce` 下无平滑滚动和位移过渡。
- [ ] Lighthouse（移动端）：Performance ≥ 95，Accessibility ≥ 95。
- [ ] 本地模式不请求任何第三方资源；API 模式只请求 hitokoto.cn。

## 12. 留给构建者的

- 每日一言句库的具体选句与出处核对。
- 精确间距、字号微调、移动端断点内的取舍。
- favicon 的具体画法。
- 是否生成 OG 图。
- 部署方式与托管平台（设计不依赖具体平台）。

## 13. 我的默认决定（可以推翻）

这些是我代 Jsen 做的选择，写在这里方便他逐条否掉：

1. **默认暗色，提供亮色切换。** 黑底霓虹容易出 AI 味，所以暗色用深绿黑、暖白文字和低对比点阵，不用发光；亮色保留纸底。
2. **不做网页搜索。** 封面上的搜索只过滤子域目录，不接 Google / 百度。
3. **时钟显示 Asia/Shanghai 时间。** 这是「出版地时间」，不是访客本地时间。
4. **不使用 Tailwind。** 手写少量 CSS 更容易保持版面的独特性。
5. **不引入外部字体。** 优先速度与稳定；如果系统衬线在实际设备上效果不佳，再考虑自托管一个拉丁展示衬线字体。
6. **封面不放头像、不做插画。** 识别度来自排版、期号 `No.39` 和书脊线，不来自素材。
7. **1.0.0 不抓取博客 RSS。** 目录是索引，不是内容流。
8. **封面所有日期统一用 Asia/Shanghai，`No.39` 永久固定。** 不做“期号递增”，也不让顶栏和每日一言出现两个不同的“今天”。
9. **目录编号稳定。** 按 `added` 升序排列，新条目追加在后面；搜索过滤只隐藏行，不重新编号。
10. **`soon` 条目从类型上不填 `url`。** 它可以被搜索到，但不进入键盘导航，避免 `Enter` 落在空处。
11. **每日一言的默认值可配置。** 当前 `DEFAULT_QUOTE_SOURCE = "api"`，首次访问会请求 hitokoto.cn；改成 `local` 可恢复零第三方请求。用户仍可随时手动切换，API 失败会自动回退本地。

## 14. 视觉增强（第一轮迭代，2026-11-01）

Jsen 反馈：首屏过于空旷、只有亮色主题太亮。第一轮迭代在保持「封面 + 目录」结构的前提下做了这些调整：

- **默认暗色，提供亮色切换。** `:root` 是暗色变量，`html[data-theme="light"]` 覆盖为亮色；选择存在 `localStorage` 的 `jsen-theme`。顶栏右侧 `LIGHT / DARK` 按钮切换主题，首次访问默认暗色。暗色不是黑底霓虹：纸底换成深绿黑 `#0f1615`，文字用暖白 `#ece7db`，青与粉只做小面积强调。
- **细点阵背景。** `body` 上 28px 间隔的 1px 点阵，暗色/亮色各自低对比度，给大片留白一点纸面质感。
- **期号水印。** 封面右下角放一个巨大的 `39`，低透明度；桌面显示，移动端隐藏，补足右侧留白。
- **书脊标签。** 左侧青线旁加竖排 `PERSONAL INDEX — 2026`，只在桌面显示。
- **封面导读。** 名字下方增加「本期 / 01」的博客导读，直接链接到当前第一个可用子域；没有可用条目时不显示。
- **目录收尾。** 条目列表下增加「更多子域正在路上。在 GitHub 上关注」，让只有一条记录时不至于太像没做完。
- **新增变量：** `--surface`（hover/active 背景）、`--dot`（点阵颜色）、`--mark-bg`（搜索高亮）、`--watermark`（水印）、`--selection-ink`。
- **主题切换不跟随系统。** 首次访问默认暗色；用户手动切换后持久化。无 JS 时默认暗色，内容仍完整可读。

## 15. 封面插画（第二轮迭代，2026-11-01）

Jsen 希望封面有初音未来的图。这里没有使用网上版权不明的壁纸，而是使用 Crypton 官方在 piapro.net 以 **CC BY-NC 3.0** 授权的官方插图。站点是非商业个人站点，符合该许可的非商业条件。

- **素材**：3 张官方插图，处理成透明 WebP，放在 `public/miku/01.webp`、`02.webp`、`03.webp`；数据在 `src/data/artworks.ts`。原始尺寸只有 500–519px 宽，因此作为封面插画使用（最大高度 500px），不铺满全屏——铺满会明显模糊。
- **轮换**：按 Asia/Shanghai 日期轮换，和每日一言同一套“今天”。`Layout.astro` 的头部内联脚本在首屏绘制前设置 `<html data-art="0|1|2">`，CSS 只显示对应的一张；无 JS 时显示第 0 张。
- **布局**：桌面端封面右栏是插画 + 图注，每日一言移到左栏导读下方；移动端插画在文字与引言之后居中显示。PC / 移动共用同一张透明图，靠 CSS 尺寸和断点适配。
- **署名**：插画下方图注与页脚都包含 `Hatsune Miku · Art by KEI · © Crypton Future Media, Inc. 2007 · CC BY-NC 3.0`，链接到许可与 `piapro.net/license`，并注明已做去底与缩放处理。
- **边界**：只使用官方 CC BY-NC 素材；不使用 Pixiv / 壁纸站的版权不明图片。若将来站点商业化，必须移除这些图或另行取得授权。
- **扩展**：新增第 4 张时，把文件放进 `public/miku/`、在 `artworks.ts` 加一项，并在 `global.css` 的 `.art-slide` 显示规则里加一条 `[data-art="3"]`。

## 16. 每日一言语源（第三轮迭代，2026-11-01）

Jsen 希望每日一言支持 API 与本地互换，并增加更多中文本地句。

- **默认语源可配置**：`src/data/quote-config.ts` 的 `DEFAULT_QUOTE_SOURCE` 决定新访客的默认值，当前为 `"api"`。本地模式按上海日期从 `src/data/quotes.ts` 取句，不产生任何第三方请求。
- **运行时切换**：封面引言右上角有「本地 / API」按钮，选择写入 `localStorage` 的 `jsen-quote-source`，刷新后保持；切换不改 URL 或构建配置。
- **API 模式**：请求 `https://v1.hitokoto.cn/?c=i&encode=json`（诗词分类），按上海日期缓存当天结果到 `jsen-quote-api-YYYYMMDD`；当天再次切换不重复请求。失败（超时、网络、空内容）自动回退本地，并把选择改回本地，避免界面与来源不一致。
- **本地句库**：扩充到约 48 条，其中 40 条中文：先秦诸子、唐诗、宋词、魏晋各选代表句；另保留莎士比亚一句与 7 条编程格言。第一条「路漫漫其修远兮」仍是无 JS 兜底。
- **隐私**：本地模式零第三方请求；当前默认 `api`，首次访问会请求 hitokoto.cn，访客 IP 会暴露给该服务。把默认改回 `local` 即可恢复零第三方请求。
- **内容边界**：API 内容由 hitokoto.cn 提供，可能包含现代作品；只想用公版 / 古典内容就切到本地模式（或把默认改回 `local`）。
- **配置**：想改默认语源改 `DEFAULT_QUOTE_SOURCE`；想换 API 分类改 `HITOKOTO_ENDPOINT` 的 `c` 参数（`d` 文学、`i` 诗词、`k` 哲学；`d` / `k` 可能混入网络投稿，`i` 最干净）。
