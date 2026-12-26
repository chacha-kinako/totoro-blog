// @ts-check

import fs from 'node:fs';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import remarkBreaks from 'remark-breaks';
import { visit } from 'unist-util-visit';
import { defineConfig, fontProviders } from 'astro/config';

/**
 * 表を <div class="table-scroll"> で包む。
 * 表そのものは本文の幅いっぱいに広げたい（以前は表自体を横スクロール要素にしていたため、
 * 幅の割り振りが効かず中身が左半分に寄って見えていた）。
 * 列が多くて画面に収まらないときだけ、この外側の枠が横スクロールする。
 */
function rehypeWrapTables() {
	return (tree) => {
		visit(tree, 'element', (node, index, parent) => {
			if (node.tagName !== 'table' || !parent || index === undefined) return;
			if (parent.type === 'element' && parent.properties?.className?.includes?.('table-scroll')) return;
			parent.children[index] = {
				type: 'element',
				tagName: 'div',
				properties: { className: ['table-scroll'] },
				children: [node],
			};
		});
	};
}

/**
 * サイトマップに載せる「更新日」を、記事ファイルの updatedDate（なければ pubDate）から作る。
 * 新しい記事に Google が気づきやすくするため。日付が分からないページには付けない（うその日付は逆効果）。
 */
function loadArticleDates() {
	const dir = new URL('./src/content/blog/', import.meta.url);
	const dates = new Map();
	for (const file of fs.readdirSync(dir)) {
		if (!/\.mdx?$/.test(file)) continue;
		const front = fs.readFileSync(new URL(encodeURIComponent(file), dir), 'utf8').split(/^---\s*$/m)[1] ?? '';
		const pick = (key) => front.match(new RegExp(`^${key}:\\s*['"]?(\\d{4}-\\d{2}-\\d{2})`, 'm'))?.[1];
		const date = pick('updatedDate') ?? pick('pubDate');
		if (date) dates.set(`/blog/${file.replace(/\.mdx?$/, '')}/`, date);
	}
	return dates;
}
const articleDates = loadArticleDates();
const newestArticleDate = [...articleDates.values()].sort().at(-1);

/** @param {import('@astrojs/sitemap').SitemapItem} item */
function addLastmod(item) {
	const path = decodeURIComponent(new URL(item.url).pathname);
	// トップと新着一覧は、いちばん新しい記事の日付に合わせる
	const date = path === '/' || path === '/blog/latest/' ? newestArticleDate : articleDates.get(path);
	return date ? { ...item, lastmod: date } : item;
}

// https://astro.build/config
export default defineConfig({
	site: 'https://marumadonoie.com',
	integrations: [mdx(), sitemap({ serialize: addLastmod })],
	// 管理室のエディタで改行したところを、ブログでもそのまま改行して表示する
	// （Markdownの既定では1回の改行は無視されてしまうため）
	markdown: {
		remarkPlugins: [remarkBreaks],
		rehypePlugins: [rehypeWrapTables],
	},
	fonts: [
		{
			provider: fontProviders.local(),
			name: 'Atkinson',
			cssVariable: '--font-atkinson',
			fallbacks: ['sans-serif'],
			options: {
				variants: [
					{
						src: ['./src/assets/fonts/atkinson-regular.woff'],
						weight: 400,
						style: 'normal',
						display: 'swap',
					},
					{
						src: ['./src/assets/fonts/atkinson-bold.woff'],
						weight: 700,
						style: 'normal',
						display: 'swap',
					},
				],
			},
		},
	],
});
