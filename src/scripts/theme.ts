/**
 * 明暗主题切换。
 *
 * 文件职责：
 * - 读写 <html data-theme>；
 * - 持久化到 localStorage（键：jsen-theme）；
 * - 同步浏览器 theme-color；
 * - 更新按钮的 aria-label。
 *
 * 首次主题由 Layout.astro 的头部内联脚本在绘制前设置，避免闪白。
 */
const STORAGE_KEY = "jsen-theme";
const root = document.documentElement;
const toggle = document.querySelector<HTMLButtonElement>("[data-theme-toggle]");
const themeColor = document.querySelector<HTMLMetaElement>(
	'meta[name="theme-color"]',
);

type Theme = "dark" | "light";

/** 读取当前主题；没有设置或值非法时按默认暗色处理。 */
function current(): Theme {
	return root.dataset.theme === "light" ? "light" : "dark";
}

/** 应用主题，并同步无障碍标签与浏览器主题色。 */
function apply(theme: Theme): void {
	root.dataset.theme = theme;

	// 按钮文字由 CSS 根据 data-theme 切换，这里只更新读屏用的标签。
	toggle?.setAttribute(
		"aria-label",
		theme === "dark" ? "切换到亮色主题" : "切换到暗色主题",
	);

	if (themeColor) {
		themeColor.setAttribute(
			"content",
			theme === "dark" ? "#0f1615" : "#f7f5ef",
		);
	}
}

// 初始化一次：确保按钮标签和 theme-color 与头部脚本设置的主题一致。
apply(current());

toggle?.addEventListener("click", () => {
	const next: Theme = current() === "dark" ? "light" : "dark";
	apply(next);

	try {
		localStorage.setItem(STORAGE_KEY, next);
	} catch {
		// 隐私模式下存不了，就只在本次生效。
	}
});

// 让 TypeScript 把本文件当作模块，避免与其他脚本的顶层变量冲突。
export {};
