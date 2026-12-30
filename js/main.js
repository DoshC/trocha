gsap.registerPlugin(ScrollTrigger, SplitText);
const $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)];
const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Bordes de papel roto: se dibujan aquí, no son imágenes */
let semilla = 7;
const azar = () => (semilla = (semilla * 16807) % 2147483647) / 2147483647;
$$('.roto').forEach(el => {
  let y = 45, d = 'M0 81V45';
  for (let x = 0; x <= 1600; x += 7) { y += (azar() - .5) * 11 + (45 - y) * .03; y = Math.max(6, Math.min(72, y)); d += `L${x} ${y.toFixed(1)}`; }
  el.innerHTML = `<svg viewBox="0 0 1600 80" preserveAspectRatio="none"><path fill="${el.dataset.color}" d="${d}V81Z"/></svg>`;
});
$$('.rasgado').forEach(el => {
  const p = [], r = () => azar() * 1.5;
  for (let i = 0; i < 100; i += 2) p.push(`${i}% ${r()}%`);
  for (let i = 0; i < 100; i += 2) p.push(`${100 - r()}% ${i}%`);
  for (let i = 100; i > 0; i -= 2) p.push(`${i}% ${100 - r()}%`);
  for (let i = 100; i > 0; i -= 2) p.push(`${r()}% ${i}%`);
  el.style.clipPath = `polygon(${p})`;
});

/* Menú lateral */
const lat = $('#lateral'), velo = $('.velo'), menu = $('.menu');
const abrir = si => { lat.classList.toggle('abierto', si); velo.classList.toggle('ver', si); lat.inert = !si; menu.setAttribute('aria-expanded', si); (si ? $('.cerrar') : menu).focus(); };
menu.onclick = () => abrir(true);
$('.cerrar').onclick = velo.onclick = () => abrir(false);
$$('#lateral a').forEach(a => a.onclick = () => abrir(false));
addEventListener('keydown', e => e.key === 'Escape' && lat.classList.contains('abierto') && abrir(false));

/* Cabecera fija y progreso de lectura */
const aro = $('.subir circle');
const alBajar = () => {
  const y = scrollY, max = document.documentElement.scrollHeight - innerHeight;
  $('.cab').classList.toggle('pegada', y > 260); $('.subir').classList.toggle('ver', y > 260);
  aro.style.strokeDashoffset = 138.2 * (1 - y / max);
};
addEventListener('scroll', alBajar, { passive: true }); alBajar();

/* Pestañas del buscador */
const tabs = $$('[role=tab]');
const elegir = t => tabs.forEach(b => {
  const si = b === t, p = $('#' + b.getAttribute('aria-controls'));
  b.setAttribute('aria-selected', si); b.tabIndex = si ? 0 : -1; p.hidden = !si; p.classList.toggle('activo', si);
});
tabs.forEach((t, i) => {
  t.onclick = () => elegir(t);
  t.onkeydown = e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { const n = tabs.at((i + d) % tabs.length); elegir(n); n.focus(); } };
});
/* Formularios de muestra: conéctalos aquí a tu servidor */
$$('form').forEach(f => f.onsubmit = e => { e.preventDefault(); $('.aviso', f.closest('.paneles') || f).textContent = 'Demostración: este formulario aún no envía datos.'; });

/* Carrusel de destinos, en bucle */
const carril = $('.carril');
$$('.flechas button').forEach(b => b.onclick = () => {
  const paso = carril.children[1].offsetLeft - carril.children[0].offsetLeft, max = carril.scrollWidth - carril.clientWidth;
  let x = carril.scrollLeft + b.dataset.dir * paso;
  if (x > max + 5) x = 0; else if (x < -5) x = max;
  carril.scrollTo({ left: x, behavior: quieto ? 'auto' : 'smooth' });
});

/* Video */
const cine = $('.cine'), video = $('video', cine);
$('.play').onclick = () => { cine.showModal(); video.play().catch(() => {}); };
$('button', cine).onclick = () => cine.close();
cine.onclick = e => e.target === cine && cine.close();
cine.onclose = () => video.pause();

if (!quieto) document.fonts.ready.then(() => {
  gsap.timeline().from('.carga i', { scaleX: 0, duration: .7 }).to('.carga', { yPercent: -100, duration: .7, ease: 'power3.inOut' }).set('.carga', { display: 'none' })
    .from('.prota', { yPercent: 40, opacity: 0, duration: 1.1, ease: 'power3.out' }, '-=.35')
    .from('.ave', { x: 400, y: -120, opacity: 0, duration: 1.4, ease: 'power2.out' }, '<');

  /* Titular que se escribe solo */
  const tec = $('.tecleo'), palabra = tec.textContent;
  (function escribir(i) { tec.textContent = palabra.slice(0, i); setTimeout(() => escribir(i < palabra.length ? i + 1 : 1), i < palabra.length ? 200 : 2600); })(1);

  /* Lema: letras que entran una por una */
  gsap.from(new SplitText('.letras', { type: 'words,chars' }).chars, { x: 50, opacity: 0, duration: 1, ease: 'back.out', stagger: .03, delay: 1.1 });

  /* Títulos: las letras se encienden con el scroll */
  $$('.barrido').forEach(el => {
    const s = new SplitText(el, { type: 'words,chars', ignore: '[data-nosplit]' });
    gsap.fromTo(s.chars, { opacity: .25, x: -7 }, { opacity: 1, x: 0, stagger: .2, scrollTrigger: { trigger: el, start: 'top 92%', end: 'top 55%', scrub: 1 } });
    gsap.from($('.chapa', el), { scale: 0, rotate: 20, duration: .8, ease: 'back.out(2)', scrollTrigger: { trigger: el, start: 'top 85%' } });
  });

  /* Fotos que se descubren como una cortina */
  $$('.descubre').forEach(el => gsap.timeline({ scrollTrigger: { trigger: el, start: 'top 85%' } })
    .from(el, { xPercent: -100, duration: 1.1, ease: 'power2.out' }).from($('img', el), { xPercent: 100, duration: 1.1, ease: 'power2.out' }, 0));

  /* Bloques que suben, en cascada */
  gsap.set('.sube', { y: 60, opacity: 0 });
  ScrollTrigger.batch('.sube', { start: 'top 92%', once: true, onEnter: l => gsap.to(l, { y: 0, opacity: 1, duration: .9, stagger: .13, ease: 'power3.out', clearProps: 'transform,opacity' }) });

  /* Contadores */
  $$('[data-cuenta]').forEach(el => { const o = { n: 0 }; gsap.to(o, { n: +el.dataset.cuenta, duration: 2, ease: 'power2.out', onUpdate: () => el.textContent = Math.round(o.n), scrollTrigger: { trigger: el, start: 'top 90%' } }); });

  /* Profundidad del hero y letras del pie */
  gsap.to('.hero-fondo', { yPercent: 6, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  gsap.from('.gigante', { yPercent: 45, ease: 'none', scrollTrigger: { trigger: '.pie', start: 'top 60%', end: 'bottom bottom', scrub: 1 } });
  /* Testimonios: la tarjeta tapada se encoge */
  const voces = $$('.voz');
  voces.slice(0, -1).forEach((v, i) => gsap.to(v, { scale: .94, ease: 'none', scrollTrigger: { trigger: voces[i + 1], start: 'top 80%', end: 'top 25%', scrub: true } }));
  addEventListener('load', () => ScrollTrigger.refresh());
});
