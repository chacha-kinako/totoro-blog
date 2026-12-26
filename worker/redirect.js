// 旧アドレス（workers.dev）と www に来た人を、正式なアドレスへ案内する（301＝引っ越し済みの合図）
const MAIN_HOST = 'marumadonoie.com';

export default {
	async fetch(request, env) {
		const url = new URL(request.url);
		if (url.hostname.endsWith('.workers.dev') || url.hostname === `www.${MAIN_HOST}`) {
			url.protocol = 'https:';
			url.hostname = MAIN_HOST;
			url.port = '';
			return Response.redirect(url.toString(), 301);
		}
		const response = await env.ASSETS.fetch(request);
		// 末尾の「/」が抜けた住所の案内を、一時的（307）から恒久（301）に変える
		if (response.status === 307) {
			const to = new URL(response.headers.get('Location') ?? '', url);
			if (to.origin === url.origin && to.pathname === `${url.pathname}/`) {
				return Response.redirect(to.toString(), 301);
			}
		}
		return response;
	},
};
