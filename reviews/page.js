// შეფასებების გვერდი
(() => {
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], REV = window.XSG_REV, reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lang = 'ka', stars = 5; try { const s = localStorage.getItem('xsg-lang'); if (I18N[s]) lang = s; } catch (e) {}
  const t = k => (I18N[lang] || {})[k] ?? I18N.ka[k] ?? k;
  const paint = n => { $$('#rate [data-s]').forEach(b => { b.classList.toggle('on', +b.dataset.s <= n); b.setAttribute('aria-checked', +b.dataset.s === stars); }); $('#rpWord').textContent = t('rp.s' + n); };
  const cards = () => { $('#cards').innerHTML = REV.all().map(r => REV.card(r, t('rev.pending'))).join(''); };
  function render() {
    document.documentElement.lang = lang; document.title = t('m.reviews') + ' — XBOX SPACE GEORGIA';
    $$('[data-i]').forEach(e => { e.textContent = t(e.dataset.i); });
    $$('[data-lang]').forEach(b => b.setAttribute('aria-pressed', b.dataset.lang === lang));
    paint(stars); cards();
  }
  $('.rpLang').addEventListener('click', e => { const b = e.target.closest('[data-lang]'); if (!b) return; lang = b.dataset.lang; try { localStorage.setItem('xsg-lang', lang); } catch (x) {} render(); });
  const rate = $('#rate');
  rate.addEventListener('click', e => { const b = e.target.closest('[data-s]'); if (b) { stars = +b.dataset.s; paint(stars); } });
  if (matchMedia('(hover:hover)').matches) { rate.addEventListener('mouseover', e => { const b = e.target.closest('[data-s]'); if (b) paint(+b.dataset.s); }); rate.addEventListener('mouseleave', () => paint(stars)); }
  $('#reviewForm').addEventListener('submit', e => {
    e.preventDefault();
    const n = $('#rName').value.trim(), p = $('#rProd').value.trim(), tx = $('#rText').value.trim(), err = $('#rErr');
    const m = !n ? t('rev.errName') : tx.length < 5 ? t('rev.errText') : REV.badLink(n + ' ' + p + ' ' + tx) ? t('rev.errLink') : '';
    err.textContent = m; err.hidden = !m; if (m) return (n ? $('#rText') : $('#rName')).focus();
    REV.add({ n, p, s: stars, t: tx }); cards();
    const f = e.target, box = $('#rpCard'); document.activeElement.blur(); box.style.minHeight = box.offsetHeight + 'px'; f.classList.add('bye');
    setTimeout(() => { f.hidden = true; $('#revDone').hidden = false; box.classList.add('done'); box.scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' }); }, reduce ? 0 : 450);
  });
  $('#rdOk').addEventListener('click', () => $('#list').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }));
  $('#year').textContent = new Date().getFullYear();
  render(); REV.onchange = cards; REV.load().then(x => { if (x) cards(); REV.resend(); });
})();
