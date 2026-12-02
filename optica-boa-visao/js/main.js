// Número da óptica no formato internacional (55 + DDD + número)
const WHATSAPP = '554732270009';
const $ = (s) => [...document.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

$('[data-wa]').forEach((a) => {
  a.href = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(a.dataset.wa)}`;
  a.target = '_blank';
  a.rel = 'noopener';
});
document.getElementById('ano').textContent = new Date().getFullYear();

const cabecalho = document.getElementById('cab'); // não usar o nome "top": é reservado pelo navegador
const barra = document.getElementById('bar');
const semi = document.getElementById('semijoias');
const video = document.getElementById('semiVideo');
const badge = document.querySelector('.badge');
const reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;
const poupar = navigator.connection && navigator.connection.saveData;

// Revela títulos e linhas quando entram na tela
const revelar = new IntersectionObserver((es) => es.forEach((e) => {
  if (e.isIntersecting) { e.target.classList.add('in'); revelar.unobserve(e.target); }
}), { threshold: 0, rootMargin: '0px 0px -12% 0px' }); // observa elementos sem clip-path (o IO ignora o que está 100% recortado)
$('.rv').forEach((el) => revelar.observe(el));

// Vídeo: baixa só perto da tela; sem economia de dados, toca em loop
let carregado = false;
function iniciarVideo() {
  if (!video || poupar) return;
  if (!carregado) {
    carregado = true;
    video.src = matchMedia('(max-width: 800px)').matches ? video.dataset.mobile : video.dataset.desktop;
    video.load();
  }
  video.play().catch(() => {});
}
if (video && semi) {
  new IntersectionObserver(([e]) => (e.isIntersecting ? iniciarVideo() : video.pause()), { rootMargin: '300px' }).observe(semi);
}

// Loop de rolagem: barra, cabeçalho, parallax, íris do vídeo e selo giratório
let pendente = false;
function quadro() {
  pendente = false;
  const sy = scrollY, vh = innerHeight;
  const total = document.documentElement.scrollHeight - vh;
  barra.style.setProperty('--sp', total > 0 ? (sy / total).toFixed(4) : 0);
  cabecalho.classList.toggle('scrolled', sy > 40);
  // Com "reduzir movimento" no sistema: mantém a íris (revelação), mas sem parallax, zoom e giro
  if (!reduz) $('[data-par]').forEach((el) => {
    const r = el.parentElement.getBoundingClientRect();
    if (r.bottom < -300 || r.top > vh + 300) return;
    el.style.setProperty('--y', (((r.top + r.height / 2) - vh / 2) * parseFloat(el.dataset.par)).toFixed(1) + 'px');
  });

  if (semi) {
    const p = clamp(-semi.getBoundingClientRect().top / (semi.offsetHeight - vh));
    const a = 1 - Math.pow(1 - clamp(p / 0.6), 3);
    semi.style.setProperty('--r', (6 + a * 72).toFixed(1) + '%');
    semi.style.setProperty('--z', reduz ? 1 : (1.35 - 0.35 * a).toFixed(3));
    semi.style.setProperty('--b', (1 - clamp(p / 0.35)).toFixed(3));
    semi.style.setProperty('--t', clamp((p - 0.55) / 0.3).toFixed(3));
  }
  if (badge && !reduz) badge.style.setProperty('--rot', (sy * 0.18).toFixed(1) + 'deg');
}
const pedir = () => { if (!pendente) { pendente = true; requestAnimationFrame(quadro); } };
addEventListener('scroll', pedir, { passive: true });
addEventListener('resize', pedir);
quadro();

// Vídeo do hero: toca ao carregar; no fim dissolve no poster (que é o 1º frame) e recomeça, sem corte.
// Com "reduzir movimento" toca uma vez só; com economia de dados não baixa o vídeo. O botão pausa/reproduz.
const hv = document.getElementById('heroVideo');
const vp = document.getElementById('vpause');
const visor = document.getElementById('visor');
if (hv && vp) {
  let pausado = !!poupar;
  const rotulo = () => {
    vp.classList.toggle('is-paused', pausado);
    vp.setAttribute('aria-label', pausado ? 'Reproduzir vídeo' : 'Pausar vídeo');
  };
  const tocar = () => { hv.classList.remove('off'); hv.currentTime = 0; hv.play().catch(() => {}); };
  const iniciar = () => {
    if (!hv.src) hv.src = matchMedia('(max-width: 800px)').matches ? hv.dataset.mobile : hv.dataset.desktop;
    pausado = false; rotulo(); tocar();
  };
  hv.addEventListener('ended', () => {
    hv.classList.add('off');
    setTimeout(() => {
      if (reduz) { pausado = true; rotulo(); } else if (!pausado) tocar();
    }, 700);
  });
  vp.addEventListener('click', () => {
    if (pausado) iniciar(); else { pausado = true; hv.pause(); rotulo(); }
  });
  rotulo();
  if (!poupar) iniciar();

  // inclinação leve da janela acompanhando o mouse (só desktop)
  if (!reduz && matchMedia('(pointer: fine)').matches) {
    const hero = document.getElementById('inicio');
    hero.addEventListener('pointermove', (e) => {
      visor.style.setProperty('--ry', ((e.clientX / innerWidth - 0.5) * 6).toFixed(2) + 'deg');
      visor.style.setProperty('--rx', (-(e.clientY / innerHeight - 0.5) * 5).toFixed(2) + 'deg');
    });
    hero.addEventListener('pointerleave', () => {
      visor.style.setProperty('--ry', '0deg');
      visor.style.setProperty('--rx', '0deg');
    });
  }
}
