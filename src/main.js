import Lenis from 'lenis';
import './style.css';
import { CONFIG } from './config.js';
import { EditorialBirthdayScene } from './scene.js';
import { RomanticMusicBox } from './audio.js';

const STORAGE_KEY = 'ultah_uploaded_photos_v1';

const musicBox = new RomanticMusicBox();
let candlesBlown = false;
let uploadedPhotos = loadStoredPhotos();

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

// Penyimpanan lokal untuk foto yang diunggah langsung dari browser
function loadStoredPhotos() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
  } catch {
    return {};
  }
}

function saveStoredPhotos() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(uploadedPhotos));
  } catch {
    // Jika kuota localStorage penuh, foto tetap tampil selama sesi berlangsung
  }
}

/**
 * Kompres foto secara lembut agar ringan, cepat dimuat, dan aman disimpan di localStorage
 */
function compressImageFile(file, maxEdge = 1280) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = reject;
    reader.onload = () => {
      const img = new Image();
      img.onerror = reject;
      img.onload = () => {
        const ratio = Math.min(1, maxEdge / Math.max(img.width, img.height));
        const w = Math.round(img.width * ratio);
        const h = Math.round(img.height * ratio);
        const c = document.createElement('canvas');
        c.width = w;
        c.height = h;
        const ctx = c.getContext('2d');
        ctx.drawImage(img, 0, 0, w, h);
        resolve(c.toDataURL('image/jpeg', 0.84));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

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

function getPhotoSource(item) {
  return uploadedPhotos[item.id] || item.src || '';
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

    const fileInput = document.createElement('input');
    fileInput.type = 'file';
    fileInput.accept = 'image/*';
    fileInput.className = 'photo-file-input';
    fileInput.setAttribute('aria-label', `Unggah foto untuk ${item.judul}`);

    const handleFileSelect = async (file) => {
      if (!file || !file.type.startsWith('image/')) return;
      try {
        const dataUrl = await compressImageFile(file);
        uploadedPhotos[item.id] = dataUrl;
        saveStoredPhotos();
        updateFrameContent();
      } catch {
        // Abaikan jika file tidak valid
      }
    };

    fileInput.addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      handleFileSelect(file);
      fileInput.value = '';
    });

    // Dukungan drag & drop foto langsung ke bingkai
    card.addEventListener('dragover', (e) => {
      e.preventDefault();
      card.classList.add('drag-over');
    });
    card.addEventListener('dragleave', () => card.classList.remove('drag-over'));
    card.addEventListener('drop', (e) => {
      e.preventDefault();
      card.classList.remove('drag-over');
      const file = e.dataTransfer?.files?.[0];
      handleFileSelect(file);
    });

    const renderPlaceholder = () => {
      frame.innerHTML = '';
      const empty = document.createElement('div');
      empty.className = 'photo-placeholder';
      empty.innerHTML = `
        <div class="placeholder-icon" aria-hidden="true">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
            <rect x="3" y="5" width="18" height="14" rx="2.5" stroke="currentColor" stroke-width="1.4" />
            <circle cx="9" cy="10.5" r="1.6" stroke="currentColor" stroke-width="1.4" />
            <path d="M5.5 17L10.5 12.5L13.5 15.2L16 13L19 16.5" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </div>
        <span class="placeholder-label">Slot Foto ${idx + 1}</span>
        <span class="placeholder-sub">Simpan di public/photos/${item.id}.jpg atau pilih langsung dari perangkatmu</span>
        <button type="button" class="placeholder-btn">Pilih Foto</button>
      `;
      empty.addEventListener('click', () => fileInput.click());
      frame.appendChild(empty);
    };

    const updateFrameContent = () => {
      const src = getPhotoSource(item);
      frame.innerHTML = '';

      if (src) {
        const img = document.createElement('img');
        img.className = 'photo-img';
        img.src = src;
        img.alt = item.judul;
        img.loading = 'lazy';
        img.addEventListener('click', () => openLightbox(item, src));
        img.addEventListener('error', () => {
          // Jika file static belum ditaruh di public/photos/, tampilkan placeholder rapi
          renderPlaceholder();
        });
        frame.appendChild(img);

        const tools = document.createElement('div');
        tools.className = 'photo-tools';

        const btnChange = document.createElement('button');
        btnChange.type = 'button';
        btnChange.className = 'photo-tool-btn';
        btnChange.textContent = 'Ganti Foto';
        btnChange.addEventListener('click', (e) => {
          e.stopPropagation();
          fileInput.click();
        });
        tools.appendChild(btnChange);

        if (uploadedPhotos[item.id]) {
          const btnReset = document.createElement('button');
          btnReset.type = 'button';
          btnReset.className = 'photo-tool-btn';
          btnReset.textContent = 'Hapus';
          btnReset.addEventListener('click', (e) => {
            e.stopPropagation();
            delete uploadedPhotos[item.id];
            saveStoredPhotos();
            updateFrameContent();
          });
          tools.appendChild(btnReset);
        }

        frame.appendChild(tools);
      } else {
        renderPlaceholder();
      }
    };

    updateFrameContent();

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
    card.appendChild(fileInput);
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
