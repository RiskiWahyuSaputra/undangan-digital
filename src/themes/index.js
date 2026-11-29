import klasikArt from './klasik/art.json';
import jawaArt from './jawa/art.json';

// Label bawaan. Tema boleh menimpa sebagian, data.labels menimpa paling akhir.
const baseLabels = {
  weddingOf: 'The Wedding of',
  guestTo: 'Kepada Yth. Bapak/Ibu/Saudara/i',
  openButton: 'Buka Undangan',
  verseTitle: 'With Love',
  countdownTitle: 'Menuju Hari Bahagia',
  eventsEyebrow: 'Save the date',
  eventsTitle: 'Rangkaian Acara',
  storyTitle: 'Love Story',
  galleryTitle: 'Galeri Foto',
  giftTitle: 'Wedding Gift',
  rsvpTitle: 'Ucapkan Sesuatu',
  closingSign: 'Kami yang berbahagia,',
};

// Kunci lapisan: back (latar), sideL/sideR (samping), center (gerbang/gunungan),
// front (hiasan bawah), extra (hiasan kecil), corner (hiasan sudut), frame, paper.
export const themes = {
  klasik: {
    title: 'Klasik Biru-Emas',
    description: 'Kastil dongeng bergaya lukisan cat air, gerbang emas yang terbuka, dan bunga peony biru-krem.',
    thumb: '/img/template/klasik.webp',
    fallback: {
      back: '/img/layers/castle.svg',
      sideL: '/img/layers/tree-left.svg',
      sideR: '/img/layers/tree-right.svg',
      center: '/img/layers/arch.svg',
      front: '/img/layers/flowers.svg',
      extra: '/img/layers/birds.svg',
      corner: '/img/layers/bouquet.svg',
    },
    ready: klasikArt,
    labels: {},
    music: '/audio/musik.mp3',
    intro: 'gerbang',
    emblem: 'back',
  },
  jawa: {
    title: 'Adat Jawa',
    description: 'Hitam dan emas prada: gunungan yang dikebyokkan, wayang Kamajaya-Kamaratih, cahaya blencong, dan gamelan.',
    thumb: '/img/template/jawa.webp',
    fallback: {
      back: '/img/layers/jawa/latar.svg',
      sideL: '/img/layers/jawa/wayang-kiri.svg',
      sideR: '/img/layers/jawa/wayang-kanan.svg',
      center: '/img/layers/jawa/gunungan.svg',
      front: '/img/layers/jawa/ornamen-bawah.svg',
      extra: '',
      corner: '/img/layers/jawa/sudut.svg',
      paper: '/img/layers/jawa/kawung.svg',
    },
    ready: jawaArt,
    labels: {
      weddingOf: 'Pawiwahan',
      guestTo: 'Katur dhumateng Bapak/Ibu/Saudara/i',
      verseTitle: 'Pambuka',
      eventsEyebrow: 'Mugi kersa rawuh',
      eventsTitle: 'Adicara',
      storyTitle: 'Lampahing Tresna',
      giftTitle: 'Tanda Katresnan',
      rsvpTitle: 'Pangestu & Donga',
      closingSign: 'Ingkang gadhah gati,',
    },
    music: '/audio/gamelan.mp3',
    intro: 'kayon',
    emblem: 'center',
  },
};

// Data tema aktif. Diisi setupTheme() sebelum halaman dirender.
export let theme = null;

export function setupTheme(data) {
  const fromUrl = new URLSearchParams(location.search).get('tema');
  const name = themes[fromUrl] ? fromUrl : themes[data.theme] ? data.theme : 'klasik';
  const t = themes[name];
  theme = {
    name,
    ready: t.ready,
    art: { frame: '', paper: '', ...t.fallback, ...t.ready },
    labels: { ...baseLabels, ...t.labels, ...data.labels },
    music: data.music || t.music,
    intro: t.intro,
    emblem: t.emblem,
  };
  return theme;
}

export const label = (key) => theme.labels[key];
