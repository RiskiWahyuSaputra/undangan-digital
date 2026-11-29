// Semua isi undangan ada di file ini. Untuk klien baru cukup ganti data di sini.
export const data = {
  // Tema tampilan: 'klasik' (biru-emas) atau 'jawa' (adat Jawa hitam-emas).
  // Untuk pratinjau bisa juga lewat link: ?tema=jawa
  theme: 'klasik',

  // Opsional: ganti judul bagian, mis. labels: { storyTitle: 'Kisah Kami' }
  labels: {},
  couple: {
    short: 'Raka & Nadia',
    bride: {
      name: 'Nadia Ayu Lestari',
      nick: 'Nadia',
      parents: 'Putri pertama dari Bapak Hendra Wijaya & Ibu Sri Rahayu',
      instagram: 'https://instagram.com/',
      photo: '/img/foto/bride.svg',
    },
    groom: {
      name: 'Raka Pratama',
      nick: 'Raka',
      parents: 'Putra kedua dari Bapak Agus Santoso & Ibu Dewi Kartika',
      instagram: 'https://instagram.com/',
      photo: '/img/foto/groom.svg',
    },
  },

  // Tanggal utama untuk countdown & Save the Date (zona waktu WIB = +07:00)
  date: '2026-12-27T10:00:00+07:00',
  dateEnd: '2026-12-27T14:00:00+07:00',
  dateLabel: '27 . 12 . 2026',

  verse: {
    text: '“Dan di antara tanda-tanda (kebesaran)-Nya ialah Dia menciptakan pasangan-pasangan untukmu dari jenismu sendiri, agar kamu cenderung dan merasa tenteram kepadanya, dan Dia menjadikan di antaramu rasa kasih dan sayang. Sungguh, pada yang demikian itu benar-benar terdapat tanda-tanda (kebesaran Allah) bagi kaum yang berpikir.”',
    source: 'QS. Ar-Rum : 21',
  },

  opening:
    'Tanpa mengurangi rasa hormat, kami mengundang Bapak/Ibu/Saudara/i serta kerabat sekalian untuk menghadiri acara pernikahan kami:',

  events: [
    {
      name: 'Akad Nikah',
      day: 'Minggu, 27 Desember 2026',
      time: 'Pukul 08.00 – 10.00 WIB',
      place: 'Masjid Agung Al-Falah',
      address: 'Jl. Melati No. 12, Kota Yogyakarta',
      maps: 'https://maps.google.com/?q=Masjid+Agung+Yogyakarta',
    },
    {
      name: 'Resepsi',
      day: 'Minggu, 27 Desember 2026',
      time: 'Pukul 10.00 WIB – Selesai',
      place: 'Gedung Serbaguna Puri Asri',
      address: 'Jl. Kenanga No. 8, Kab. Sleman, Yogyakarta',
      maps: 'https://maps.google.com/?q=Sleman+Yogyakarta',
    },
  ],

  story: [
    {
      title: 'Awal Bertemu',
      text: 'Kami pertama kali bertemu di kampus pada tahun 2019. Dari teman satu organisasi, perlahan kami menjadi dekat dan saling mengenal satu sama lain.',
    },
    {
      title: 'Lamaran',
      text: 'Setelah lima tahun saling mengenal, kami memantapkan hati melangkah ke jenjang yang lebih serius. Pada Juni 2026 kami resmi bertunangan dengan restu kedua keluarga.',
    },
    {
      title: 'Pernikahan',
      text: 'Akhirnya kami memutuskan untuk berlayar bersama. Terima kasih kepada keluarga dan sahabat yang telah menjadi saksi perjalanan kami.',
    },
  ],

  gallery: [
    '/img/foto/galeri-1.svg',
    '/img/foto/galeri-2.svg',
    '/img/foto/galeri-3.svg',
    '/img/foto/galeri-4.svg',
    '/img/foto/galeri-5.svg',
    '/img/foto/galeri-6.svg',
  ],
  coverPhoto: '/img/foto/prewedding.svg',

  gift: {
    intro:
      'Doa restu Anda merupakan karunia yang sangat berarti bagi kami. Bagi yang ingin mengirimkan tanda kasih, dapat melalui:',
    accounts: [
      { bank: 'BCA', number: '1234567890', holder: 'Raka Pratama' },
      { bank: 'DANA', number: '081234567890', holder: 'Nadia Ayu Lestari' },
    ],
    address: {
      receiver: 'Raka Pratama',
      phone: '081234567890',
      text: 'Jl. Kenanga No. 8, Kab. Sleman, Yogyakarta',
    },
  },

  // URL Web App Google Apps Script (lihat apps-script/README.md).
  // Kosongkan untuk mode demo: ucapan disimpan di browser (localStorage).
  rsvpEndpoint: import.meta.env.VITE_RSVP_ENDPOINT || '',

  closing:
    'Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu. Atas kehadiran dan doa restunya, kami ucapkan terima kasih.',

  // Kosongkan untuk musik bawaan tema, atau isi path file sendiri di public/audio/.
  music: '',
};
