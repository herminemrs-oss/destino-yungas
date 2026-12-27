const btn = document.querySelector('.menu-btn');
const menu = document.getElementById('menu');
const groups = [...menu.querySelectorAll('details')];

const setMenu = (open) => {
  btn.setAttribute('aria-expanded', String(open));
  btn.textContent = open ? 'Cerrar' : 'Menú';
  menu.classList.toggle('open', open);
};
const closeGroups = (except) => groups.forEach((g) => { if (g !== except) g.open = false; });

btn.addEventListener('click', () => setMenu(btn.getAttribute('aria-expanded') !== 'true'));
groups.forEach((g) => g.addEventListener('toggle', () => { if (g.open) closeGroups(g); }));
document.addEventListener('click', (e) => { if (!e.target.closest('.header-inner')) { closeGroups(); setMenu(false); } });
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  const open = groups.find((g) => g.open);
  if (open) { open.open = false; open.querySelector('summary').focus(); }
  else if (menu.classList.contains('open')) { setMenu(false); btn.focus(); }
});

document.querySelectorAll('.ver-mas').forEach((btn) => btn.addEventListener('click', () => {
  const open = btn.parentElement.classList.toggle('abierta');
  btn.setAttribute('aria-expanded', open);
  btn.textContent = open ? 'Ver menos' : 'Ver más';
  if (open) return;
  const top = btn.parentElement.getBoundingClientRect().top;
  if (top < 0) btn.parentElement.scrollIntoView({ block: 'center' });
}));

// Pestañas de las páginas de lugar
const showPanel = (panel, focus) => {
  const root = panel.closest('main');
  const tabs = [...root.querySelectorAll('[role="tab"]')];
  [...root.querySelectorAll('.panel')].forEach((p, i) => {
    const on = p === panel;
    p.classList.toggle('activo', on);
    tabs[i].setAttribute('aria-selected', on);
    tabs[i].tabIndex = on ? 0 : -1;
    if (on && focus) tabs[i].focus();
  });
};
document.querySelectorAll('.pestanas').forEach((bar) => {
  const tabs = [...bar.children];
  const panels = [...bar.closest('main').querySelectorAll('.panel')];
  const go = (i, focus) => {
    showPanel(panels[i], focus);
    // Si la barra está pegada arriba, el panel nuevo empieza justo debajo.
    const top = panels[i].getBoundingClientRect().top - bar.getBoundingClientRect().bottom;
    if (top < 0) scrollBy({ top: top - 24, behavior: 'instant' });
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => go(i));
    t.addEventListener('keydown', (e) => {
      const to = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
      if (to === undefined) return;
      e.preventDefault();
      go((to + tabs.length) % tabs.length, true);
    });
  });
});

// Un enlace a una sección abre primero la pestaña que la contiene.
const reveal = (hash) => {
  const target = hash.length > 1 && document.getElementById(decodeURIComponent(hash.slice(1)));
  const panel = target && target.closest('.panel');
  if (!panel) return;
  showPanel(panel);
  target.scrollIntoView();
};
addEventListener('hashchange', () => reveal(location.hash));
document.addEventListener('click', (e) => {
  const link = e.target.closest('a[href*="#"]');
  if (link && link.href === location.href) reveal(link.hash);
});
reveal(location.hash);

const header = document.querySelector('.site-header');
const measure = () => { if (!menu.classList.contains('open')) document.documentElement.style.setProperty('--header', `${header.offsetHeight}px`); };
addEventListener('resize', measure);
measure();
