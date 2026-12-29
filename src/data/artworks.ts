/**
 * 封面插画数据源。
 *
 * 文件职责：
 * - 列出封面可轮换的官方初音插图及原始尺寸；
 * - 供 Cover.astro 渲染图片，供 Layout.astro 读取轮换数量。
 *
 * 许可：Crypton Future Media 官方插图，CC BY-NC 3.0；仅限非商业使用。
 * 新增第 4 张时，除了在这里加一项，还要在 global.css 的 .art-slide 显示规则里
 * 加一条 html[data-art="3"] .art-slide[data-art="3"] 规则。
 */

/** 一张封面插画。 */
export interface Artwork {
	/** public 下的公开路径。 */
	src: string;
	/** 原始像素宽度，用于 img 的 width 属性，减少布局跳动。 */
	width: number;
	/** 原始像素高度，用于 img 的 height 属性。 */
	height: number;
}

/**
 * 官方初音未来插图，按 CC BY-NC 3.0 用于非商业个人站点。
 *
 * 来源：https://piapro.net/intl/en_for_creators.html
 * 已做去底与缩放处理；署名见封面图注与页脚。
 * 三张图由 Layout.astro 按上海日期轮换，CSS 只显示 html[data-art] 指定的那一张。
 */
export const artworks: Artwork[] = [
	{ src: "/miku/01.webp", width: 519, height: 791 },
	{ src: "/miku/02.webp", width: 500, height: 620 },
	{ src: "/miku/03.webp", width: 500, height: 600 },
];
