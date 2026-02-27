import * as THREE from 'three';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

// =============================================
// THREE.JS — SCENE SETUP
// =============================================
const container = document.querySelector('#canvas-container');
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });

renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1;
container.appendChild(renderer.domElement);

camera.position.z = 5;

// ── LIGHTS ──────────────────────────────────
const ambientLight = new THREE.AmbientLight(0xffffff, 0.1);
scene.add(ambientLight);

const pointLight1 = new THREE.PointLight(0x00f2ff, 4, 20);
pointLight1.position.set(3, 3, 3);
scene.add(pointLight1);

const pointLight2 = new THREE.PointLight(0x7000ff, 4, 20);
pointLight2.position.set(-3, -2, 2);
scene.add(pointLight2);

// ── MAIN ICOSAHEDRON ─────────────────────────
const geoIco = new THREE.IcosahedronGeometry(1.8, 1);
const matIco = new THREE.MeshPhongMaterial({
  color: 0x7000ff,
  emissive: 0x220044,
  wireframe: false,
  transparent: true,
  opacity: 0.15,
  side: THREE.DoubleSide,
});
const ico = new THREE.Mesh(geoIco, matIco);
scene.add(ico);

// Wireframe overlay
const matWire = new THREE.MeshBasicMaterial({
  color: 0x7000ff,
  wireframe: true,
  transparent: true,
  opacity: 0.25,
});
const icoWire = new THREE.Mesh(geoIco, matWire);
scene.add(icoWire);

// ── FLOATING RINGS ───────────────────────────
function createRing(radius, tube, color) {
  const geo = new THREE.TorusGeometry(radius, tube, 16, 100);
  const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.2, wireframe: true });
  return new THREE.Mesh(geo, mat);
}

const ring1 = createRing(2.6, 0.01, 0x00f2ff);
ring1.rotation.x = Math.PI / 3;
scene.add(ring1);

const ring2 = createRing(3.2, 0.008, 0x7000ff);
ring2.rotation.y = Math.PI / 4;
scene.add(ring2);

const ring3 = createRing(3.8, 0.006, 0xff0080);
ring3.rotation.x = Math.PI / 6;
ring3.rotation.z = Math.PI / 5;
scene.add(ring3);

// ── PARTICLES ────────────────────────────────
const particlesCount = 3000;
const posArr = new Float32Array(particlesCount * 3);
for (let i = 0; i < particlesCount * 3; i++) {
  posArr[i] = (Math.random() - 0.5) * 20;
}

const particlesGeo = new THREE.BufferGeometry();
particlesGeo.setAttribute('position', new THREE.BufferAttribute(posArr, 3));

const particlesMat = new THREE.PointsMaterial({
  size: 0.015,
  color: 0x00f2ff,
  transparent: true,
  opacity: 0.5,
  sizeAttenuation: true,
});

const particles = new THREE.Points(particlesGeo, particlesMat);
scene.add(particles);

// ── MOUSE ─────────────────────────────────────
let targetX = 0, targetY = 0;
let currentX = 0, currentY = 0;

document.addEventListener('mousemove', (e) => {
  targetX = (e.clientX / window.innerWidth - 0.5) * 2;
  targetY = -(e.clientY / window.innerHeight - 0.5) * 2;
});

// ── CLOCK & ANIMATE ───────────────────────────
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  const t = clock.getElapsedTime();

  // Smooth mouse follow
  currentX += (targetX - currentX) * 0.04;
  currentY += (targetY - currentY) * 0.04;

  // Rotate main shapes
  ico.rotation.y = t * 0.08 + currentX * 0.3;
  ico.rotation.x = t * 0.05 + currentY * 0.3;
  icoWire.rotation.y = ico.rotation.y;
  icoWire.rotation.x = ico.rotation.x;

  ring1.rotation.z = t * 0.15;
  ring2.rotation.x = t * 0.1;
  ring3.rotation.y = t * 0.12;

  particles.rotation.y = t * 0.02;
  particles.rotation.x = t * 0.01;

  // Camera parallax
  camera.position.x += (currentX * 1.2 - camera.position.x) * 0.05;
  camera.position.y += (currentY * 0.8 - camera.position.y) * 0.05;

  renderer.render(scene, camera);
}
animate();

// ── RESIZE ────────────────────────────────────
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// =============================================
// CUSTOM CURSOR
// =============================================
const cursor = document.getElementById('cursor');
const cursorOutline = document.getElementById('cursor-outline');
let cursorX = 0, cursorY = 0;
let outlineX = 0, outlineY = 0;

document.addEventListener('mousemove', (e) => {
  cursorX = e.clientX;
  cursorY = e.clientY;
  cursor.style.left = cursorX + 'px';
  cursor.style.top = cursorY + 'px';
});

(function moveCursorOutline() {
  outlineX += (cursorX - outlineX) * 0.12;
  outlineY += (cursorY - outlineY) * 0.12;
  cursorOutline.style.left = outlineX + 'px';
  cursorOutline.style.top = outlineY + 'px';
  requestAnimationFrame(moveCursorOutline);
})();

// =============================================
// LOADER ANIMATION
// =============================================
const loaderPercent = document.querySelector('.loader-percent');
const progressFill = document.querySelector('.progress-fill');

let progress = 0;
const loaderInterval = setInterval(() => {
  progress += Math.random() * 4 + 1;
  if (progress >= 100) progress = 100;
  progressFill.style.width = progress + '%';
  loaderPercent.textContent = Math.floor(progress) + '%';
  if (progress >= 100) clearInterval(loaderInterval);
}, 40);

window.addEventListener('load', () => {
  // Ensure loader finishes even if load fires before interval
  progress = 100;
  progressFill.style.width = '100%';
  loaderPercent.textContent = '100%';

  const tl = gsap.timeline();

  tl.to('#loader', {
    delay: 0.5,
    y: '-100%',
    duration: 1.2,
    ease: 'expo.inOut',
    onComplete: () => {
      document.getElementById('loader').style.display = 'none';
    }
  })
    .from('#navbar', { y: -80, opacity: 0, duration: 1, ease: 'power3.out' }, '-=0.3')
    .to('.hero-label', { y: 0, opacity: 1, duration: 0.8, ease: 'power3.out' }, '-=0.5')
    .to('.hero-content h1', {
      y: 0,
      opacity: 1,
      stagger: 0.15,
      duration: 1.2,
      ease: 'power4.out',
    }, '-=0.4')
    .to('.tagline', { y: 0, opacity: 1, duration: 0.8, ease: 'power3.out' }, '-=0.6')
    .to('.hero-ctas', { y: 0, opacity: 1, duration: 0.8, ease: 'power3.out' }, '-=0.5')
    .to('.scroll-indicator', { opacity: 1, duration: 1 }, '-=0.2');
});

// =============================================
// NAVBAR SCROLL BEHAVIOR
// =============================================
window.addEventListener('scroll', () => {
  const nav = document.getElementById('navbar');
  nav.classList.toggle('scrolled', window.scrollY > 60);
});

// =============================================
// SCROLL REVEAL (GSAP ScrollTrigger)
// =============================================
gsap.utils.toArray('.reveal-item').forEach((el) => {
  gsap.to(el, {
    scrollTrigger: {
      trigger: el,
      start: 'top 88%',
      end: 'bottom 20%',
      toggleActions: 'play none none reverse',
    },
    y: 0,
    opacity: 1,
    duration: 1.1,
    ease: 'power3.out',
  });
});

// =============================================
// CONTACT FORM
// =============================================
document.getElementById('contact-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const btn = document.getElementById('send-btn');
  const btnText = btn.querySelector('.btn-text');
  btnText.textContent = 'Sent! ✓';
  btn.style.background = 'linear-gradient(135deg, #00ff88, #00f2ff)';
  setTimeout(() => {
    btnText.textContent = 'Send Message';
    btn.style.background = '';
    e.target.reset();
  }, 3000);
});

// =============================================
// 3D SCROLL EFFECT — shrink/fade sphere
// =============================================
ScrollTrigger.create({
  trigger: '#hero',
  start: 'top top',
  end: 'bottom top',
  scrub: true,
  onUpdate: (self) => {
    const p = self.progress;
    ico.scale.setScalar(1 - p * 0.4);
    icoWire.scale.setScalar(1 - p * 0.4);
    particles.material.opacity = 0.5 - p * 0.4;
    ring1.material.opacity = 0.2 - p * 0.15;
    ring2.material.opacity = 0.2 - p * 0.15;
    ring3.material.opacity = 0.2 - p * 0.15;
  }
});

// =============================================
// GITHUB LIVE REPOS FETCH
// =============================================
const GITHUB_USERNAME = 'shaluka12';

const LANG_COLORS = {
  'Java': '#b07219',
  'JavaScript': '#f1e05a',
  'TypeScript': '#2b7489',
  'HTML': '#e34c26',
  'CSS': '#563d7c',
  'Python': '#3572A5',
  'Kotlin': '#F18E33',
  'Swift': '#FA7343',
  'Dart': '#00B4AB',
  'Vue': '#41b883',
  'null': '#8b949e',
};

function getLangColor(lang) {
  return LANG_COLORS[lang] || '#8b949e';
}

function formatRepoName(name) {
  return name.replace(/-/g, ' ').replace(/_/g, ' ');
}

async function fetchGitHubRepos() {
  const grid = document.getElementById('repos-grid');
  try {
    const res = await fetch(`https://api.github.com/users/${GITHUB_USERNAME}/repos?sort=updated&per_page=30`);
    if (!res.ok) throw new Error('API rate limit or not found');
    const repos = await res.json();

    grid.innerHTML = '';

    // Filter out forks optionally — show all here
    const sorted = repos.sort((a, b) => b.size - a.size);

    sorted.forEach((repo, i) => {
      const card = document.createElement('a');
      card.href = repo.html_url;
      card.target = '_blank';
      card.rel = 'noopener noreferrer';
      card.className = 'repo-card reveal-item';
      card.style.animationDelay = `${i * 0.05}s`;

      const langColor = getLangColor(repo.language);
      const desc = repo.description || 'No description provided.';
      const lang = repo.language || 'Unknown';

      card.innerHTML = `
        <span class="repo-arrow">↗</span>
        <div class="repo-card-header">
          <span class="repo-name">${formatRepoName(repo.name)}</span>
          ${repo.fork ? '<span class="repo-fork-badge">Fork</span>' : ''}
        </div>
        <p class="repo-description">${desc}</p>
        <div class="repo-footer">
          <div class="repo-lang">
            <span class="lang-dot" style="background:${langColor}"></span>
            ${lang}
          </div>
          <div class="repo-stats">
            <span>⭐ ${repo.stargazers_count}</span>
            <span>🍴 ${repo.forks_count}</span>
          </div>
        </div>
      `;

      grid.appendChild(card);
    });

    // Trigger scroll reveal for new cards
    gsap.utils.toArray('#repos-grid .reveal-item').forEach((el) => {
      gsap.to(el, {
        scrollTrigger: {
          trigger: el,
          start: 'top 95%',
          toggleActions: 'play none none reverse',
        },
        y: 0,
        opacity: 1,
        duration: 0.8,
        ease: 'power3.out',
      });
    });

  } catch (err) {
    grid.innerHTML = `
      <div class="repo-loading">
        <p>Could not load repositories. <a href="https://github.com/${GITHUB_USERNAME}" target="_blank" style="color:var(--primary)">View on GitHub ↗</a></p>
      </div>
    `;
  }
}

fetchGitHubRepos();
