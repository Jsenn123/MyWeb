# MyWeb · Jsen web-home

主要是个人网站的导航页，各分子域并不在此

`huangjiesen.com` 的个人子域入口，页面由两部分组成：

1. **封面**：名字、介绍、最新导读、每日一言、按日期轮换的初音插画；
2. **目录**：全部子域索引，支持中文 / 英文 / 拼音搜索与键盘导航。

新增一个子域只需要改 `src/data/entries.ts`，编号、计数、搜索、键盘导航和封面「最新」导读会自动生效。

## 技术栈

- Astro 7（静态页面，Cloudflare adapter 部署，无前端框架）
- TypeScript 6（`astro check` 当前不支持 TypeScript 7）
- 手写 CSS，无 Tailwind、无外部字体；本地模式不请求第三方资源

## 目录结构

```text
src/
├── components/
│   ├── Cover.astro       封面：名字、导读、每日一言、插画、滚动提示
│   ├── DailyQuote.astro  每日一言块
│   ├── Directory.astro   目录：标题、搜索、列表、空状态
│   ├── EntryRow.astro    单条子域记录
│   └── Footer.astro      页脚与插画署名
├── data/
│   ├── entries.ts        子域数据（新增子域改这里）
│   ├── quotes.ts         本地每日一言句库（40 条中文 + 编程格言）
│   ├── quote-config.ts   每日一言语源 / API 配置
│   └── artworks.ts       封面插画列表
├── layouts/
│   └── Layout.astro      文档骨架、SEO、主题 / 插画预置脚本
├── lib/
│   └── time.ts           上海时间工具（全站唯一的“今天”）
├── pages/
│   └── index.astro       页面组装
├── scripts/
│   ├── clock.ts          顶栏时钟
│   ├── quote.ts          每日一言轮换
│   ├── directory.ts      搜索、高亮、键盘导航
│   └── theme.ts          明暗主题切换
└── styles/
    └── global.css        设计变量、reset、全局规则
public/
├── favicon.svg
└── miku/                 官方初音插画（CC BY-NC 3.0）
docs/superpowers/specs/   设计说明
```

## 常用命令

| 命令            | 作用                     |
| :-------------- | :----------------------- |
| `pnpm dev`      | 本地开发服务器           |
| `pnpm build`    | 构建到 `dist/client/`（Cloudflare） |
| `pnpm preview`  | 预览构建结果             |
| `pnpm check`    | Astro / TypeScript 检查  |
| `pnpm test`     | 测试封面「最新」子域选择规则 |
| `pnpm generate-types` | 生成 Cloudflare 类型 |

## 新增子域

在 `src/data/entries.ts` 的 `entries` 数组里加一项：

```ts
{
  slug: "lab",
  host: "lab.huangjiesen.com",
  url: "https://lab.huangjiesen.com",
  title: "实验室",
  description: "随便做点东西。",
  tags: ["实验"],
  pinyin: "shi yan shi",
  status: "live",
  added: "2026-11-02",
}
```

`status: "soon"` 时不要填 `url`，类型会直接禁止。

## 主题与插画

- 默认暗色，顶栏 `LIGHT / DARK` 切换，选择存在 `localStorage` 的 `jsen-theme`。
- 封面插画按上海日期轮换；新增第 4 张时，除了改 `artworks.ts`，还要在 `global.css` 补一条 `[data-art="3"]` 显示规则。
- 插画是 Crypton 官方素材，CC BY-NC 3.0，仅限非商业使用；署名在封面图注和页脚。若将来商业化，请移除或另行取得授权。

## 每日一言

- 本地模式：内容来自 `src/data/quotes.ts`，按上海日期轮换，不请求第三方。
- 当前默认语源是 `api`（`src/data/quote-config.ts` 的 `DEFAULT_QUOTE_SOURCE`）；首次访问会请求 hitokoto.cn。想恢复零第三方请求就改成 `local`。
- 封面引言右上角可在「本地 / API」之间切换；选择记在 `localStorage` 的 `jsen-quote-source`。
- API 模式请求 `hitokoto.cn` 的诗词分类（`c=i`），按上海日期缓存当天结果；失败会自动回退本地。
- 想换 API 分类：改 `HITOKOTO_ENDPOINT` 的 `c` 参数。
- API 内容由 hitokoto.cn 提供，可能包含现代作品；只想用公版 / 古典内容就切到本地模式。

## 注释约定

- 每个源码文件顶部有一段文件头，说明该文件主要控制什么。
- 导出的接口、函数、数据使用 JSDoc；复杂逻辑在关键分支前用行内注释说明原因。
- Astro 模板用 HTML 注释分区，CSS 用 `/* ===== 分区 ===== */`。
- `package.json`、`pnpm-lock.yaml` 这类 strict JSON / 自动生成文件不放注释；`tsconfig.json` 用 JSONC 注释说明配置来源。

## 设计文档

完整设计说明在 [docs/superpowers/specs/2026-11-01-web-home-design.md](docs/superpowers/specs/2026-11-01-web-home-design.md)。
