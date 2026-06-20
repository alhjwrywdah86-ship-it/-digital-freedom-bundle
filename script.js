// ============ LANGUAGE ============
const html = document.documentElement;
let lang = 'ar';

function setLang(l) {
  lang = l;
  html.lang = l;
  html.dir = l === 'ar' ? 'rtl' : 'ltr';
  document.getElementById('lang-label').textContent = l === 'ar' ? 'EN' : 'AR';
  document.querySelectorAll('[data-ar]').forEach(el => {
    const val = el.getAttribute('data-' + l);
    if (!val) return;
    if (el.tagName === 'IMG') { el.src = val; return; }
    if (el.children.length === 0) el.textContent = val;
    else el.innerHTML = val;
  });
  const hi = document.getElementById('hero-img');
  if (hi) hi.src = hi.getAttribute('data-' + l);
  buildCarousel(l);
}

document.getElementById('lang-toggle').addEventListener('click', () => setLang(lang === 'ar' ? 'en' : 'ar'));

// ============ HAMBURGER ============
const ham = document.getElementById('hamburger');
const nav = document.getElementById('main-nav');
ham.addEventListener('click', () => {
  nav.classList.toggle('open');
  ham.textContent = nav.classList.contains('open') ? '✕' : '☰';
});
nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
  nav.classList.remove('open');
  ham.textContent = '☰';
}));

// ============ CAROUSEL ============
const slides = {
  ar: [
    { src: 'assets/products/file_00000000bc007246bd712c7767e93d5b.png', label: 'الكتاب الإلكتروني' },
    { src: 'assets/products/file_000000000a80724693ef638762bf35b2.png', label: 'تحدي 30 يوماً' },
    { src: 'assets/products/file_0000000042547243827210c2f219a518.png', label: 'المخطط اليومي' },
    { src: 'assets/products/file_00000000820c71f4b809d9a9ed1ddf66.png', label: 'حزمة الاقتباسات' },
    { src: 'assets/products/file_00000000b5b87246beb8c2338d828d26.png', label: 'نظام التركيز' },
  ],
  en: [
    { src: 'assets/products/96a7d611-d561-4386-aa52-d1f67c7008ed.png',  label: 'E-Book' },
    { src: 'assets/products/file_00000000a15c7246b43753e7016fd1b9.png', label: '30-Day Challenge' },
    { src: 'assets/products/d6fd4eae-e7c4-4c3a-a200-b74942a7bc1a.png',  label: 'Daily Planner' },
    { src: 'assets/products/file_0000000042b47246825da33dca411305.png', label: 'Quotes Bundle' },
    { src: 'assets/products/169aad21-f8da-4fe0-bbc2-dde57cfe882f.png',  label: 'Focus Reset System' },
  ]
};

let cur = 0, timer;
const mainImg  = document.getElementById('car-img');
const dotsEl   = document.getElementById('car-dots');
const thumbsEl = document.getElementById('car-thumbs');
const prevBtn  = document.getElementById('prev-btn');
const nextBtn  = document.getElementById('next-btn');

function buildCarousel(l) {
  if (!mainImg) return;
  const imgs = slides[l] || slides.ar;
  cur = 0;
  dotsEl.innerHTML = imgs.map((_, i) =>
    `<div class="car-dot${i === 0 ? ' active' : ''}" data-i="${i}"></div>`
  ).join('');
  thumbsEl.innerHTML = imgs.map((img, i) =>
    `<img src="${img.src}" alt="${img.label}" class="car-thumb${i === 0 ? ' active' : ''}" data-i="${i}" title="${img.label}">`
  ).join('');
  dotsEl.querySelectorAll('.car-dot').forEach(d =>
    d.addEventListener('click', () => goTo(+d.dataset.i))
  );
  thumbsEl.querySelectorAll('.car-thumb').forEach(t =>
    t.addEventListener('click', () => goTo(+t.dataset.i))
  );
  goTo(0);
  startAuto();
}

function goTo(i) {
  const imgs = slides[lang] || slides.ar;
  cur = (i + imgs.length) % imgs.length;
  if (mainImg) {
    mainImg.style.opacity = '0';
    setTimeout(() => {
      mainImg.src = imgs[cur].src;
      mainImg.alt = imgs[cur].label;
      mainImg.style.opacity = '1';
    }, 150);
  }
  document.querySelectorAll('.car-dot').forEach((d, j) =>
    d.classList.toggle('active', j === cur)
  );
  document.querySelectorAll('.car-thumb').forEach((t, j) =>
    t.classList.toggle('active', j === cur)
  );
}

function startAuto() {
  clearInterval(timer);
  timer = setInterval(() => goTo(cur + 1), 3500);
}

prevBtn?.addEventListener('click', () => { goTo(cur - 1); startAuto(); });
nextBtn?.addEventListener('click', () => { goTo(cur + 1); startAuto(); });

if (mainImg) {
  let tx = 0;
  mainImg.addEventListener('touchstart', e => { tx = e.touches[0].clientX; }, { passive: true });
  mainImg.addEventListener('touchend', e => {
    const d = tx - e.changedTouches[0].clientX;
    if (Math.abs(d) > 40) { goTo(cur + (d > 0 ? 1 : -1)); startAuto(); }
  });
}

// ============ FAQ ============
document.querySelectorAll('.faq-item').forEach(item => {
  item.querySelector('.faq-q').addEventListener('click', () => {
    const isOpen = item.classList.contains('open');
    document.querySelectorAll('.faq-item').forEach(i => i.classList.remove('open'));
    if (!isOpen) item.classList.add('open');
  });
});

// ============ SMOOTH SCROLL ============
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    e.preventDefault();
    document.querySelector(a.getAttribute('href'))?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
});

// ============ REVEAL ============
const ro = new IntersectionObserver(entries => {
  entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); });
}, { threshold: 0.1 });
document.querySelectorAll('.reveal').forEach(el => ro.observe(el));

// ============ NAVBAR SHADOW ============
window.addEventListener('scroll', () => {
  document.getElementById('navbar').style.boxShadow =
    scrollY > 20 ? '0 4px 28px rgba(0,0,0,.4)' : 'none';
});

// ============ INIT ============
buildCarousel('ar');
(function () {
  const stars = document.querySelectorAll('#star-rating .star');
  let selectedRating = 0;

  stars.forEach(function (star) {
    star.addEventListener('click', function () {
      selectedRating = parseInt(star.getAttribute('data-value'));
      stars.forEach(function (s) {
        const val = parseInt(s.getAttribute('data-value'));
        s.classList.toggle('selected', val <= selectedRating);
      });
    });
  });

  const sendBtn = document.getElementById('send-review-btn');
  if (sendBtn) {
    sendBtn.addEventListener('click', function () {
      const reviewText = document.getElementById('review-text').value.trim();
      const isArabic = document.documentElement.getAttribute('data-lang') !== 'en';

      if (selectedRating === 0) {
        alert(isArabic ? 'يرجى اختيار التقييم بالنجوم أولاً ⭐' : 'Please select a star rating first ⭐');
        return;
      }

      const starsEmoji = '⭐'.repeat(selectedRating);
      let message;
      if (isArabic) {
        message = 'مرحباً، أرغب بمشاركة تقييمي لحزمة التحرر من إدمان الهاتف:\n\nالتقييم: ' + starsEmoji + ' (' + selectedRating + '/5)\nرأيي: ' + (reviewText || 'بدون تعليق إضافي');
      } else {
        message = 'Hi, I would like to share my review of the Freedom From Phone Addiction Bundle:\n\nRating: ' + starsEmoji + ' (' + selectedRating + '/5)\nFeedback: ' + (reviewText || 'No additional comment');
      }

      const encoded = encodeURIComponent(message);
      window.open('https://wa.me/967739981457?text=' + encoded, '_blank');
    });
  }
})();
