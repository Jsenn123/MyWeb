/**
 * Astro 构建配置。
 *
 * 控制内容：
 * - site：canonical / OG 使用的正式域名；
 * - adapter：Cloudflare adapter（部署目标为 Cloudflare Workers）；
 * - 页面默认仍为预渲染（output: static）。
 */
// @ts-check
import { defineConfig } from "astro/config";

import cloudflare from "@astrojs/cloudflare";

export default defineConfig({
  // 正式域名；Layout.astro 用它生成 canonical 与 og:url。
  site: "https://huangjiesen.com",

  adapter: cloudflare(),
});