const $ = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const nav = $('#nav'), menu = $('.menu');
function setMenu(open) {
  nav.classList.toggle('show', open);
  menu.setAttribute('aria-expanded', String(open));
}
menu.onclick = () => setMenu(!nav.classList.contains('show'));
document.addEventListener('click', e => {
  if (!menu.contains(e.target)) setMenu(false);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && nav.classList.contains('show')) {
    setMenu(false);
    menu.focus();
  }
});
const links = all('nav a, .enroll');
const sections = all('main section[id], footer');
function highlight() {
  const current = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 3
    ? 'contacto' : sections.filter(s => s.getBoundingClientRect().top <= 115).at(-1)?.id || 'inicio';
  links.forEach(a => {
    if (a.hash === '#' + current) a.setAttribute('aria-current', 'location');
    else a.removeAttribute('aria-current');
  });
}
window.addEventListener('scroll',highlight,{passive:true});
highlight();
const photos = all('.photos a');
const cover = $('#cover'), dots = all('.dots button');
let slide = 0;
function showSlide(n) {
  slide = (n + dots.length) % dots.length;
  const picture = photos[[0,1,4][slide]];
  cover.srcset = picture.href.replace('-1440','-800') + ' 800w, ' + picture.href + ' 1440w';
  cover.src = picture.href.replace('-1440','-800');
  cover.alt = picture.querySelector('img').alt;
  dots.forEach((d,i) => d.setAttribute('aria-pressed',String(i===slide)));
}
dots.forEach((dot,i) => dot.onclick = () => showSlide(i));
$('.controls .prev').onclick = () => showSlide(slide-1);
$('.controls .next').onclick = () => showSlide(slide+1);
$('.controls').hidden = false;
const filters = all('.filters button');
filters.forEach((b,i) => b.onclick = () => {
  filters.forEach(t => t.setAttribute('aria-pressed',String(b===t)));
  all('article').forEach(item => item.hidden = i!==0 && item.dataset.type!==b.textContent);
});
$('.filters').hidden = false;
const dialog = $('dialog');
let photo = 0;
function enlarge(n) {
  photo = (n + photos.length) % photos.length;
  const link = photos[photo];
  $('dialog img').src = link.href;
  $('dialog img').alt = link.querySelector('img').alt;
  $('dialog p').textContent = (photo+1) + ' de ' + photos.length + ' · ' + link.textContent;
}
if (dialog.showModal) {
  photos.forEach((link,i) => link.onclick = e => {
    if (e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    enlarge(i);
    dialog.showModal();
  });
  $('.close').onclick = () => dialog.close();
  $('dialog .prev').onclick = () => enlarge(photo-1);
  $('dialog .next').onclick = () => enlarge(photo+1);
  dialog.onkeydown = e => {
    if (e.key==='ArrowRight') enlarge(photo+1);
    if (e.key==='ArrowLeft') enlarge(photo-1);
  };
  dialog.onclick = e => { if(e.target===dialog)dialog.close(); };
}
function swipe(element, change) {
  let point;
  element.addEventListener('touchstart',e => point=e.touches[0],{passive:true});
  element.addEventListener('touchend',e => {
    if(!point) return;
    const x=e.changedTouches[0].clientX-point.clientX;
    const y=e.changedTouches[0].clientY-point.clientY;
    if(Math.abs(x)>55 && Math.abs(x)>2*Math.abs(y))change(x<0?1:-1);
    point=null;
  },{passive:true});
}
swipe($('.scene'),d => showSlide(slide+d));
swipe(dialog,d => enlarge(photo+d));
