// Lengkapi data undangan dengan nilai bawaan agar bagian yang kosong tidak membuat error.
const PLACEHOLDER = { bride: '/img/foto/bride.svg', groom: '/img/foto/groom.svg' };

function person(p = {}, role) {
  return {
    name: p.name || '',
    nick: p.nick || p.name?.split(' ')[0] || '',
    parents: p.parents || '',
    instagram: p.instagram || '',
    photo: p.photo || PLACEHOLDER[role],
  };
}

export function dateLabelOf(iso) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n) => String(n).padStart(2, '0');
  return `${pad(d.getDate())} . ${pad(d.getMonth() + 1)} . ${d.getFullYear()}`;
}

export function normalize(raw = {}) {
  const bride = person(raw.couple?.bride, 'bride');
  const groom = person(raw.couple?.groom, 'groom');
  const validDate = raw.date && !Number.isNaN(new Date(raw.date).getTime());
  const dateEnd =
    raw.dateEnd && !Number.isNaN(new Date(raw.dateEnd).getTime())
      ? raw.dateEnd
      : validDate
        ? new Date(new Date(raw.date).getTime() + 4 * 3600e3).toISOString()
        : '';
  return {
    ...raw,
    labels: raw.labels || {},
    couple: {
      short: raw.couple?.short || [groom.nick, bride.nick].filter(Boolean).join(' & '),
      bride,
      groom,
    },
    date: validDate ? raw.date : '',
    dateEnd,
    dateLabel: raw.dateLabel || (validDate ? dateLabelOf(raw.date) : ''),
    verse: { text: raw.verse?.text || '', source: raw.verse?.source || '' },
    opening: raw.opening || '',
    events: (raw.events || []).filter((e) => e && e.name),
    story: (raw.story || []).filter((s) => s && (s.title || s.text)),
    gallery: (raw.gallery || []).filter(Boolean),
    coverPhoto: raw.coverPhoto || '',
    gift: raw.gift && (raw.gift.accounts?.length || raw.gift.address?.text) ? raw.gift : null,
    closing: raw.closing || '',
    music: raw.music || '',
  };
}
