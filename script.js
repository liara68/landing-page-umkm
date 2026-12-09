/* ==========================================================
   SCRIPT.JS - Interaksi Landing Page Kue Senja
   ========================================================== */

/* ---------- 0. PENGATURAN BISNIS (edit bagian ini saja) ---------- */
const CONFIG = {
  // Nomor WhatsApp format internasional TANPA tanda + , spasi, atau strip.
  // Contoh: 0812-3456-7890  ->  6281234567890
  phone: '62895616790080',
  businessName: 'Kue Senja',
  defaultMessage: 'Halo Kue Senja, saya ingin bertanya tentang produk Anda.'
};

// Tandai bahwa JavaScript aktif (dipakai CSS agar animasi scroll hanya jalan jika JS jalan)
document.documentElement.classList.add('js');


/* ---------- 1. LINK WHATSAPP ----------
   Semua elemen dengan atribut data-wa otomatis diarahkan ke WhatsApp.
   Jika elemen punya data-product, pesan otomatis menyebut nama produk. */
function buildWhatsAppLink(product) {
  const message = product
    ? `Halo ${CONFIG.businessName}, saya ingin memesan ${product}.`
    : CONFIG.defaultMessage;
  return `https://wa.me/${CONFIG.phone}?text=${encodeURIComponent(message)}`;
}

document.querySelectorAll('[data-wa]').forEach(el => {
  el.href = buildWhatsAppLink(el.dataset.product);
});

// Tampilkan nomor yang bisa diklik di bagian kontak (format dibuat dari CONFIG.phone)
document.querySelectorAll('[data-wa-text]').forEach(el => {
  el.href = buildWhatsAppLink();
  const n = CONFIG.phone.replace(/^62/, '0');            // 0895616790080 -> 0895616790080
  el.textContent = n.replace(/(\d{4})(\d{4})(\d+)/, '$1-$2-$3'); // 0895616790080
});


/* ---------- 2. HAMBURGER MENU ---------- */
const hamburger = document.getElementById('hamburger');
const navMenu = document.getElementById('navMenu');

function setMenu(open) {
  navMenu.classList.toggle('open', open);
  hamburger.classList.toggle('open', open);
  hamburger.setAttribute('aria-expanded', String(open));
  hamburger.setAttribute('aria-label', open ? 'Tutup menu' : 'Buka menu');
}

hamburger.addEventListener('click', () => setMenu(!navMenu.classList.contains('open')));

// Tutup menu dengan tombol Escape
document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

// Reset menu jika layar dibesarkan ke ukuran desktop
window.addEventListener('resize', () => { if (window.innerWidth > 860) setMenu(false); });


/* ---------- 3. SMOOTH SCROLLING ----------
   Link internal (#home, #produk, dst.) digulir dengan halus.
   Jarak dari navbar diatur lewat scroll-margin-top di CSS. */
document.querySelectorAll('a[href^="#"]').forEach(link => {
  link.addEventListener('click', e => {
    const id = link.getAttribute('href');
    if (id === '#' || link.hasAttribute('data-wa')) return;   // tombol WhatsApp tidak digulir

    const target = document.querySelector(id);
    if (!target) return;

    e.preventDefault();
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    history.pushState(null, '', id);
    setMenu(false);                                           // tutup menu mobile setelah klik
  });
});


/* ---------- 4. NAVBAR SAAT SCROLL ---------- */
const navbar = document.getElementById('navbar');
const sections = document.querySelectorAll('main section[id]');
const navLinks = document.querySelectorAll('.nav-link');

function onScroll() {
  // Beri bayangan pada navbar setelah digulir
  navbar.classList.toggle('scrolled', window.scrollY > 20);

  // Tandai menu yang sesuai dengan section yang sedang dilihat
  const pos = window.scrollY + 140;
  let current = 'home';
  sections.forEach(sec => { if (pos >= sec.offsetTop) current = sec.id; });
  navLinks.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + current));
}
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();


/* ---------- 5. ANIMASI ELEMEN SAAT SCROLL ----------
   IntersectionObserver menambahkan class "visible" ketika elemen .reveal terlihat di layar. */
const revealItems = document.querySelectorAll('.reveal');

if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        obs.unobserve(entry.target);          // animasi hanya sekali
      }
    });
  }, { threshold: 0.15 });

  revealItems.forEach(el => observer.observe(el));
} else {
  // Browser lama: langsung tampilkan semua
  revealItems.forEach(el => el.classList.add('visible'));
}


/* ---------- 6. FALLBACK GAMBAR ----------
   Jika sebuah gambar gagal dimuat (mis. internet mati), tampilkan blok warna beige agar layout tetap rapi. */
document.querySelectorAll('img').forEach(img => {
  img.addEventListener('error', () => {
    img.style.visibility = 'hidden';
    if (img.parentElement) img.parentElement.style.background = 'var(--beige)';
  });
});


/* ---------- 7. TAHUN COPYRIGHT OTOMATIS ---------- */
document.getElementById('year').textContent = new Date().getFullYear();
