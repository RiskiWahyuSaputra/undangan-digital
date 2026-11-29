import { data as fileData } from '../data.js';
import { store } from './store.js';
import { normalize } from './normalize.js';

// Segmen pertama path = slug undangan, mis. /raka-nadia?to=Budi.
// Tanpa slug: pakai src/data.js (undangan tunggal / demo).
const RESERVED = new Set(['admin', 'assets', 'img', 'audio', 'index.html']);

export function currentSlug() {
  const seg = location.pathname.split('/').filter(Boolean)[0];
  return seg && !RESERVED.has(seg) ? decodeURIComponent(seg) : '';
}

export async function loadInvitation() {
  const slug = currentSlug();
  if (!slug) return normalize(fileData);
  // Undangan belum terbit hanya bisa dibuka admin yang login (dijaga RLS di Supabase).
  const row = await store.getBySlug(slug);
  if (!row) return null;
  return { ...normalize(row.data), theme: row.theme, _id: row.id, _published: row.published };
}
