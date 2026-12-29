/**
 * 上海时间工具。
 *
 * 文件职责：
 * - 全站唯一的“今天”来源：顶栏日期、时钟、每日一言、封面插画轮换都从这里取；
 * - 固定使用 Asia/Shanghai，避免访客时区不同导致页面出现两个“今天”。
 */

/** 拆分后的上海日期时间；全部是两位字符串，方便直接拼接展示。 */
export interface ShanghaiParts {
	year: string;
	month: string;
	day: string;
	hour: string;
	minute: string;
}

// en-GB + hour12:false 会稳定输出 24 小时制的 ISO 风格 parts，便于拆分。
const formatter = new Intl.DateTimeFormat("en-GB", {
	timeZone: "Asia/Shanghai",
	year: "numeric",
	month: "2-digit",
	day: "2-digit",
	hour: "2-digit",
	minute: "2-digit",
	hour12: false,
});

/**
 * 取某一时刻对应的上海日期时间。
 *
 * @param date 要转换的时刻，默认为当前时间。
 * @returns 拆分后的年月日时分。
 */
export function getShanghaiParts(date = new Date()): ShanghaiParts {
	const parts = formatter.formatToParts(date);
	const value = (type: string) =>
		parts.find((part) => part.type === type)?.value ?? "";

	const hour = value("hour");

	return {
		year: value("year"),
		month: value("month"),
		day: value("day"),
		// 部分运行时在午夜会返回 "24"，统一归一成 "00"。
		hour: hour === "24" ? "00" : hour,
		minute: value("minute"),
	};
}

/**
 * 把上海日期格式化为 `YYYY.MM.DD`。
 *
 * @param parts getShanghaiParts() 的结果。
 */
export function formatDate(parts: ShanghaiParts): string {
	return `${parts.year}.${parts.month}.${parts.day}`;
}

/**
 * 把上海时间格式化为 `HH:MM`。
 *
 * @param parts getShanghaiParts() 的结果。
 */
export function formatClock(parts: ShanghaiParts): string {
	return `${parts.hour}:${parts.minute}`;
}

/**
 * 返回上海日期对应的 UTC 天序号。
 *
 * 用作每日轮换索引：同一天内稳定，跨过上海零点加一。
 * 先取上海年月日，再按 UTC 零点计算，避免 DST / 时区偏移影响取模。
 *
 * @param date 要计算的时刻，默认为当前时间。
 */
export function shanghaiDayIndex(date = new Date()): number {
	const parts = getShanghaiParts(date);
	return Math.floor(
		Date.UTC(Number(parts.year), Number(parts.month) - 1, Number(parts.day)) /
			86_400_000,
	);
}
