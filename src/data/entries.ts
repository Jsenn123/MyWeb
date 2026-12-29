/**
 * 子域数据源。
 *
 * 文件职责：
 * - 定义目录条目的 TypeScript 形状；
 * - 维护实际子域列表；
 * - 提供按上线日期稳定排序的 getEntries() 与最新可用子域选择。
 *
 * 新增子域：在 entries 数组里加一项即可，编号、计数、搜索和键盘导航会自动生效。
 */

/** 所有目录条目共享的字段。 */
interface EntryBase {
	/** URL 中的短名，也参与搜索，例如 "blog"。 */
	slug: string;
	/** 展示与搜索用的完整子域，例如 "blog.huangjiesen.com"。 */
	host: string;
	/** 目录里的标题。 */
	title: string;
	/** 一行描述，同时参与搜索。 */
	description: string;
	/** 标签，参与展示与搜索。 */
	tags: string[];
	/** 拼音，空格分词，例如 "bo ke"；用于中文和首字母搜索。 */
	pinyin: string;
	/** 上线日期（ISO），只用于排序，不在行内展示。 */
	added: string;
}

/** 已上线条目：必须有可跳转的 url。 */
export type LiveEntry = EntryBase & {
	status: "live";
	url: string;
};

/** 筹备中条目：从类型上禁止填 url，避免出现占位链接。 */
export type SoonEntry = EntryBase & {
	status: "soon";
	url?: never;
};

/** 目录条目的可辨识联合；渲染时可直接按 status 收窄。 */
export type SubdomainEntry = LiveEntry | SoonEntry;

/**
 * 子域列表。
 *
 * 这是全站唯一需要手改的数据入口：
 * 新增子域时在数组里加一项，typecheck 会检查字段是否齐全。
 */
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
	{
		slug: "study",
		host: "study.huangjiesen.com",
		url: "https://study.huangjiesen.com/",
		title: "在线刷题",
		description: "本地优先的个人题库与刷题工作台。",
		tags: ["学习", "题库"],
		pinyin: "zai xian shua ti",
		status: "live",
		added: "2026-12-29",
	},
];

/**
 * 返回排序后的条目副本。
 *
 * 规则：
 * - 按 added 升序排列；
 * - 同一天保持数组原顺序（用原索引做稳定 tiebreak）；
 * - 不修改 entries 本身，避免不同调用方互相影响。
 *
 * 编号由调用方按返回位置生成，所以搜索过滤时只隐藏行、不重新编号。
 */
export function getEntries(): SubdomainEntry[] {
	return sortEntries(entries);
}

/**
 * 取最新上线的可用子域，返回目录编号对应的位置。
 *
 * 按 added 升序排列后取最后一条 live：上线日期越晚越靠后，
 * 同一天则数组中靠后的条目优先；较新的筹备中条目会被跳过。
 */
export function getFeaturedEntry(
	list: readonly SubdomainEntry[] = entries,
): { entry: LiveEntry; index: number } | undefined {
	const sorted = sortEntries(list);
	const index = sorted.findLastIndex((entry) => entry.status === "live");
	const entry = sorted[index];
	if (!entry || entry.status !== "live") return undefined;
	return { entry, index };
}

/** 按 added 升序稳定排序；同一天保持传入顺序。 */
function sortEntries(list: readonly SubdomainEntry[]): SubdomainEntry[] {
	return list
		.map((entry, index) => ({ entry, index }))
		.sort(
			(a, b) =>
				a.entry.added.localeCompare(b.entry.added) || a.index - b.index,
		)
		.map(({ entry }) => entry);
}
