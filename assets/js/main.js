(() => {
  const root = document.documentElement;

  /* ───── Повноекранне меню ───── */
  const menu = document.getElementById('menu');
  const burger = document.querySelector('.burger-btn');
  const menuClose = menu ? menu.querySelector('.mmenu__close') : null;

  const openMenu = () => {
    if (!menu || !burger) return;
    const r = burger.getBoundingClientRect();
    menu.style.setProperty('--cx', `${r.left + r.width / 2}px`);
    menu.style.setProperty('--cy', `${r.top + r.height / 2}px`);
    menu.classList.add('is-open');
    menu.removeAttribute('inert');
    menu.setAttribute('aria-hidden', 'false');
    burger.setAttribute('aria-expanded', 'true');
    root.classList.add('menu-open');
    setTimeout(() => menuClose && menuClose.focus(), 60);
  };
  const closeMenu = (focusBurger = true) => {
    if (!menu || !menu.classList.contains('is-open')) return;
    menu.classList.remove('is-open');
    menu.setAttribute('inert', '');
    menu.setAttribute('aria-hidden', 'true');
    burger.setAttribute('aria-expanded', 'false');
    root.classList.remove('menu-open');
    if (focusBurger) burger.focus();
  };
  if (burger) burger.addEventListener('click', openMenu);
  if (menuClose) menuClose.addEventListener('click', () => closeMenu());
  if (menu) {
    menu.querySelectorAll('a[href^="#"]').forEach((a) => a.addEventListener('click', () => closeMenu(false)));
  }
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeMenu(); });
  window.matchMedia('(min-width: 1180px)').addEventListener('change', (e) => { if (e.matches) closeMenu(false); });

  /* ───── Спливні вікна агентів ───── */
  const closeDialog = (dlg) => {
    if (!dlg || !dlg.open || dlg.classList.contains('is-closing')) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) { dlg.close(); return; }
    dlg.classList.add('is-closing');
    setTimeout(() => { dlg.classList.remove('is-closing'); dlg.close(); }, 190);
  };
  document.querySelectorAll('[data-open]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const dlg = document.getElementById(`dlg-${btn.dataset.open}`);
      if (!dlg) return;
      closeMenu(false);
      dlg.showModal();
      const sc = dlg.querySelector('.dlg__scroll');
      if (sc) sc.scrollTop = 0;
    });
  });
  document.querySelectorAll('dialog.dlg').forEach((dlg) => {
    dlg.addEventListener('click', (e) => { if (e.target === dlg) closeDialog(dlg); });
    dlg.addEventListener('cancel', (e) => { e.preventDefault(); closeDialog(dlg); });
    dlg.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', () => closeDialog(dlg)));
  });

  /* ───── Копіювання ───── */
  const toast = document.getElementById('toast');
  let toastTimer;
  const showToast = (text) => {
    if (!toast) return;
    const host = document.querySelector('dialog[open]') || document.body;
    if (toast.parentElement !== host) host.appendChild(toast);
    toast.querySelector('span').textContent = text;
    requestAnimationFrame(() => toast.classList.add('is-on'));
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('is-on'), 1800);
  };
  const fallbackCopy = (text) => {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    (document.querySelector('dialog[open]') || document.body).appendChild(ta);
    ta.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    ta.remove();
    return ok;
  };
  const copy = async (text, done) => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        showToast(done);
        return;
      }
    } catch (e) { /* далі запасний спосіб */ }
    showToast(fallbackCopy(text) ? done : 'Не вдалося скопіювати');
  };
  document.querySelectorAll('[data-copy]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const sel = btn.dataset.copy;
      let source = null;
      if (sel) source = document.querySelector(sel);
      else {
        const box = btn.closest('.prompt');
        source = box ? box.querySelector('.prompt__text') : null;
      }
      if (!source) return;
      const text = (source.dataset.text || source.textContent).trim();
      copy(text, btn.dataset.done || 'Промпт скопійовано');
    });
  });

  /* ───── Повний промпт Chief of Staff ───── */
  const cos = document.querySelector('.cos__box');
  const more = document.getElementById('cos-more');
  if (cos && more) {
    more.addEventListener('click', () => {
      const open = cos.classList.toggle('is-open');
      more.setAttribute('aria-expanded', String(open));
      more.querySelector('.lbl').textContent = open ? 'Згорнути' : 'Показати весь промпт';
    });
  }

  /* ───── Таблиця: підказка й тінь біля краю ───── */
  document.querySelectorAll('.tbl-wrap').forEach((wrap) => {
    const box = wrap.querySelector('.tbl-box');
    if (!box) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const max = box.scrollWidth - box.clientWidth;
      wrap.classList.toggle('is-start', box.scrollLeft < 4);
      wrap.classList.toggle('is-end', max <= 4 || box.scrollLeft >= max - 4);
    };
    box.addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(update); }, { passive: true });
    window.addEventListener('resize', update, { passive: true });
    update();
  });

  /* ───── Активний пункт меню ───── */
  const links = [...document.querySelectorAll('.nav a[href^="#"]')];
  const sections = links.map((a) => document.querySelector(a.getAttribute('href'))).filter(Boolean);
  if ('IntersectionObserver' in window && sections.length) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        links.forEach((a) => a.classList.toggle('is-active', a.getAttribute('href') === `#${en.target.id}`));
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach((s) => io.observe(s));
  }
})();
