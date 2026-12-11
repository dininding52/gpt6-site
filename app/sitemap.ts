import type { MetadataRoute } from 'next';
export const dynamic = 'force-static';
import { models } from '@/lib/models';
export default function sitemap():MetadataRoute.Sitemap{const base=process.env.NEXT_PUBLIC_SITE_URL??'http://localhost:3000';return [{url:base},{url:`${base}/about`},...models.map(m=>({url:`${base}/models/${m.slug}`}))];}
