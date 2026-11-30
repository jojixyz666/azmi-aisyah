/**
 * Konfigurasi Ucapan Ulang Tahun
 * Ubah nama, tanggal, foto kenangan, dan isi surat di file ini.
 *
 * Tips personalisasi cepat lewat URL:
 *   ?to=Alya&from=Raka&age=22
 *
 * Cara mengisi foto untuk deploy static:
 *   1. Simpan foto di folder `public/photos/` (misal: foto-1.jpg, foto-2.jpg, dst.)
 *   2. Isi properti `src` di bawah dengan './photos/foto-1.jpg'
 *   3. Kamu juga bisa langsung mengunggah/mengganti foto dari halaman web untuk preview cepat.
 */

const params = new URLSearchParams(window.location.search);

export const CONFIG = {
  namaPacar: params.get('to') || 'Aisyah',
  namaPengirim: params.get('from') || 'Azmi',
  usia: params.get('age') || '',
  tanggalSpesial: 'Hari Istimewamu',

  heroEyebrow: 'Untuk Kamu, Di Hari Lahirmu',
  heroJudul: 'Selamat Ulang Tahun,',
  heroPengantar:
    'Sebuah ruang kecil yang tenang untuk merayakan hadirmu, menyimpan tawa kita, dan mengirimkan doa-doa paling tulus untuk tahun barumu.',
  heroCta: 'Mulai Membaca',

  ceritaEyebrow: 'Empat Hal Sederhana',
  ceritaJudul: 'Yang diam-diam selalu membuatku bersyukur memilikimu.',
  alasanCinta: [
    {
      nomor: '01',
      judul: 'Ketenangan yang kamu bawa',
      isi: 'Di hari yang paling riuh sekalipun, berbicara sebentar denganmu selalu cukup untuk mengembalikan rasa tenang di kepalaku.',
    },
    {
      nomor: '02',
      judul: 'Perhatian pada hal-hal kecil',
      isi: 'Aku selalu kagum pada caramu mengingat detail sederhana, mendengarkan dengan sungguh-sungguh, dan hadir tanpa banyak kata.',
    },
    {
      nomor: '03',
      judul: 'Tawa di momen biasa',
      isi: 'Hal-hal paling sederhana—jalan sore tanpa tujuan, kopi hangat, atau diam berdampingan—selalu terasa istimewa saat bersamamu.',
    },
    {
      nomor: '04',
      judul: 'Tumbuh bersama',
      isi: 'Semoga di usiamu yang baru ini, setiap langkahmu dilapangkan, dan aku masih diberi kesempatan menemani banyak ulang tahunmu berikutnya.',
    },
  ],

  galeriEyebrow: 'Arsip Kenangan',
  galeriJudul: 'Potongan waktu yang ingin selalu kuingat.',
  galeriDeskripsi:
    'Klik bingkai foto untuk melihat lebih dekat, atau unggah langsung foto kenangan kita di setiap slot.',

  /**
   * Slot Foto Kenangan (Custom Images)
   * Foto diambil dari folder `public/photos/`
   */
  galeriFoto: [
    {
      id: 'foto-1',
      src: './photos/IMG_0139.PNG',
      judul: 'Hari yang Penuh Bangga',
      tanggal: 'Hari Wisuda',
      catatan:
        'Melihatmu berdiri anggun membawa buket bunga di hari kelulusanmu adalah salah satu momen yang paling membuatku bangga padamu.',
      rasio: 'portrait', // 4:5 portrait
    },
    {
      id: 'foto-2',
      src: './photos/IMG_1675.JPG.jpeg',
      judul: 'Meja Penuh Cerita',
      tanggal: 'Makan Malam Berdua',
      catatan:
        'Hidangan selezat apa pun selalu terasa jauh lebih nikmat saat dinikmati sambil melihat senyum hangatmu di seberang meja.',
      rasio: 'tall', // 3:4 portrait
    },
    {
      id: 'foto-3',
      src: './photos/IMG_7863.JPG.jpeg',
      judul: 'Senyum yang Selalu Kurindukan',
      tanggal: 'Potret Favorit',
      catatan:
        'Satu tatapan hangat dan senyum tulus dari dekat yang selalu cukup untuk membuat hariku terasa tenang.',
      rasio: 'tall', // 3:4 portrait
    },
    {
      id: 'foto-4',
      src: './photos/IMG_9181.JPG.jpeg',
      judul: 'Si Hebat di Sela Kesibukan',
      tanggal: 'Profesi Bidan',
      catatan:
        'Di tengah padatnya pendidikan profesi bidanmu, gaya manis dan semangatmu selalu jadi alasan aku makin kagum dan sayang padamu.',
      rasio: 'portrait', // 4:5 portrait
    },
  ],

  kueEyebrow: 'Make a Wish',
  kueJudul: 'Pejamkan mata, lalu tiup lilinnya.',
  kueDeskripsi:
    'Simpan satu harapan terbaikmu hari ini. Sentuh tombol di bawah atau ketuk langsung kuenya.',
  kueSetelahTiup:
    'Harapanmu telah dilepaskan. Semoga satu per satu hal baik segera menemukan jalannya kepadamu.',

  suratEyebrow: 'Surat Kecil',
  suratJudul: 'Untuk kamu yang selalu kusemogakan.',
  suratParagraf: [
    'Selamat bertambah usia, sayang. Hari ini bukan hanya tentang angka yang bertambah, melainkan tentang merayakan betapa berharganya kehadiranmu di hidupku.',
    'Terima kasih sudah bertahan sejauh ini, terus belajar, dan tetap menjaga hatimu tetap lembut meski dunia tidak selalu ramah. Aku bangga pada setiap proses yang kamu lalui.',
    'Di babak usiamu yang baru, aku mendoakan kesehatan yang utuh, langkah yang dimudahkan, rezeki yang lapang, dan ketenangan yang selalu menetap di hatimu. Kapan pun hari terasa berat, ingatlah kamu selalu punya tempat untuk pulang.',
    'Tetaplah tumbuh dengan caramu sendiri. Aku bersyukur bisa mencintaimu hari ini, esok, dan di hari-hari panjang yang menanti kita.',
  ],
  penutupSurat: 'Dengan sepenuh hati,',
};
