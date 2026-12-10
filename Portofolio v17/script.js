// 1. Lien actif dans le menu
const page = location.pathname.split("/").pop() || "index.html";
document.querySelectorAll("nav a").forEach(a => { if (a.getAttribute("href") === page) a.classList.add("actif"); });

// 2. Apparition des blocs au scroll
const obs = new IntersectionObserver(items => {
  items.forEach(i => { if (i.isIntersecting) { i.target.classList.add("visible"); obs.unobserve(i.target); } });
}, { threshold: .15 });
document.querySelectorAll(".projet, main h2, table").forEach(el => { el.classList.add("cache"); obs.observe(el); });

// 3. Terminal interactif
const saisie = document.getElementById("saisie"), sortie = document.getElementById("sortie");
if (saisie) {
  const ecrire = (t, cl = "") => { sortie.innerHTML += `<div class="${cl}">${t}</div>`; sortie.scrollTop = sortie.scrollHeight; };
  const pages = { presentation: "presentation.html", epreuves: "epreuves.html", projets: "atelier.html", veille: "veille.html", contact: "contact.html" };
  // Calcul d'adresse réseau à partir d'une IP/CIDR
  const calcul = (arg) => {
    const m = /^(\d+)\.(\d+)\.(\d+)\.(\d+)\/(\d+)$/.exec(arg || "");
    if (!m || m.slice(1, 5).some(n => n > 255) || m[5] > 32) return "Usage : calcul 192.168.1.10/24";
    const ip = ((+m[1] << 24) | (+m[2] << 16) | (+m[3] << 8) | +m[4]) >>> 0, c = +m[5];
    const masque = c === 0 ? 0 : (0xFFFFFFFF << (32 - c)) >>> 0, reseau = (ip & masque) >>> 0, bc = (reseau | ~masque) >>> 0;
    const f = n => [n >>> 24, (n >>> 16) & 255, (n >>> 8) & 255, n & 255].join(".");
    return `Réseau    : <b>${f(reseau)}</b>\nMasque    : <b>${f(masque)}</b>\nBroadcast : <b>${f(bc)}</b>\nHôtes     : <b>${Math.max(0, 2 ** (32 - c) - 2)}</b>`;
  };
  const simples = {
    help: "Commandes : <b>apt install cv</b>, <b>ping &lt;hote&gt;</b>, <b>calcul &lt;IP/CIDR&gt;</b>, <b>presentation</b>, <b>network</b>, <b>system</b>, <b>project</b>, <b>contact</b>, <b>goto &lt;page&gt;</b>, <b>clear</b>",
    "cat cv.txt": "Subhan ILYAS\nBac général (physique-chimie, maths)\nDiplôme du PAREO, option sciences\nBTS SIO option SISR (en cours)\nObjectif : administrateur systèmes et réseaux",
    presentation: "Mon profil : goto presentation",
    network: "Mes projets réseau : goto projets",
    system: "Mes projets système : goto projets",
    project: "Mes projets : goto projets",
    contact: "subhan.ilyas@gmail.com"
  };
  const histo = []; let pos = 0;
  ecrire("Tapez 'help', 'apt install cv' ou 'cat cv.txt'.");
  const lancer = (v) => {
    const [cmd, arg] = [v.split(" ")[0], v.split(" ").slice(1).join(" ")];
    if (simples[v]) return ecrire(simples[v]);
    if (v === "clear") { sortie.innerHTML = ""; return; }
    if (v === "apt install cv") { ecrire("Lecture des listes de paquets... Fait"); return setTimeout(() => ecrire("cv.pdf prêt : <a href='cv.pdf'>ouvrir le CV</a>"), 700); }
    if (cmd === "calcul") return ecrire(calcul(arg));
    if (cmd === "ping") return ecrire(arg ? `PING ${arg} : 4 paquets transmis, 4 reçus, 0% de perte (simulation)` : "Usage : ping <hote>");
    if (cmd === "goto" && pages[arg]) { ecrire("Redirection..."); location.href = pages[arg]; return; }
    ecrire(`${v} : commande introuvable (essayez help)`);
  };
  saisie.addEventListener("keydown", e => {
    if (e.key === "Tab") {
      e.preventDefault();
      const tout = [...Object.keys(simples), "clear", "apt install cv", "calcul ", "ping ", ...Object.keys(pages).map(p => "goto " + p)];
      const m = tout.filter(c => c.startsWith(saisie.value));
      if (m.length === 1) saisie.value = m[0]; else if (m.length) ecrire(m.join("   "));
    } else if (e.key === "ArrowUp" && histo.length) { pos = Math.max(0, pos - 1); saisie.value = histo[pos]; }
    else if (e.key === "Enter") {
      const v = saisie.value.trim(); saisie.value = "";
      if (!v) return;
      histo.push(v); pos = histo.length;
      ecrire("subhan@sisr:~$ " + v, "cmd"); lancer(v);
    }
  });
  document.querySelector(".terminal").addEventListener("click", () => saisie.focus());
}

// 4. Rotation aléatoire des notes (effet "accroché à la main")
const maxRot = matchMedia("(max-width:700px)").matches ? .3 : .7;
document.querySelectorAll(".projet, .pense-bete, .polaroid").forEach(el => {
  el.style.setProperty("--rot", (Math.random() * 2 * maxRot - maxRot).toFixed(2) + "deg");
});
document.querySelectorAll(".chip").forEach(el => {
  el.style.setProperty("--rot", (Math.random() * .8 - .4).toFixed(2) + "deg");
});

// 5. Notes déroulantes (Entreprise & École) : clic ou clavier pour dérouler
document.querySelectorAll(".depliable").forEach(carte => {
  const basculer = () => {
    const ouvert = carte.classList.toggle("ouvert");
    carte.setAttribute("aria-expanded", ouvert ? "true" : "false");
  };
  carte.addEventListener("click", basculer);
  carte.addEventListener("keydown", e => {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); basculer(); }
  });
});

// 6. Images automatiques : dépose juste le fichier dans le dossier images/, il s'affiche tout seul
//    (logo-entreprise / logo-ecole / photo / schema — accepte png, jpg, jpeg et webp)
const EXT_IMAGES = ["png", "jpg", "jpeg", "webp"];
const chercheImage = (base, ok) => {
  const suivante = i => {
    if (i >= EXT_IMAGES.length) return;
    const test = new Image();
    test.onload = () => ok(`${base}.${EXT_IMAGES[i]}`);
    test.onerror = () => suivante(i + 1);
    test.src = `${base}.${EXT_IMAGES[i]}`;
  };
  suivante(0);
};
// logos des deux cadres (entreprise / école) — restent visibles même après déroulé
document.querySelectorAll(".cadre-logo[data-logo]").forEach(cadre => {
  chercheImage(`images/logo-${cadre.dataset.logo}`, src => {
    cadre.querySelector(".slot-logo").innerHTML = `<img src="${src}" alt="Logo de mon ${cadre.dataset.logo === "ecole" ? "école" : "entreprise"}">`;
    cadre.classList.add("charge");
  });
});
// photo du polaroid "about me"
const photoMoi = document.querySelector(".polaroid .photo");
if (photoMoi) chercheImage("images/photo", src => {
  photoMoi.innerHTML = `<img src="${src}" alt="Ma photo">`;
  photoMoi.style.filter = "none"; // la vraie photo reste en couleurs
});
// schémas des pages projets
document.querySelectorAll(".slot-schema[data-schema]").forEach(slot => {
  chercheImage(`images/${slot.dataset.schema}`, src => { slot.innerHTML = `<img src="${src}" alt="Schéma du projet">`; slot.classList.add("charge"); });
});
