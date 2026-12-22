import { put, list } from '@vercel/blob';
import { timingSafeEqual } from 'node:crypto';

export const MANIFEST = 'data/videos.json';
export const GROUPS = ['Promos and event films', 'Reels', 'Social posts', 'Logo animations'];

export function isAdmin(password) {
  const want = process.env.ADMIN_PASSWORD || '';
  const got = String(password || '');
  if (!want || got.length !== want.length) return false;
  return timingSafeEqual(Buffer.from(got), Buffer.from(want));
}

export async function readVideos() {
  const { blobs } = await list({ prefix: MANIFEST, limit: 1 });
  const b = blobs.find(x => x.pathname === MANIFEST);
  if (!b) return [];
  const r = await fetch(`${b.url}?v=${new Date(b.uploadedAt).getTime()}`, { cache: 'no-store' });
  if (!r.ok) return [];
  const data = await r.json();
  return Array.isArray(data) ? data : [];
}

export async function writeVideos(videos) {
  await put(MANIFEST, JSON.stringify(videos), {
    access: 'public', addRandomSuffix: false, allowOverwrite: true,
    contentType: 'application/json', cacheControlMaxAge: 60,
  });
}

export const json = (data, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
