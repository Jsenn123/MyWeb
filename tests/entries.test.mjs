import assert from "node:assert/strict";
import test from "node:test";
import {
	getEntries,
	getFeaturedEntry,
} from "../src/data/entries.ts";

function live(slug, added) {
	return {
		slug,
		host: `${slug}.example`,
		url: `https://${slug}.example/`,
		title: slug,
		description: "test",
		tags: [],
		pinyin: slug,
		status: "live",
		added,
	};
}

function soon(slug, added) {
	return {
		...live(slug, added),
		status: "soon",
		url: undefined,
	};
}

test("当前数据选中最后上线的在线刷题，并保留目录编号", () => {
	const featured = getFeaturedEntry();
	assert.equal(featured?.entry.slug, "study");
	assert.equal(featured?.index, 1);
	assert.equal(getEntries()[featured.index].slug, "study");
});

test("添加更晚上线的条目后自动选中新条目", () => {
	const list = [
		live("blog", "2026-11-01"),
		live("study", "2026-12-29"),
		live("new", "2027-01-02"),
	];
	const featured = getFeaturedEntry(list);
	assert.equal(featured?.entry.slug, "new");
	assert.equal(featured?.index, 2);
});

test("同一天添加多个条目时选中靠后的条目", () => {
	const list = [
		live("blog", "2026-11-01"),
		live("study", "2026-12-29"),
		live("same-day", "2026-12-29"),
	];
	const featured = getFeaturedEntry(list);
	assert.equal(featured?.entry.slug, "same-day");
	assert.equal(featured?.index, 2);
});

test("更晚的筹备中条目不参与最新导读选择", () => {
	const list = [
		live("blog", "2026-11-01"),
		live("study", "2026-12-29"),
		soon("upcoming", "2027-01-02"),
	];
	const featured = getFeaturedEntry(list);
	assert.equal(featured?.entry.slug, "study");
	assert.equal(featured?.index, 1);
});

test("没有已上线条目时返回空结果", () => {
	const list = [soon("first", "2026-11-01"), soon("second", "2026-12-29")];
	assert.equal(getFeaturedEntry(list), undefined);
});

test("选择最新条目时不修改传入数组的顺序", () => {
	const list = [
		live("later", "2027-01-02"),
		live("earlier", "2026-11-01"),
	];
	getFeaturedEntry(list);
	assert.deepEqual(
		list.map((entry) => entry.slug),
		["later", "earlier"],
	);
});
