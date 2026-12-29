/**
 * 目录交互。
 *
 * 文件职责：
 * - 搜索过滤与匹配高亮；
 * - 结果计数、空状态、清除按钮；
 * - 键盘：/ 聚焦，↑↓ 选择，Enter 打开，Esc 清除；
 * - 鼠标 hover 与键盘 active 状态同步。
 *
 * 数据来自 DOM 上的 data-search / data-field，不直接依赖 entries.ts，
 * 因此组件结构变了也只需要改这里的选择器。
 */

/** 一条目录记录在脚本侧的缓存。 */
interface EntryItem {
	/** 外层 <li data-entry>，用于隐藏、active 和状态读取。 */
	row: HTMLElement;
	/** 是否可点击；soon 不进入键盘序列。 */
	live: boolean;
	/** 预拼好的小写搜索文本。 */
	search: string;
	/** 需要被高亮替换的文本节点（标题、host、描述、标签）。 */
	fields: HTMLElement[];
}

const root = document.querySelector<HTMLElement>("[data-directory]");

if (root) {
	// 一次性抓住所有交互节点，后续不再重复查询。
	const input = root.querySelector<HTMLInputElement>("[data-search-input]");
	const count = root.querySelector<HTMLElement>("[data-entry-count]");
	const status = root.querySelector<HTMLElement>("[data-search-status]");
	const empty = root.querySelector<HTMLElement>("[data-empty]");
	const clear = root.querySelector<HTMLButtonElement>("[data-clear]");
	const list = root.querySelector<HTMLElement>("[data-entry-list]");

	// 把每条记录编译成轻量对象：行、是否 live、搜索串、可高亮字段。
	const items: EntryItem[] = Array.from(
		root.querySelectorAll<HTMLElement>("[data-entry]"),
	).map((row) => ({
		row,
		live: row.dataset.entryStatus === "live",
		search: (row.dataset.search ?? "").toLowerCase(),
		fields: Array.from(row.querySelectorAll<HTMLElement>("[data-field]")),
	}));

	// 保存每个字段的原始文本：高亮会改写 innerHTML，清空搜索时要还原。
	items.forEach((item) => {
		item.fields.forEach((field) => {
			field.dataset.original = field.textContent ?? "";
		});
	});

	// 搜索前的计数文案（例如「共 1 个」），清空搜索时用它恢复。
	const initialCount = count?.textContent ?? "";

	// 键盘活动行在当前可见 live 列表中的位置；-1 表示没有选中。
	let activeIndex = -1;

	/**
	 * 把文本转义成可安全插入 innerHTML 的 HTML。
	 * 搜索高亮是唯一会把文本写回 DOM 的地方。
	 */
	function escapeHtml(text: string): string {
		return text.replace(/[&<>"']/g, (char) => {
			switch (char) {
				case "&":
					return "&amp;";
				case "<":
					return "&lt;";
				case ">":
					return "&gt;";
				case '"':
					return "&quot;";
				default:
					return "&#39;";
			}
		});
	}

	/**
	 * 给文本中所有匹配 query 的子串包上 <mark>。
	 *
	 * 不用正则，避免用户输入被当成正则元字符；
	 * 先按小写查找，再按原文切片，最后逐段转义，防止 XSS。
	 */
	function highlight(text: string, query: string): string {
		if (!query) {
			return escapeHtml(text);
		}

		const haystack = text.toLowerCase();
		const needle = query.toLowerCase();
		let cursor = 0;
		let html = "";
		let matched = false;

		while (true) {
			const index = haystack.indexOf(needle, cursor);

			if (index === -1) {
				html += escapeHtml(text.slice(cursor));
				break;
			}

			matched = true;
			html += escapeHtml(text.slice(cursor, index));
			html += `<mark>${escapeHtml(text.slice(index, index + needle.length))}</mark>`;
			cursor = index + needle.length;
		}

		return matched ? html : escapeHtml(text);
	}

	/**
	 * 当前可见、可点击的记录。
	 * soon 行不参与键盘选择，避免 Enter 落在死路上。
	 */
	function visibleLiveRows(): HTMLElement[] {
		return items
			.filter((item) => item.live && !item.row.hidden)
			.map((item) => item.row);
	}

	/** 清除所有 active 标记，再给指定行加上；row 为 null 时只清除。 */
	function setActive(row: HTMLElement | null): void {
		items.forEach((item) => item.row.removeAttribute("data-active"));

		if (row) {
			row.setAttribute("data-active", "");
		}
	}

	/**
	 * 按查询过滤、更新高亮、计数和空状态。
	 *
	 * 过滤只切换 hidden，不移动 DOM，所以编号保持原值。
	 */
	function filter(rawQuery: string): void {
		const query = rawQuery.trim().toLowerCase();
		let visible = 0;

		items.forEach((item) => {
			const match = query === "" || item.search.includes(query);
			item.row.hidden = !match;

			if (match) {
				visible += 1;
			}

			// 每次过滤都从原始文本重新生成，避免上一次的 <mark> 叠加。
			item.fields.forEach((field) => {
				field.innerHTML = highlight(field.dataset.original ?? "", query);
			});
		});

		activeIndex = -1;
		setActive(null);

		if (empty) {
			empty.hidden = visible !== 0;
		}

		if (count) {
			count.textContent =
				query === "" ? initialCount : `找到 ${visible} 个`;
		}

		// aria-live 区域：向读屏播报过滤结果。
		if (status) {
			status.textContent = query === "" ? "" : `找到 ${visible} 个结果`;
		}
	}

	/** 清空搜索、恢复列表、把焦点放回输入框。 */
	function clearSearch(): void {
		if (!input) {
			return;
		}

		input.value = "";
		filter("");
		input.focus();
	}

	if (input) {
		// 输入即过滤；条目数量很小，不需要防抖。
		input.addEventListener("input", () => filter(input.value));

		// 键盘操作只在搜索框聚焦时生效，避免和页面其他快捷键冲突。
		input.addEventListener("keydown", (event) => {
			const liveRows = visibleLiveRows();

			if (event.key === "ArrowDown" || event.key === "ArrowUp") {
				if (liveRows.length === 0) {
					return;
				}

				event.preventDefault();
				const direction = event.key === "ArrowDown" ? 1 : -1;

				// 第一次按键落到首/尾，之后循环移动。
				activeIndex =
					activeIndex === -1
						? direction === 1
							? 0
							: liveRows.length - 1
						: (activeIndex + direction + liveRows.length) % liveRows.length;

				setActive(liveRows[activeIndex]);
				return;
			}

			if (event.key === "Enter") {
				// 有活动行就打开它；没有就打开第一条可见 live 记录。
				const row = activeIndex >= 0 ? liveRows[activeIndex] : liveRows[0];
				const link = row?.querySelector<HTMLAnchorElement>("a[href]");

				if (link) {
					event.preventDefault();
					link.click();
				}

				return;
			}

			if (event.key === "Escape") {
				// 第一次 Esc 清空搜索；搜索已空时让输入框失焦。
				if (input.value) {
					event.preventDefault();
					clearSearch();
				} else {
					input.blur();
				}
			}
		});
	}

	// 鼠标移入 live 行时同步 activeIndex，保证 hover 后按 Enter 能打开它。
	items.forEach((item) => {
		if (!item.live) {
			return;
		}

		item.row.addEventListener("mouseenter", () => {
			const liveRows = visibleLiveRows();
			const position = liveRows.indexOf(item.row);

			if (position === -1) {
				return;
			}

			activeIndex = position;
			setActive(item.row);
		});
	});

	// 鼠标离开列表时清掉 active，避免视觉状态残留。
	list?.addEventListener("mouseleave", () => {
		activeIndex = -1;
		setActive(null);
	});

	clear?.addEventListener("click", clearSearch);

	// 全局快捷键：不在输入框里时，按 "/" 聚焦搜索。
	document.addEventListener("keydown", (event) => {
		const target = event.target;
		const typing =
			target instanceof HTMLInputElement ||
			target instanceof HTMLTextAreaElement ||
			(target instanceof HTMLElement && target.isContentEditable);

		if (event.key === "/" && !typing && input) {
			event.preventDefault();
			input.focus();
		}
	});
}

// 让 TypeScript 把本文件当作模块，避免与其他脚本的顶层变量冲突。
export {};
