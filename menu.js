// Menu, pied de page et listes : écrits une seule fois pour tout le site
const MENU = [
  ["Mes écrits", [["Cinéma","ecrits/cinema"],["Histoire","ecrits/histoire"],["Littérature","ecrits/litterature"]]],
  ["Découvrir", [["Radio","decouvrir/radio"],["Littérature","decouvrir/litterature"],["Arts plastiques","decouvrir/arts-plastiques"],["Sciences humaines","decouvrir/sciences-humaines"]]],
  ["Archives", [["Scans","archives/scans"],["Traductions","archives/traductions"]]]
];
const racine = document.body.dataset.root || "";
const page = document.body.dataset.page;

const barre = document.createElement("nav");
barre.className = "barre";
barre.innerHTML = `<a class="signe" href="${racine}index.html" aria-label="Accueil">⁂</a>` +
  MENU.map(([nom, liens]) => {
    const ouvert = liens.some(l => l[1] === page);
    return `<div class="rubrique"><button aria-expanded="${ouvert}">${nom}<span>${ouvert ? "▴" : "▾"}</span></button><ul ${ouvert ? "" : "hidden"}>` +
      liens.map(([t, id]) => `<li><a href="${racine}${id}.html" ${id === page ? 'aria-current="page"' : ""}>${t}</a></li>`).join("") + "</ul></div>";
  }).join("") + '<button class="pause">Arrêter le mouvement</button>';
document.body.prepend(barre);

const boutons = barre.querySelectorAll(".rubrique > button");
function regler(b, ouvert) {
  b.setAttribute("aria-expanded", ouvert);
  b.lastChild.textContent = ouvert ? "▴" : "▾";
  b.nextElementSibling.hidden = !ouvert;
}
boutons.forEach(b => b.onclick = () => {
  const ouvrir = b.getAttribute("aria-expanded") !== "true";
  boutons.forEach(autre => regler(autre, false));
  regler(b, ouvrir);
});

document.querySelectorAll("[data-liste]").forEach(ul => {
  const f = ul.dataset.liste;
  const textes = CONTENUS.filter(c => c.rubrique.startsWith(f)).slice(0, f.includes("/") ? 999 : 5);
  ul.innerHTML = textes.length
    ? textes.map(c => `<li><a href="${racine}${c.lien}">${c.titre}</a><small>${c.date}</small></li>`).join("")
    : "<li>Rien encore, cela vient.</li>";
});

document.querySelector("main").insertAdjacentHTML("beforeend",
  `<footer><p>Dernière mise à jour : ${MISE_A_JOUR}</p><p>Contact : à compléter</p><p>Tous droits de traduction, de reproduction et d’adaptation réservés pour tous les pays, y compris la Chine.</p></footer>`);
