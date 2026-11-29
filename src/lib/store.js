// Lapisan data: Supabase bila VITE_SUPABASE_URL dan VITE_SUPABASE_ANON_KEY diisi,
// selain itu mode demo (tersimpan di browser ini saja).
const URL_ = import.meta.env.VITE_SUPABASE_URL;
const KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;
export const mode = URL_ && KEY ? 'supabase' : 'demo';

const BUCKET = 'undangan';
let client;
async function sb() {
  if (!client) {
    const { createClient } = await import('@supabase/supabase-js');
    client = createClient(URL_, KEY);
  }
  return client;
}

function check({ data, error }) {
  if (error) throw new Error(error.message);
  return data;
}

const toWish = (r) => ({ id: r.id, name: r.name, attend: r.attend, message: r.message, time: r.created_at });

// ---------- Mode demo (localStorage) ----------
const LS_INV = 'undangan-demo-invitations';
const LS_WISH = 'undangan-demo-wishes';
const read = (k) => JSON.parse(localStorage.getItem(k) || '[]');
const write = (k, v) => localStorage.setItem(k, JSON.stringify(v));
const uid = () => crypto.randomUUID();
const now = () => new Date().toISOString();

const demo = {
  async session() {
    return { user: { email: 'demo@lokal' } };
  },
  async signIn() {},
  async signOut() {},
  async listInvitations() {
    return read(LS_INV).sort((a, b) => b.updated_at.localeCompare(a.updated_at));
  },
  async getInvitation(id) {
    return read(LS_INV).find((r) => r.id === id) || null;
  },
  async getBySlug(slug) {
    return read(LS_INV).find((r) => r.slug === slug) || null;
  },
  async saveInvitation(inv) {
    const all = read(LS_INV);
    if (all.some((r) => r.slug === inv.slug && r.id !== inv.id)) throw new Error('Link (slug) sudah dipakai undangan lain');
    const row = { ...inv, id: inv.id || uid(), created_at: inv.created_at || now(), updated_at: now() };
    write(LS_INV, [row, ...all.filter((r) => r.id !== row.id)]);
    return row;
  },
  async deleteInvitation(id) {
    write(LS_INV, read(LS_INV).filter((r) => r.id !== id));
    write(LS_WISH, read(LS_WISH).filter((w) => w.invitation_id !== id));
  },
  async listWishes(invitationId) {
    return read(LS_WISH).filter((w) => w.invitation_id === invitationId).sort((a, b) => b.created_at.localeCompare(a.created_at)).map(toWish);
  },
  async addWish(invitationId, w) {
    write(LS_WISH, [{ id: uid(), invitation_id: invitationId, ...w, created_at: now() }, ...read(LS_WISH)]);
  },
  async deleteWish(id) {
    write(LS_WISH, read(LS_WISH).filter((w) => w.id !== id));
  },
  // Demo: file disimpan sebagai data URL (cukup untuk mencoba, bukan untuk produksi)
  async upload(file) {
    return new Promise((resolve, reject) => {
      const r = new FileReader();
      r.onload = () => resolve(r.result);
      r.onerror = reject;
      r.readAsDataURL(file);
    });
  },
};

// ---------- Mode Supabase ----------
const supa = {
  async session() {
    const c = await sb();
    return check(await c.auth.getSession()).session;
  },
  async signIn(email, password) {
    const c = await sb();
    check(await c.auth.signInWithPassword({ email, password }));
  },
  async signOut() {
    const c = await sb();
    await c.auth.signOut();
  },
  async listInvitations() {
    const c = await sb();
    return check(await c.from('invitations').select('*').order('updated_at', { ascending: false }));
  },
  async getInvitation(id) {
    const c = await sb();
    return check(await c.from('invitations').select('*').eq('id', id).maybeSingle());
  },
  async getBySlug(slug) {
    const c = await sb();
    return check(await c.from('invitations').select('*').eq('slug', slug).maybeSingle());
  },
  async saveInvitation(inv) {
    const c = await sb();
    const row = { slug: inv.slug, theme: inv.theme, published: inv.published, data: inv.data };
    const q = inv.id ? c.from('invitations').update(row).eq('id', inv.id) : c.from('invitations').insert(row);
    const res = await q.select().single();
    if (res.error?.code === '23505') throw new Error('Link (slug) sudah dipakai undangan lain');
    return check(res);
  },
  async deleteInvitation(id) {
    const c = await sb();
    check(await c.from('invitations').delete().eq('id', id));
  },
  async listWishes(invitationId) {
    const c = await sb();
    const rows = check(await c.from('wishes').select('*').eq('invitation_id', invitationId).order('created_at', { ascending: false }).limit(1000));
    return rows.map(toWish);
  },
  async addWish(invitationId, w) {
    const c = await sb();
    check(await c.from('wishes').insert({ invitation_id: invitationId, name: w.name, attend: w.attend, message: w.message }));
  },
  async deleteWish(id) {
    const c = await sb();
    check(await c.from('wishes').delete().eq('id', id));
  },
  async upload(file, folder = 'foto') {
    const c = await sb();
    const ext = (file.type.split('/')[1] || 'bin').replace('jpeg', 'jpg').replace('mpeg', 'mp3');
    const path = `${folder}/${uid()}.${ext}`;
    check(await c.storage.from(BUCKET).upload(path, file, { contentType: file.type, cacheControl: '31536000' }));
    return c.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
  },
};

export const store = mode === 'supabase' ? supa : demo;
