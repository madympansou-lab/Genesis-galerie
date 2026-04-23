// ─────────────────────────────────────
// INTRO ANIMÉE
// ─────────────────────────────────────
function runIntro() {
  const screen  = document.getElementById("introScreen");
  const bar     = document.getElementById("introBar");
  const percent = document.getElementById("introPercent");

  if (!screen) return;

  let progress = 0;

  const interval = setInterval(() => {
    // Vitesse variable pour effet réaliste
    const step = progress < 70 ? 2 : progress < 90 ? 0.8 : 0.3;
    progress = Math.min(progress + step, 100);

    bar.style.width     = progress + "%";
    percent.textContent = Math.floor(progress) + "%";

    if (progress >= 100) {
      clearInterval(interval);
      setTimeout(() => {
        screen.classList.add("hide");
        setTimeout(() => screen.remove(), 800);
      }, 400);
    }
  }, 30);
}

// Lancer l'intro immédiatement
runIntro();
const API_URL = "http://localhost:3000/api";

const Auth = {
  save(accessToken, refreshToken, user) {
    localStorage.setItem("accessToken",  accessToken);
    localStorage.setItem("refreshToken", refreshToken);
    localStorage.setItem("user",         JSON.stringify(user));
  },
  getToken()        { return localStorage.getItem("accessToken"); },
  getRefreshToken() { return localStorage.getItem("refreshToken"); },
  getUser()         { return JSON.parse(localStorage.getItem("user") || "null"); },
  isLoggedIn()      { return !!this.getToken(); },

  async logout() {
    const refreshToken = this.getRefreshToken();
    await fetch(`${API_URL}/auth/logout`, {
      method:  "POST",
      headers: { "Content-Type": "application/json" },
      body:    JSON.stringify({ refreshToken }),
    });
    localStorage.clear();
    updateNavAuth();
    showToast("Déconnecté avec succès.");
  },

  async refresh() {
    const refreshToken = this.getRefreshToken();
    if (!refreshToken) return false;
    const res  = await fetch(`${API_URL}/auth/refresh`, {
      method:  "POST",
      headers: { "Content-Type": "application/json" },
      body:    JSON.stringify({ refreshToken }),
    });
    const json = await res.json();
    if (json.accessToken) {
      localStorage.setItem("accessToken", json.accessToken);
      return true;
    }
    return false;
  },
};

// ─────────────────────────────────────
// APPELS API
// ─────────────────────────────────────
async function apiFetch(url, options = {}) {
  const token = Auth.getToken();
  const res = await fetch(`${API_URL}${url}`, {
    ...options,
    headers: {
      "Content-Type":  "application/json",
      "Authorization": `Bearer ${token}`,
      ...options.headers,
    },
  });
  if (res.status === 401) {
    const refreshed = await Auth.refresh();
    if (refreshed) return apiFetch(url, options);
    Auth.logout();
    return null;
  }
  return res.json();
}

// ─────────────────────────────────────
// ÉTAT GLOBAL
// ─────────────────────────────────────
const State = {
  currentPage:    "home",
  activeFilter:   "Tout",
  filteredPhotos: [],
  lightboxIndex:  0,
};

// ─────────────────────────────────────
// CURSEUR
// ─────────────────────────────────────
(function initCursor() {
  const cursor = document.getElementById("cursor");
  const ring   = document.getElementById("cursorRing");
  let rx = 0, ry = 0, mx = 0, my = 0;

  document.addEventListener("mousemove", e => { mx = e.clientX; my = e.clientY; });

  function lerp(a, b, t) { return a + (b - a) * t; }
  function animate() {
    rx = lerp(rx, mx - 18, 0.15);
    ry = lerp(ry, my - 18, 0.15);
    cursor.style.left = mx - 4 + "px";
    cursor.style.top  = my - 4 + "px";
    ring.style.left   = rx + "px";
    ring.style.top    = ry + "px";
    requestAnimationFrame(animate);
  }
  animate();
})();

// ─────────────────────────────────────
// NAVIGATION
// ─────────────────────────────────────
function showPage(name) {
  document.querySelectorAll(".page").forEach(p => p.classList.remove("active"));
  document.querySelectorAll(".nav-links a").forEach(a => a.classList.remove("active"));
  const page = document.getElementById("page-" + name);
  page.classList.add("active");
  page.classList.remove("page-enter");
  void page.offsetWidth;
  page.classList.add("page-enter");
  const navLink = document.getElementById("nav-" + name);
  if (navLink) navLink.classList.add("active");
  State.currentPage = name;
  window.scrollTo({ top: 0, behavior: "smooth" });
  setTimeout(observeCards, 50);
}

// ─────────────────────────────────────
// AUTH MODAL
// ─────────────────────────────────────
function openAuthModal()  { document.getElementById("authModal").classList.add("open"); }
function closeAuthModal() { document.getElementById("authModal").classList.remove("open"); }

function switchTab(tab) {
  document.getElementById("formLogin").classList.toggle("hidden",    tab !== "login");
  document.getElementById("formRegister").classList.toggle("hidden", tab !== "register");
  document.getElementById("tabLogin").classList.toggle("active",     tab === "login");
  document.getElementById("tabRegister").classList.toggle("active",  tab === "register");
}

async function handleLogin() {
  const username = document.getElementById("loginUsername").value.trim();
  const password = document.getElementById("loginPassword").value;

  if (!username || !password) { showToast("Remplis tous les champs."); return; }

  const res = await fetch(`${API_URL}/auth/login`, {
    method:  "POST",
    headers: { "Content-Type": "application/json" },
    body:    JSON.stringify({ username, password }),
  });
  const json = await res.json();

  if (json.success) {
    Auth.save(json.accessToken, json.refreshToken, json.user);
    closeAuthModal();
    updateNavAuth();
    showToast(`Bienvenue ${json.user.username} !`);
    init();
  } else {
    showToast(json.error || "Erreur de connexion.");
  }
}

async function handleRegister() {
  const username = document.getElementById("regUsername").value.trim();
  const email    = document.getElementById("regEmail").value.trim();
  const password = document.getElementById("regPassword").value;

  if (!username || !email || !password) { showToast("Remplis tous les champs."); return; }

  const res = await fetch(`${API_URL}/auth/register`, {
    method:  "POST",
    headers: { "Content-Type": "application/json" },
    body:    JSON.stringify({ username, email, password }),
  });
  const json = await res.json();

  if (json.success) {
    showToast("Compte créé ! Connecte-toi.");
    switchTab("login");
  } else {
    showToast(json.error || "Erreur d'inscription.");
  }
}

async function handleLogout() { await Auth.logout(); }

function updateNavAuth() {
  const user      = Auth.getUser();
  const btnAuth   = document.getElementById("btnAuth");
  const navUser   = document.getElementById("navUser");
  const btnLogout = document.getElementById("btnLogout");

  if (user) {
    btnAuth.classList.add("hidden");
    navUser.classList.remove("hidden");
    btnLogout.classList.remove("hidden");
    navUser.textContent = user.username.toUpperCase();
  } else {
    btnAuth.classList.remove("hidden");
    navUser.classList.add("hidden");
    btnLogout.classList.add("hidden");
  }
}

// ─────────────────────────────────────
// CONSTRUCTION CARTE PHOTO
// ─────────────────────────────────────
function buildCard(photo, index, delay = 0) {
  const card = document.createElement("div");
  card.className = "photo-card";
  card.style.animationDelay = delay + "s";

  card.innerHTML = `
    <img src="${photo.thumb}" alt="${photo.title}" loading="lazy">
    <div class="card-overlay">
      <p class="card-meta">${photo.cat}</p>
      <p class="card-title">${photo.title}</p>
      <a class="btn-dl" href="${API_URL}/photos/download/${photo.id}"
         download="${photo.title}.jpg" onclick="event.stopPropagation()">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>
        </svg>
        Télécharger
      </a>
    </div>`;

  card.addEventListener("click", e => {
    if (e.target.closest(".btn-dl")) return;
    openLightbox(index);
  });

  return card;
}

// ─────────────────────────────────────
// FEATURED
// ─────────────────────────────────────
async function renderFeatured() {
  const grid = document.getElementById("featuredGrid");
  grid.innerHTML = "";

  if (!Auth.isLoggedIn()) {
    grid.innerHTML = `
      <div style="grid-column:1/-1;padding:3rem;text-align:center;color:var(--muted);font-size:0.75rem;letter-spacing:0.1em">
        <p>Connecte-toi pour voir les photos.</p>
        <button class="btn-primary" style="margin-top:1.5rem" onclick="openAuthModal()">SE CONNECTER</button>
      </div>`;
    return;
  }

  const data = await apiFetch("/photos/featured");
  if (!data) return;

  data.data.forEach((photo, i) => {
    grid.appendChild(buildCard(photo, i));
  });
  observeCards();
}

// ─────────────────────────────────────
// GALERIE
// ─────────────────────────────────────
async function renderCategories() {
  const catNav = document.getElementById("catNav");
  catNav.innerHTML = "";
  const cats = ["Tout", "Nature", "Architecture", "Portrait", "Urbain", "Voyage", "Abstrait"];

  cats.forEach(cat => {
    const btn = document.createElement("button");
    btn.className = "cat-btn" + (cat === "Tout" ? " active" : "");
    btn.textContent = cat;
    btn.addEventListener("click", () => {
      State.activeFilter = cat;
      document.querySelectorAll(".cat-btn").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      renderGallery();
    });
    catNav.appendChild(btn);
  });
}

async function renderGallery(searchTerm = "") {
  const grid = document.getElementById("galleryGrid");
  grid.innerHTML = "";

  if (!Auth.isLoggedIn()) {
    grid.innerHTML = `
      <div style="grid-column:1/-1;padding:3rem;text-align:center;color:var(--muted);font-size:0.75rem;letter-spacing:0.1em">
        <p>Connecte-toi pour accéder à la galerie.</p>
        <button class="btn-primary" style="margin-top:1.5rem" onclick="openAuthModal()">SE CONNECTER</button>
      </div>`;
    return;
  }

  let url = "/photos";
  if (searchTerm.trim())          url = `/photos/search?q=${searchTerm}`;
  else if (State.activeFilter !== "Tout") url = `/photos/cat/${State.activeFilter}`;

  const data = await apiFetch(url);
  if (!data) return;

  State.filteredPhotos = data.data;

  const count = document.getElementById("photoCount");
  if (count) count.textContent = data.data.length + " photo" + (data.data.length > 1 ? "s" : "");

  if (data.data.length === 0) {
    grid.innerHTML = `<p style="color:var(--muted);font-size:0.75rem;grid-column:1/-1;padding:2rem 0">Aucune photo trouvée.</p>`;
    return;
  }

  data.data.forEach((photo, i) => {
    grid.appendChild(buildCard(photo, i, i * 0.06));
  });
  observeCards();
}

// ─────────────────────────────────────
// RECHERCHE
// ─────────────────────────────────────
function initSearch() {
  const input = document.getElementById("searchInput");
  if (!input) return;
  let timeout;
  input.addEventListener("input", e => {
    clearTimeout(timeout);
    timeout = setTimeout(() => renderGallery(e.target.value), 300);
  });
}

// ─────────────────────────────────────
// LIGHTBOX
// ─────────────────────────────────────
function openLightbox(index) {
  const photos = State.filteredPhotos.length ? State.filteredPhotos : [];
  const photo  = photos[index];
  if (!photo) return;

  State.lightboxIndex = index;
  document.getElementById("lightboxImg").src           = photo.url;
  document.getElementById("lightboxTitle").textContent = photo.title;
  document.getElementById("lightboxDl").href           = `${API_URL}/photos/download/${photo.id}`;
  document.getElementById("lightbox").classList.add("open");
  document.body.style.overflow = "hidden";
}

function closeLightbox() {
  document.getElementById("lightbox").classList.remove("open");
  document.body.style.overflow = "";
}

function lightboxNav(dir) {
  const newIndex = State.lightboxIndex + dir;
  if (newIndex < 0 || newIndex >= State.filteredPhotos.length) return;
  openLightbox(newIndex);
}

document.getElementById("lightbox").addEventListener("click", e => {
  if (e.target === e.currentTarget) closeLightbox();
});
document.addEventListener("keydown", e => {
  if (!document.getElementById("lightbox").classList.contains("open")) return;
  if (e.key === "Escape")     closeLightbox();
  if (e.key === "ArrowRight") lightboxNav(+1);
  if (e.key === "ArrowLeft")  lightboxNav(-1);
});

// ─────────────────────────────────────
// SCROLL REVEAL
// ─────────────────────────────────────
function observeCards() {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add("visible"); observer.unobserve(e.target); }
    });
  }, { threshold: 0.08 });
  document.querySelectorAll(".photo-card:not(.visible)").forEach(c => observer.observe(c));
}

// ─────────────────────────────────────
// TOAST
// ─────────────────────────────────────
function showToast(message) {
  const existing = document.getElementById("toast");
  if (existing) existing.remove();
  const toast = document.createElement("div");
  toast.id = "toast";
  toast.textContent = message;
  toast.style.cssText = `
    position:fixed; bottom:2rem; left:50%;
    transform:translateX(-50%) translateY(20px);
    background:var(--accent); color:var(--bg);
    padding:0.7rem 1.5rem; font-family:'DM Mono',monospace;
    font-size:0.65rem; letter-spacing:0.1em;
    z-index:999; opacity:0; transition:all 0.4s ease; white-space:nowrap;
  `;
  document.body.appendChild(toast);
  requestAnimationFrame(() => {
    toast.style.opacity = "1";
    toast.style.transform = "translateX(-50%) translateY(0)";
  });
  setTimeout(() => {
    toast.style.opacity = "0";
    setTimeout(() => toast.remove(), 400);
  }, 2500);
}

// ─────────────────────────────────────
// ABOUT + CONTACT
// ─────────────────────────────────────
function renderAbout() {
  const statRow = document.getElementById("statRow");
  if (statRow) {
    statRow.innerHTML = [
      { value: "240+", label: "Photos" },
      { value: "12",   label: "Catégories" },
      { value: "∞",    label: "Téléchargements" },
    ].map(s => `
      <div class="stat">
        <span class="stat-num">${s.value}</span>
        <span class="stat-label">${s.label}</span>
      </div>
    `).join("");
  }
}

function renderContact() {
  const info = document.getElementById("contactInfo");
  if (info) {
    info.innerHTML = `
      <p><strong>Genesis Galerie</strong></p>
      <p style="margin-top:1rem">Pour toute collaboration ou question, n'hésitez pas à nous écrire.</p>
      <p style="margin-top:2rem">
        <strong>Email:</strong> contact@genesis.gallery<br>
        <strong>Instagram:</strong> @genesis.gallery<br>
        <strong>Paris, France</strong>
      </p>`;
  }
}

function initContactForm() {
  const btn = document.getElementById("contactSubmit");
  if (!btn) return;
  btn.addEventListener("click", e => {
    e.preventDefault();
    const name    = document.getElementById("inputName")?.value.trim();
    const email   = document.getElementById("inputEmail")?.value.trim();
    const message = document.getElementById("inputMessage")?.value.trim();
    if (!name || !email || !message) { showToast("Remplis tous les champs."); return; }
    if (!email.includes("@"))        { showToast("Email invalide."); return; }
    showToast("Message envoyé — merci !");
    document.getElementById("inputName").value    = "";
    document.getElementById("inputEmail").value   = "";
    document.getElementById("inputMessage").value = "";
  });
}

// ─────────────────────────────────────
// INIT
// ─────────────────────────────────────
async function init() {
  updateNavAuth();
  await renderFeatured();
  await renderCategories();
  await renderGallery();
  renderAbout();
  renderContact();
  initSearch();
  initContactForm();
  observeCards();
}

document.addEventListener("DOMContentLoaded", init);