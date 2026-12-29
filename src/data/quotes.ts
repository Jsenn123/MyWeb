/**
 * 每日一言：本地句库。
 *
 * 文件职责：
 * - 存放本地语源的文本与出处；
 * - 轮换逻辑在 scripts/quote.ts，按上海日期对句库长度取模；
 * - API 语源不读这个文件，见 quote-config.ts。
 *
 * 本地句库以中国古典诗词、诸子与编程格言为主。
 * 新增句子直接往 quotes 数组里加；出处请保持真实、可核对。
 * 第一条同时作为服务端兜底：无 JS 或脚本未执行时，页面会显示它。
 */

/** 一条每日一言。 */
export interface Quote {
	/** 正文。 */
	text: string;
	/** 出处；显示时会自动加破折号。 */
	source: string;
}

/**
 * 本地句库。
 *
 * 轮换只依赖数组顺序和日期，不依赖随机数，所以同一天刷新内容不变。
 * 第一条同时作为无 JS 兜底。
 */
export const quotes: Quote[] = [
	// 先秦与诸子
	{
		text: "路漫漫其修远兮，吾将上下而求索。",
		source: "屈原《离骚》",
	},
	{
		text: "千里之行，始于足下。",
		source: "老子《道德经》",
	},
	{
		text: "合抱之木，生于毫末。",
		source: "老子《道德经》",
	},
	{
		text: "上善若水，水善利万物而不争。",
		source: "老子《道德经》",
	},
	{
		text: "知人者智，自知者明。",
		source: "老子《道德经》",
	},
	{
		text: "祸兮福之所倚，福兮祸之所伏。",
		source: "老子《道德经》",
	},
	{
		text: "知之为知之，不知为不知，是知也。",
		source: "《论语·为政》",
	},
	{
		text: "工欲善其事，必先利其器。",
		source: "《论语·卫灵公》",
	},
	{
		text: "三人行，必有我师焉。",
		source: "《论语·述而》",
	},
	{
		text: "学而不思则罔，思而不学则殆。",
		source: "《论语·为政》",
	},
	{
		text: "己所不欲，勿施于人。",
		source: "《论语·颜渊》",
	},
	{
		text: "士不可以不弘毅，任重而道远。",
		source: "《论语·泰伯》",
	},
	{
		text: "不积跬步，无以至千里。",
		source: "荀子《劝学》",
	},
	{
		text: "人生天地之间，若白驹之过隙，忽然而已。",
		source: "《庄子·知北游》",
	},
	{
		text: "穷则独善其身，达则兼善天下。",
		source: "《孟子·尽心上》",
	},
	{
		text: "生于忧患，死于安乐。",
		source: "《孟子·告子下》",
	},
	{
		text: "天行健，君子以自强不息。",
		source: "《周易·乾》",
	},
	{
		text: "地势坤，君子以厚德载物。",
		source: "《周易·坤》",
	},

	// 唐诗
	{
		text: "长风破浪会有时，直挂云帆济沧海。",
		source: "李白《行路难·其一》",
	},
	{
		text: "天生我材必有用，千金散尽还复来。",
		source: "李白《将进酒》",
	},
	{
		text: "会当凌绝顶，一览众山小。",
		source: "杜甫《望岳》",
	},
	{
		text: "读书破万卷，下笔如有神。",
		source: "杜甫《奉赠韦左丞丈二十二韵》",
	},
	{
		text: "随风潜入夜，润物细无声。",
		source: "杜甫《春夜喜雨》",
	},
	{
		text: "无边落木萧萧下，不尽长江滚滚来。",
		source: "杜甫《登高》",
	},
	{
		text: "海内存知己，天涯若比邻。",
		source: "王勃《送杜少府之任蜀州》",
	},
	{
		text: "落霞与孤鹜齐飞，秋水共长天一色。",
		source: "王勃《滕王阁序》",
	},
	{
		text: "明月松间照，清泉石上流。",
		source: "王维《山居秋暝》",
	},
	{
		text: "行到水穷处，坐看云起时。",
		source: "王维《终南别业》",
	},
	{
		text: "大漠孤烟直，长河落日圆。",
		source: "王维《使至塞上》",
	},
	{
		text: "春蚕到死丝方尽，蜡炬成灰泪始干。",
		source: "李商隐《无题》",
	},
	{
		text: "身无彩凤双飞翼，心有灵犀一点通。",
		source: "李商隐《无题》",
	},
	{
		text: "欲穷千里目，更上一层楼。",
		source: "王之涣《登鹳雀楼》",
	},

	// 宋诗宋词
	{
		text: "山重水复疑无路，柳暗花明又一村。",
		source: "陆游《游山西村》",
	},
	{
		text: "纸上得来终觉浅，绝知此事要躬行。",
		source: "陆游《冬夜读书示子聿》",
	},
	{
		text: "且将新火试新茶，诗酒趁年华。",
		source: "苏轼《望江南·超然台作》",
	},
	{
		text: "博观而约取，厚积而薄发。",
		source: "苏轼《稼说送张琥》",
	},
	{
		text: "竹杖芒鞋轻胜马，谁怕？一蓑烟雨任平生。",
		source: "苏轼《定风波》",
	},
	{
		text: "众里寻他千百度，蓦然回首，那人却在，灯火阑珊处。",
		source: "辛弃疾《青玉案·元夕》",
	},
	{
		text: "人生自古谁无死，留取丹心照汗青。",
		source: "文天祥《过零丁洋》",
	},

	// 魏晋
	{
		text: "采菊东篱下，悠然见南山。",
		source: "陶渊明《饮酒·其五》",
	},

	// 西方
	{
		text: "凡是过去，皆为序章。",
		source: "莎士比亚《暴风雨》",
	},

	// 编程与工程
	{
		text: "Talk is cheap. Show me the code.",
		source: "Linus Torvalds",
	},
	{
		text: "Simplicity is prerequisite for reliability.",
		source: "Edsger W. Dijkstra",
	},
	{
		text: "Premature optimization is the root of all evil.",
		source: "Donald Knuth",
	},
	{
		text: "Programs must be written for people to read, and only incidentally for machines to execute.",
		source: "Harold Abelson & Gerald Jay Sussman",
	},
	{
		text: "The purpose of computing is insight, not numbers.",
		source: "Richard Hamming",
	},
	{
		text: "Make it work, make it right, make it fast.",
		source: "Kent Beck",
	},
	{
		text: "Stay hungry, stay foolish.",
		source: "Stewart Brand",
	},
];
