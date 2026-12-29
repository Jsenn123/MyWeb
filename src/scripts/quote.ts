/**
 * 每日一言：本地句库 / API 语源切换。
 *
 * 文件职责：
 * - 按上海日期从 quotes.ts 确定性地轮换本地句；
 * - 用户可切换为 hitokoto.cn API，选择记在 localStorage；
 * - API 结果按上海日期缓存，失败时自动回退本地；
 * - 切换后同步日期、出处、按钮文字和读屏状态。
 *
 * 默认语源由 quote-config.ts 的 DEFAULT_QUOTE_SOURCE 决定（当前为 api）；
 * 本地模式不产生任何第三方请求，API 模式才会访问 hitokoto.cn。
 */
import {
	DEFAULT_QUOTE_SOURCE,
	HITOKOTO_ENDPOINT,
	QUOTE_SOURCE_STORAGE_KEY,
	type QuoteSource,
} from "../data/quote-config";
import { quotes } from "../data/quotes";
import { formatDate, getShanghaiParts, shanghaiDayIndex } from "../lib/time";

/** hitokoto.cn 返回的最小字段集。 */
interface HitokotoResponse {
	hitokoto?: string;
	from?: string;
	from_who?: string | null;
}

/** 本地句和 API 句统一的渲染形状。 */
interface RenderedQuote {
	text: string;
	source: string;
}

const root = document.querySelector<HTMLElement>("[data-quote]");

if (root && quotes.length > 0) {
	const text = root.querySelector<HTMLElement>("[data-quote-text]");
	const source = root.querySelector<HTMLElement>("[data-quote-source]");
	const date = root.querySelector<HTMLElement>("[data-quote-date]");
	const toggle = root.querySelector<HTMLButtonElement>(
		"[data-quote-source-toggle]",
	);
	const toggleLabel = root.querySelector<HTMLElement>(
		"[data-quote-source-label]",
	);
	const status = root.querySelector<HTMLElement>("[data-quote-status]");

	// 当前语源；改动时同步按钮、持久化和请求状态。
	let currentSource: QuoteSource = DEFAULT_QUOTE_SOURCE;

	// 每次请求/切换递增；只有最新请求允许写回 DOM，避免快速切换时旧响应覆盖新状态。
	let requestId = 0;

	/** 读取用户保存的语源；非法值回退到默认。 */
	function readStoredSource(): QuoteSource {
		try {
			const saved = localStorage.getItem(QUOTE_SOURCE_STORAGE_KEY);
			if (saved === "local" || saved === "api") {
				return saved;
			}
		} catch {
			// 隐私模式下读不到，使用默认值。
		}
		return DEFAULT_QUOTE_SOURCE;
	}

	/** 持久化语源；失败时只在本次生效。 */
	function storeSource(next: QuoteSource): void {
		try {
			localStorage.setItem(QUOTE_SOURCE_STORAGE_KEY, next);
		} catch {
			// 隐私模式下存不了，忽略。
		}
	}

	/** 更新今日日期（上海时间）。 */
	function renderDate(): void {
		if (date) {
			date.textContent = `今日 · ${formatDate(getShanghaiParts())}`;
		}
	}

	/** 把一句引言写进 DOM。 */
	function renderQuote(quote: RenderedQuote): void {
		if (text) {
			text.textContent = quote.text;
		}

		if (source) {
			source.textContent = `— ${quote.source}`;
		}
	}

	/** 同步语源按钮的文字、状态与无障碍标签。 */
	function renderToggle(): void {
		if (toggleLabel) {
			toggleLabel.textContent = currentSource === "api" ? "API" : "本地";
		}

		toggle?.setAttribute(
			"aria-label",
			currentSource === "api" ? "切换为本地句库" : "切换为 API 一言",
		);
		toggle?.setAttribute("aria-pressed", String(currentSource === "api"));
	}

	/** 请求中的按钮状态：显示 API…，并告诉读屏正在忙。 */
	function setLoading(loading: boolean): void {
		if (toggle) {
			toggle.dataset.loading = String(loading);
			toggle.setAttribute("aria-busy", String(loading));
		}

		if (toggleLabel) {
			toggleLabel.textContent = loading
				? "API…"
				: currentSource === "api"
					? "API"
					: "本地";
		}
	}

	/** 渲染当天的本地句；同一天刷新结果不变。 */
	function renderLocal(): void {
		const index =
			((shanghaiDayIndex() % quotes.length) + quotes.length) % quotes.length;
		const quote = quotes[index];

		renderQuote({ text: quote.text, source: quote.source });
		renderDate();
	}

	/** 把 API 的 from / from_who 拼成出处。 */
	function formatApiSource(data: HitokotoResponse): string {
		const parts = [data.from_who?.trim(), data.from?.trim()].filter(
			(part): part is string => Boolean(part),
		);

		return parts.length > 0 ? parts.join(" · ") : "一言";
	}

	/** API 结果按上海日期缓存，切回来时不必重复请求。 */
	function apiCacheKey(): string {
		const parts = getShanghaiParts();
		return `jsen-quote-api-${parts.year}${parts.month}${parts.day}`;
	}

	/** 读取当天的 API 缓存；损坏或不可读时按未命中处理。 */
	function readApiCache(key: string): RenderedQuote | null {
		try {
			const raw = localStorage.getItem(key);
			if (!raw) {
				return null;
			}

			const parsed = JSON.parse(raw) as {
				text?: unknown;
				source?: unknown;
			};

			if (
				typeof parsed.text === "string" &&
				typeof parsed.source === "string"
			) {
				return { text: parsed.text, source: parsed.source };
			}
		} catch {
			// 缓存损坏或不可读，按未命中处理。
		}

		return null;
	}

	/** 写入当天的 API 缓存；失败不影响当前展示。 */
	function writeApiCache(key: string, quote: RenderedQuote): void {
		try {
			localStorage.setItem(key, JSON.stringify(quote));
		} catch {
			// 隐私模式下缓存失败，忽略。
		}
	}

	/**
	 * 请求 API；失败时回退本地，并保持界面与来源一致。
	 *
	 * @param announce 是否向读屏播报状态；初始化时传 false，避免首屏打扰。
	 */
	async function loadApiQuote(announce: boolean): Promise<void> {
		const id = ++requestId;
		const cacheKey = apiCacheKey();
		const cached = readApiCache(cacheKey);

		// 当天已经取过就直接用缓存，不再发请求。
		if (cached) {
			renderQuote(cached);
			renderDate();
			setLoading(false);
			if (announce && status) {
				status.textContent = "已读取今天的 API 一言缓存";
			}
			return;
		}

		setLoading(true);

		// 手动超时，避免 API 无响应时按钮一直停在「API…」。
		const controller = new AbortController();
		const timeout = window.setTimeout(() => controller.abort(), 8000);

		try {
			const response = await fetch(HITOKOTO_ENDPOINT, {
				headers: { Accept: "application/json" },
				signal: controller.signal,
			});

			if (!response.ok) {
				throw new Error(`HTTP ${response.status}`);
			}

			const data = (await response.json()) as HitokotoResponse;

			if (!data.hitokoto) {
				throw new Error("API 返回了空内容");
			}

			const quote: RenderedQuote = {
				text: data.hitokoto,
				source: formatApiSource(data),
			};

			writeApiCache(cacheKey, quote);

			// 用户可能在请求期间切回本地；只应用最新一次请求。
			if (id === requestId && currentSource === "api") {
				renderQuote(quote);
				renderDate();
				if (announce && status) {
					status.textContent = "已切换到 API 一言";
				}
			}
		} catch (error) {
			if (id !== requestId) {
				return;
			}

			// API 不可用时回到本地，避免按钮显示 API 但内容是本地句。
			console.warn("每日一言 API 不可用，已回退到本地句库。", error);
			setSource("local", true, false);
			if (announce && status) {
				status.textContent = "API 不可用，已切回本地句库";
			}
		} finally {
			window.clearTimeout(timeout);
			if (id === requestId) {
				setLoading(false);
			}
		}
	}

	/**
	 * 切换语源。
	 *
	 * @param next 目标语源。
	 * @param persist 是否写入 localStorage。
	 * @param announce 是否更新读屏状态；初始化时传 false。
	 */
	function setSource(
		next: QuoteSource,
		persist: boolean,
		announce = true,
	): void {
		currentSource = next;
		renderToggle();

		if (next === "api") {
			// 先显示本地当天句作为兜底，API 返回后再替换。
			renderLocal();
			if (announce && status) {
				status.textContent = "正在请求 API 一言";
			}
			void loadApiQuote(announce);
		} else {
			// 使在途 API 请求失效，避免它稍后覆盖本地内容。
			requestId += 1;
			setLoading(false);
			renderLocal();
			if (announce && status) {
				status.textContent = "已切换到本地句库";
			}
		}

		if (persist) {
			storeSource(next);
		}
	}

	toggle?.addEventListener("click", () => {
		setSource(currentSource === "api" ? "local" : "api", true);
	});

	// 初始化：读取保存的语源；未保存时沿用 DEFAULT_QUOTE_SOURCE（当前为 api）。
	setSource(readStoredSource(), false, false);
}

// 让 TypeScript 把本文件当作模块，避免与其他脚本的顶层变量冲突。
export {};
