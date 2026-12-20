// Shared script for bekrow.ca and bekrow.ca/residential/

// Web3Forms access key. Leave empty to fall back to opening the visitor's email app.
const FORM_KEY = "609d2eac-eb89-4d78-970a-8047b0c5743f";
const EMAIL = "bayram@bekrow.ca";

document.getElementById('yr').textContent = new Date().getFullYear();

// Menu
const menu = document.getElementById('menu'), scrim = document.querySelector('.scrim'), burger = document.querySelector('.burger');
function setMenu(open){
  menu.classList.toggle('open', open); scrim.classList.toggle('open', open);
  menu.setAttribute('aria-hidden', String(!open)); burger.setAttribute('aria-expanded', String(open));
  if (open) menu.querySelector('a').focus();
}
burger.addEventListener('click', () => setMenu(true));
document.querySelectorAll('[data-close]').forEach(el => el.addEventListener('click', () => setMenu(false)));
document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

// Quote form. The form's data-subject attribute sets the email subject.
// Pages without a form (e.g. Insights) skip this.
const form = document.getElementById('quote-form'), status = form && form.querySelector('.form-status');
const subject = (form && form.dataset.subject) || 'New quote request from bekrow.ca';
if (form) form.addEventListener('submit', async e => {
  e.preventDefault();
  if (!form.reportValidity()) return;
  const data = Object.fromEntries(new FormData(form));
  if (data.botcheck) return;
  delete data.botcheck;
  if (!FORM_KEY) {
    const labels = {request:'Request', name:'Name', company:'Company', email:'Email', phone:'Phone', project_type:'Project type', location:'Location', target_date:'Target opening or completion date'};
    const body = Object.keys(labels).filter(k => k in data).map(k => `${labels[k]}: ${data[k]}`).join('\n') + '\n\n' + data.message;
    location.href = `mailto:${EMAIL}?subject=` + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
    status.textContent = `Your email app should open with the details filled in. If it does not, email ${EMAIL} directly.`;
    return;
  }
  status.textContent = 'Sending…';
  try {
    const res = await fetch('https://api.web3forms.com/submit', {
      method: 'POST', headers: {'Content-Type': 'application/json', Accept: 'application/json'},
      body: JSON.stringify({...data, access_key: FORM_KEY, subject, from_name: 'bekrow.ca'})
    });
    const json = await res.json();
    if (json.success) { form.reset(); status.textContent = "Thanks. We'll be in touch within one business day."; }
    else throw new Error(json.message);
  } catch (err) {
    status.textContent = `Something went wrong. Please email ${EMAIL} or call 587-969-5701.`;
  }
});

// ---- Motion: scroll progress bar, header shadow, reveal-on-scroll, image wipes, hero parallax ----
(function(){
  const root = document.documentElement;
  const header = document.querySelector('header.site');
  const bar = document.createElement('div');
  bar.className = 'prog';
  bar.setAttribute('aria-hidden', 'true');
  header.appendChild(bar);
  const heroImg = document.querySelector('.hero-img');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let ticking = false;
  function onScroll(){
    const y = root.scrollTop || document.body.scrollTop, max = root.scrollHeight - root.clientHeight;
    bar.style.transform = 'scaleX(' + (max > 0 ? y / max : 0) + ')';
    header.classList.toggle('scrolled', y > 8);
    if (heroImg && !reduce && innerWidth > 900 && y < innerHeight) heroImg.style.transform = 'translateY(' + (y * 0.08) + 'px)';
    ticking = false;
  }
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, {passive: true});
  onScroll();

  if (reduce || !('IntersectionObserver' in window)) { root.classList.remove('js'); return; }

  const $$ = (sel, ctx) => [...(ctx || document).querySelectorAll(sel)];
  // Fade and slide up, staggered within each group.
  function up(els, step, base, extra){
    els.forEach((el, i) => {
      el.classList.add('rv');
      if (extra) el.classList.add(extra);
      el.style.setProperty('--d', ((base || 0) + i * step) + 'ms');
    });
  }
  // Image wipe: wrap the img so it can zoom out inside a clipped box.
  function wipe(el, delay){
    const img = el.querySelector('img');
    if (!img) return;
    const box = document.createElement('span');
    box.className = 'mx';
    img.parentNode.insertBefore(box, img);
    box.appendChild(img);
    el.classList.add('wipe');
    el.style.setProperty('--d', delay + 'ms');
  }

  $$('.hero').forEach(h => {
    up($$('.eyebrow, .brand, .brand-sub, h1, .lead, .ctas, .stats > div', h), 90);
    const hi = h.querySelector('.hero-img');
    if (hi) {
      wipe(hi, 150);
      const badge = hi.querySelector('.hero-badge');
      if (badge) up([badge], 0, 900, 'left');
    }
  });
  $$('.strip').forEach(s => up($$('p, li', s), 70));
  $$('main section:not(.hero)').forEach(sec => {
    up($$(':scope > .wrap > .eyebrow, :scope > .wrap > .h2, :scope > .wrap > .lead, .about-intro > *, .contact-grid > div > .eyebrow, .contact-grid > div > .h2, .contact-grid > div > .lead', sec), 90);
    $$('.rv.eyebrow', sec).forEach(e => e.classList.add('left'));
  });
  $$('.services').forEach(g => up($$('.card', g), 110));
  $$('.svc-rows').forEach(g => up($$('.card', g), 80));
  $$('.who-grid').forEach(g => up($$('.who-item', g), 110));
  $$('.sub, .sec-cta').forEach(s => up([s], 0));
  $$('.chips').forEach(c => up($$('li', c), 35));
  $$('.gallery figure').forEach(f => {
    const n = [...f.closest('.gallery').querySelectorAll('figure')].indexOf(f);
    wipe(f, n * 90);
    const cap = f.querySelector('figcaption');
    if (cap) up([cap], 0, n * 90 + 500);
  });
  $$('.about-img').forEach(a => {
    wipe(a, 0);
    const q = a.querySelector('.quote');
    if (q) up([q], 0, 600);
  });
  $$('.story').forEach(s => up($$(':scope > *', s), 80));
  $$('.creds').forEach(c => up($$('li', c), 110));
  $$('.steps').forEach(s => up($$('.step', s), 130));
  $$('.faq').forEach(f => up($$('details', f), 60));
  $$('.page-head').forEach(h => up($$(':scope > .wrap > *', h), 90));
  $$('.post-list').forEach(l => up($$('.post-card', l), 110));
  $$('.post-cover').forEach(c => wipe(c, 150));
  $$('.article .fig').forEach(f => wipe(f, 0));
  $$('.summary').forEach(s => up([s], 0));
  $$('.post-cta, .post-follow, .author-note, .filter').forEach(c => up([c], 0));
  $$('.contact-lines').forEach(c => up([c], 0, 250));
  $$('#quote-form').forEach(f => up([f], 0, 200));

  const io = new IntersectionObserver(entries => entries.forEach(e => {
    if (!e.isIntersecting) return;
    const el = e.target;
    io.unobserve(el);
    el.classList.add('in');
    // When the reveal ends, drop the classes so hover effects behave normally again.
    if (el.classList.contains('rv')) {
      const done = ev => {
        if (ev.target !== el || ev.pseudoElement || ev.propertyName !== 'opacity') return;
        el.removeEventListener('transitionend', done);
        el.classList.remove('rv', 'in', 'left');
        el.style.removeProperty('--d');
      };
      el.addEventListener('transitionend', done);
    }
  }), {rootMargin: '0px 0px -10% 0px', threshold: 0.1});
  $$('.rv, .wipe').forEach(el => io.observe(el));
})();
