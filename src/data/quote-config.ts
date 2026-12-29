/**
 * 每日一言语源配置。
 *
 * 文件职责：
 * - 定义 local / api 两种语源；
 * - 控制首次访问的默认语源；
 * - 集中存放 localStorage 键与 hitokoto API 地址。
 *
 * 默认值由 DEFAULT_QUOTE_SOURCE 决定（当前为 api）。
 * 本地模式不请求第三方，内容完全来自 quotes.ts；
 * API 模式才会访问 hitokoto.cn；用户选择会记在 localStorage。
 */

/** 每日一言的来源：本地句库或远程 API。 */
export type QuoteSource = "local" | "api";

/** 首次访问的默认语源；当前为 api，改成 local 可让新访客默认走本地。 */
export const DEFAULT_QUOTE_SOURCE: QuoteSource = "api";

/** 记住用户手动选择的语源；与主题键分开，互不影响。 */
export const QUOTE_SOURCE_STORAGE_KEY = "jsen-quote-source";

/**
 * hitokoto.cn 一言 API。
 *
 * 默认 c=i（诗词），内容稳定为中文古典诗词；
 * 想更广可改成 c=d（文学）、c=k（哲学），或组合 c=d&c=i&c=k。
 * 注意 c=d / c=k 里可能混入网络投稿，c=i 最干净。
 */
export const HITOKOTO_ENDPOINT =
	"https://v1.hitokoto.cn/?c=i&encode=json";
