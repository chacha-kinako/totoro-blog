// 作品ページの一覧（サイドバー・作品別ページ・作品一覧で共通して使う）
// ここに載せていても、その作品の記事が1本も無いあいだはサイトに表示されない。
// 記事が公開されると自動で現れる（各ページで記事数を数えて絞り込んでいる）。
export const GHIBLI_WORKS = [
	{ icon: '🌱', name: 'となりのトトロ', desc: 'ほのぼのトトログッズ' },
	{ icon: '🧹', name: '魔女の宅急便', desc: 'キキと一緒に飛ぼう' },
	{ icon: '🔥', name: 'ハウルの動く城', desc: '動く城の住人たち' },
	{ icon: '🛁', name: '千と千尋の神隠し', desc: '湯屋の世界に浸る' },
	{ icon: '🐷', name: '紅の豚', desc: '空を飛ぶ豚の物語' },
	{ icon: '🏰', name: '天空の城ラピュタ', desc: 'バルスの世界' },
	{ icon: '🎻', name: '耳をすませば', desc: 'まっすぐな青春の物語' },
	{ icon: '🐺', name: 'もののけ姫', desc: '森と神々のグッズ' },
	{ icon: '🌾', name: '風の谷のナウシカ', desc: '風の谷の記憶' },
	{ icon: '🏛️', name: 'ジブリ美術館', desc: '三鷹の森のおみやげ' },
	{ icon: '🎡', name: 'ジブリパーク', desc: 'ジブリパークのおみやげ' },
] as const;

export type GhibliWork = (typeof GHIBLI_WORKS)[number];

/** 記事が1本以上ある作品だけに絞り込む */
export function worksWithPosts<T extends { data: { showInWorks?: string[] } }>(
	posts: T[],
): { icon: string; name: string; desc: string }[] {
	return GHIBLI_WORKS.filter((w) =>
		posts.some((p) => (Array.isArray(p.data.showInWorks) ? p.data.showInWorks.includes(w.name) : false)),
	).map((w) => ({ ...w }));
}

// ── ジブリパークの柱（ヘッダーの「ジブリパーク」・/park/） ──
// 作品ページで「ジブリパーク」にチェックした記事が、ジブリパークの柱に並ぶ（管理室の掲載先ボタンが自動でつける）。
// グッズ部屋の記事（パークで買ったグッズのレビュー等）にもつけてよい＝部屋とパークの両方に出る。
// 談話室にはパークの記事を出さない（パーク記事が談話室に散らばらないように）
export const PARK_WORK = 'ジブリパーク';

export function isParkPost(p: { data: { showInWorks?: string[] } }): boolean {
	return Array.isArray(p.data.showInWorks) && p.data.showInWorks.includes(PARK_WORK);
}

// ── 🔨 工房の柱（ヘッダーの「工房」・/kobo/） ──
// けんの記事：自作グッズ・おうち（注文住宅）紹介・飾り方。記事タイプで見分ける（管理室の掲載先ボタンでつける）。
// 工房の記事は談話室には出ない（談話室は guide/tokushu/hikaku/matome/zatsudan だけ）。
// 「ジブリパーク」にもチェックした記事（例：パーク双六の自作）は、工房とパークの両方に出る。
// 工房の記事が1本も無いあいだは、メニュー・ホームの看板・/kobo/ のページを出さない（空の部屋を見せない）。
export const KOBO_SECTIONS = [
	{ type: 'jisaku', icon: '🔨', title: '自作グッズ' },
	{ type: 'ouchi', icon: '🏠', title: 'おうち紹介' },
	{ type: 'kazari', icon: '🖼', title: '飾り方のヒミツ' },
] as const;
const KOBO_TYPES: readonly string[] = KOBO_SECTIONS.map((s) => s.type);

export function isKoboPost(p: { data: { articleType?: string } }): boolean {
	return KOBO_TYPES.includes(p.data.articleType ?? '');
}
