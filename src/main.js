import Lenis from 'lenis';
import './style.css';
import { CONFIG } from './config.js';
import { EditorialBirthdayScene } from './scene.js';
import { RomanticMusicBox } from './audio.js';

const musicBox = new RomanticMusicBox();
let candlesBlown = false;

// 1. Inisialisasi Smooth Scrolling (Lenis)
const lenis = new Lenis({
  duration: 1.25,
  easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
  smoothWheel: true,
  touchMultiplier: 1.4,
});

// 2. Inisialisasi Three.js Scene tersinkron dengan Smooth Scroll & Jangkar Kue
const canvas = document.getElementById('scene-canvas');
const cakeViewport = document.getElementById('cake-viewport');
const scene3D = new EditorialBirthdayScene(canvas, {
  cakeAnchorEl: cakeViewport,
  onCakeClick: () => handleBlowCandles(),
});

// Referensi DOM
const scrollProgressBar = document.getElementById('scroll-progress');
const siteHeader = document.getElementById('site-header');
const navLinks = Array.from(document.querySelectorAll('.site-nav a'));
const btnMusic = document.getElementById('btn-music');
const musicLabel = document.getElementById('music-label');
const btnStart = document.getElementById('btn-start');

const btnBlow = document.getElementById('btn-blow');
const btnRelight = document.getElementById('btn-relight');
const btnGoLetter = document.getElementById('btn-go-letter');
const kueDeskripsi = document.getElementById('kue-deskripsi');
const kueHint = document.getElementById('kue-hint');
const btnCelebrate = document.getElementById('btn-celebrate');

const lightbox = document.getElementById('lightbox');
const lightboxBackdrop = document.getElementById('lightbox-backdrop');
const lightboxClose = document.getElementById('lightbox-close');
const lightboxImg = document.getElementById('lightbox-img');
const lightboxDate = document.getElementById('lightbox-date');
const lightboxTitle = document.getElementById('lightbox-title');
const lightboxNote = document.getElementById('lightbox-note');

// 3. Mengisi konten teks, catatan, galeri foto, dan surat
function hydrateContent() {
  document.title = `Selamat Ulang Tahun, ${CONFIG.namaPacar}`;
  document.getElementById('nav-name').textContent = `Untuk ${CONFIG.namaPacar}`;

  document.getElementById('hero-eyebrow').textContent = CONFIG.heroEyebrow;
  document.getElementById('hero-judul').textContent = CONFIG.heroJudul;
  document.getElementById('hero-nama').textContent = `${CONFIG.namaPacar}.`;
  document.getElementById('hero-pengantar').textContent = CONFIG.heroPengantar;
  document.getElementById('hero-cta-text').textContent = CONFIG.heroCta;

  const usiaEl = document.getElementById('hero-usia');
  if (CONFIG.usia) {
    usiaEl.textContent = `Merayakan Usia ke-${CONFIG.usia} · ${CONFIG.tanggalSpesial}`;
    usiaEl.classList.remove('hidden');
  }

  document.getElementById('cerita-eyebrow').textContent = CONFIG.ceritaEyebrow;
  document.getElementById('cerita-judul').textContent = CONFIG.ceritaJudul;

  const notesGrid = document.getElementById('notes-grid');
  notesGrid.innerHTML = '';
  CONFIG.alasanCinta.forEach((item, idx) => {
    const card = document.createElement('article');
    card.className = 'note-card reveal';
    card.dataset.parallax = idx % 2 === 0 ? '0.035' : '-0.045';
    card.innerHTML = `
      <span class="note-num">${item.nomor}</span>
      <h3 class="note-title"></h3>
      <p class="note-body"></p>
    `;
    card.querySelector('.note-title').textContent = item.judul;
    card.querySelector('.note-body').textContent = item.isi;
    notesGrid.appendChild(card);
  });

  document.getElementById('galeri-eyebrow').textContent = CONFIG.galeriEyebrow;
  document.getElementById('galeri-judul').textContent = CONFIG.galeriJudul;
  document.getElementById('galeri-deskripsi').textContent = CONFIG.galeriDeskripsi;

  renderGallery();

  document.getElementById('kue-eyebrow').textContent = CONFIG.kueEyebrow;
  document.getElementById('kue-judul').textContent = CONFIG.kueJudul;
  kueDeskripsi.textContent = CONFIG.kueDeskripsi;

  document.getElementById('surat-eyebrow').textContent = CONFIG.suratEyebrow;
  document.getElementById('surat-judul').textContent = CONFIG.suratJudul;

  const suratWrap = document.getElementById('surat-paragraf');
  suratWrap.innerHTML = '';
  CONFIG.suratParagraf.forEach((text) => {
    const p = document.createElement('p');
    p.textContent = text;
    suratWrap.appendChild(p);
  });

  document.getElementById('surat-penutup').textContent = CONFIG.penutupSurat;
  document.getElementById('surat-tanda-tangan').textContent = CONFIG.namaPengirim;
  document.getElementById('footer-note').textContent =
    `Dibuat khusus untuk ${CONFIG.namaPacar} — dengan penuh cinta.`;
}

function renderGallery() {
  const galleryGrid = document.getElementById('gallery-grid');
  galleryGrid.innerHTML = '';

  CONFIG.galeriFoto.forEach((item, idx) => {
    const card = document.createElement('figure');
    card.className = 'photo-card reveal';
    // Paralaks halus berbeda antara kolom kiri & kanan
    card.dataset.parallax = idx % 2 === 0 ? '0.05' : '-0.06';

    const frame = document.createElement('div');
    frame.className = `photo-frame ratio-${item.rasio || 'portrait'}`;

    const img = document.createElement('img');
    img.className = 'photo-img';
    img.src = item.src;
    img.alt = item.judul;
    img.loading = 'lazy';
    img.addEventListener('click', () => openLightbox(item, item.src));
    frame.appendChild(img);

    const meta = document.createElement('figcaption');
    meta.className = 'photo-meta';
    meta.innerHTML = `
      <div class="photo-meta-top">
        <h3 class="photo-title"></h3>
        <span class="photo-date"></span>
      </div>
      <p class="photo-note"></p>
    `;
    meta.querySelector('.photo-title').textContent = item.judul;
    meta.querySelector('.photo-date').textContent = item.tanggal;
    meta.querySelector('.photo-note').textContent = item.catatan;

    card.appendChild(frame);
    card.appendChild(meta);
    galleryGrid.appendChild(card);
  });
}

// Lightbox Foto
function openLightbox(item, src) {
  lightboxImg.src = src;
  lightboxImg.alt = item.judul;
  lightboxDate.textContent = item.tanggal;
  lightboxTitle.textContent = item.judul;
  lightboxNote.textContent = item.catatan;
  lightbox.classList.add('open');
  lightbox.setAttribute('aria-hidden', 'false');
  lenis.stop();
}

function closeLightbox() {
  lightbox.classList.remove('open');
  lightbox.setAttribute('aria-hidden', 'true');
  lenis.start();
}

lightboxBackdrop.addEventListener('click', closeLightbox);
lightboxClose.addEventListener('click', closeLightbox);
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && lightbox.classList.contains('open')) {
    closeLightbox();
  }
});

// Interaksi Kue Ulang Tahun
function handleBlowCandles() {
  if (candlesBlown) return;
  const blown = scene3D.blowOutCandles();
  if (!blown) return;

  candlesBlown = true;
  musicBox.playWishCelebration();

  kueDeskripsi.textContent = CONFIG.kueSetelahTiup;
  kueHint.textContent = 'Harapanmu telah dilepaskan ke udara.';
  btnBlow.classList.add('hidden');
  btnRelight.classList.remove('hidden');
  btnGoLetter.classList.remove('hidden');
}

function handleRelightCandles() {
  candlesBlown = false;
  scene3D.relightCandles();
  musicBox.playSparkleChime();

  kueDeskripsi.textContent = CONFIG.kueDeskripsi;
  kueHint.textContent = 'Ketuk tombol atau sentuh langsung kue 3D di atas.';
  btnBlow.classList.remove('hidden');
  btnRelight.classList.add('hidden');
  btnGoLetter.classList.add('hidden');
}

btnBlow.addEventListener('click', handleBlowCandles);
btnRelight.addEventListener('click', handleRelightCandles);

btnCelebrate.addEventListener('click', () => {
  musicBox.playWishCelebration();
  scene3D.launchSoftCelebration();
});

// Kontrol Musik
function updateMusicUI(playing) {
  btnMusic.classList.toggle('playing', playing);
  btnMusic.setAttribute('aria-pressed', String(playing));
  musicLabel.textContent = playing ? 'Musik Aktif' : 'Musik';
}

btnMusic.addEventListener('click', () => {
  const playing = musicBox.toggle();
  updateMusicUI(playing);
});

btnStart.addEventListener('click', () => {
  if (!musicBox.isPlaying) {
    musicBox.start();
    updateMusicUI(true);
  }
  lenis.scrollTo('#cerita', { offset: -24, duration: 1.4 });
});

// Navigasi anchor mulus via Lenis
document.querySelectorAll('[data-scroll-to]').forEach((link) => {
  link.addEventListener('click', (e) => {
    e.preventDefault();
    const target = link.getAttribute('data-scroll-to');
    if (target) {
      lenis.scrollTo(target, { offset: -24, duration: 1.35 });
    }
  });
});

// 4. Reveal on Scroll & Active Nav Highlight
function setupObservers() {
  const reveals = document.querySelectorAll('.reveal');
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
  );
  reveals.forEach((el) => revealObserver.observe(el));

  const sections = ['pembuka', 'cerita', 'galeri', 'kue', 'surat']
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  const navObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const id = entry.target.id;
          navLinks.forEach((a) => {
            a.classList.toggle('active', a.getAttribute('data-scroll-to') === `#${id}`);
          });
        }
      });
    },
    { threshold: 0.38 }
  );
  sections.forEach((sec) => navObserver.observe(sec));
}

// 5. Loop Paralaks DOM + Sinkronisasi Smooth Scroll Lenis & Three.js
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let parallaxEls = [];

function updateParallax() {
  if (prefersReducedMotion || window.innerWidth <= 760) return;
  const vh = window.innerHeight;
  for (const el of parallaxEls) {
    const speed = parseFloat(el.dataset.parallax || '0');
    if (!speed) continue;
    const rect = el.getBoundingClientRect();
    const offsetFromCenter = rect.top + rect.height * 0.5 - vh * 0.5;
    const shift = Math.max(-44, Math.min(44, offsetFromCenter * speed));
    el.style.transform = `translate3d(0, ${shift.toFixed(2)}px, 0)`;
  }
}

lenis.on('scroll', ({ scroll, limit, velocity }) => {
  const progress = limit > 0 ? scroll / limit : 0;
  scrollProgressBar.style.transform = `scaleX(${progress})`;
  siteHeader.classList.toggle('scrolled', scroll > 32);
  scene3D.setScroll(progress, velocity);
  updateParallax();
});

function raf(time) {
  lenis.raf(time);
  requestAnimationFrame(raf);
}

// Jalankan inisialisasi
hydrateContent();
parallaxEls = Array.from(document.querySelectorAll('[data-parallax]'));
setupObservers();
updateParallax();
requestAnimationFrame(raf);
