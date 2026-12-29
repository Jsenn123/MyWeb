/**
 * 顶栏时钟。
 *
 * 文件职责：
 * - 把 [data-today] / [data-clock] 更新为上海日期与时间；
 * - 每分钟对齐刷新；
 * - 页面隐藏时暂停计时，重新可见时立即校准。
 *
 * 服务端已在 HTML 里渲染构建日期与 `--:--` 兜底，这里只做增强。
 */
import { formatClock, formatDate, getShanghaiParts } from "../lib/time";

const clock = document.querySelector<HTMLElement>("[data-clock]");
const today = document.querySelector<HTMLElement>("[data-today]");

// setTimeout 的返回值；用 clearTimeout 暂停和重排。
let timer: number | undefined;

/** 读取上海时间并写入顶栏。 */
function render(): void {
	const parts = getShanghaiParts();

	if (clock) {
		clock.textContent = formatClock(parts);
	}

	if (today) {
		today.textContent = formatDate(parts);
		// 同步 <time datetime>，方便读屏和机器读取。
		today.setAttribute(
			"datetime",
			`${parts.year}-${parts.month}-${parts.day}`,
		);
	}
}

/**
 * 立即渲染一次，并在下一个整分钟重新调度。
 * 这样时钟不会因为页面打开时间而持续偏移。
 */
function schedule(): void {
	window.clearTimeout(timer);
	render();
	timer = window.setTimeout(schedule, 60_000 - (Date.now() % 60_000));
}

// 只有页面上存在时钟或日期节点时才启动，避免无意义计时。
if (clock || today) {
	document.addEventListener("visibilitychange", () => {
		if (document.hidden) {
			// 后台标签页不需要每分钟更新。
			window.clearTimeout(timer);
		} else {
			// 回到前台时立即校准，而不是等下一个周期。
			schedule();
		}
	});

	schedule();
}
