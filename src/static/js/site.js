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
