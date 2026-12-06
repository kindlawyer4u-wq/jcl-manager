import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";
import { allColumnSlugs } from "@/lib/columns";

/**
 * ⚠️ 전에는 한 장짜리 기준이라 홈 한 줄뿐이었다. 칼럼이 생기면 글마다 주소가 늘어나므로
 *    **자동으로 붙어야** 한다 - 손으로 적으면 발행할 때마다 빠뜨린다.
 */
/**
 * ★ 요청마다 DB 에서 새로 만든다(2026-12-06).
 *   전에는 1시간 ISR + 어드민 발행 웹훅(/api/revalidate)에 기댔는데, 운영에서 사이트맵이 11/23 에 굳어
 *   이후 발행한 칼럼 30건이 빠져 있었다(웹훅은 404 — 이 사이트 Vercel 에 REVALIDATE_SECRET 이 어드민과 다르다).
 *   사이트맵은 검색엔진만 가끔 읽으므로 매번 조회해도 부담이 없다.
 */
export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
	const base = siteConfig.url.replace(/\/$/, "");
	// 사이트맵은 전량이 필요하다 — listColumns(한 페이지 9건)가 아니라 전부를 받는다
	const rows = await allColumnSlugs();

	return [
		{ url: base, lastModified: new Date(), changeFrequency: "monthly", priority: 1 },
		{ url: `${base}/columns`, changeFrequency: "weekly", priority: 0.8 },
		...rows.map((c) => ({
			url: `${base}/columns/${c.slug}`,
			// 구글은 lastmod 가 일관되게 정확할 때만 신뢰해 쓴다. 발행일을 그대로 준다
			lastModified: c.publishedAt ? new Date(c.publishedAt) : undefined,
			changeFrequency: "monthly" as const,
			priority: 0.7,
		})),
	];
}
