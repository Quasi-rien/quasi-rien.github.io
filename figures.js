// Un réseau de contacts où circule une épidémie (modèle SIR : sain, infecté, remis, puis de nouveau exposé)
(() => {
  const c = document.querySelector("canvas");
  if (!c) return;
  document.body.prepend(c); c.className = "fond";
  const g = c.getContext("2d"), style = getComputedStyle(document.body);
  const [trame, accent] = ["--trame","--accent"].map(v => style.getPropertyValue(v).trim());
  const {sin, cos, hypot, max, min, floor, ceil, PI} = Math;

  // ===== RÉGLAGES =====
  const DENSITE = 2100;     // plus petit = plus de nœuds
  const CONTAGION = .2;     // probabilité de transmission à chaque pas
  const VITESSE = 420;      // durée d’un pas, en millisecondes

  let graine = 11;
  const h = (a=0,b=1) => a + (b-a) * ((graine = graine*16807 % 2147483647) / 2147483647);
  // la forme du réseau change selon la page
  const formes = {"accueil":"foyers","ecrits/cinema":"grille","ecrits/histoire":"strates","ecrits/litterature":"arbre",
    "decouvrir/radio":"ondes","decouvrir/litterature":"foyers","decouvrir/arts-plastiques":"miroir",
    "decouvrir/sciences-humaines":"arbre","archives/scans":"grille","archives/traductions":"miroir"};
  const forme = formes[document.body.dataset.page] || "foyers";
  let W, H, N = [], A = [], F = [];

  function construire() {
    W = c.width = innerWidth; H = c.height = innerHeight; N = []; A = []; F = []; graine = 11;
    const total = min(1100, floor(W*H/DENSITE));
    const centres = Array.from({length:11}, () => [h(0,W), h(0,H), h(60,230)]);
    const noeud = (x,y) => N.push({x, y, e:0, d:0, v:[], ph:h(0,7)});
    for (let i=0;i<total;i++) {
      if (forme === "grille") { const q = ceil(Math.sqrt(total*W/H)); noeud((i%q)*W/q + h(-9,9) + (floor(i/q)%2)*18, floor(i/q)*H*q/total + h(-9,9)); }
      else if (forme === "strates") { const x = h(-40,W+40), s = floor(h(0,11)); noeud(x, s*H/10 + sin(x/130+s)*45 + h(-14,14)); }
      else if (forme === "ondes") { const a = h(0,2*PI), r = (floor(h(1,13))*H/13) + h(-8,8); noeud(W*.68+cos(a)*r*1.3, H*.5+sin(a)*r); }
      else if (forme === "arbre" && i>5) { // attachement préférentiel : les nœuds reliés attirent les suivants
        let p = N[floor(h()**1.6*i)]; const a = h(0,2*PI), l = h(14,75);
        noeud(max(-30,min(W+30,p.x+cos(a)*l)), max(-30,min(H+30,p.y+sin(a)*l))); }
      else if (forme === "miroir") { if (i%2) continue; const m = centres[i%7], x = h()<.7 ? m[0]/2+h(-m[2],m[2]) : h(0,W/2), y = m[1]+h(-m[2],m[2]);
        noeud(x,y); noeud(W-x+h(-12,12), y+h(-12,12)); }
      else { const m = centres[floor(h(0,11))], a = h(0,2*PI), r = h()**1.7*m[2]*1.5;
        h()<.72 ? noeud(m[0]+cos(a)*r, m[1]+sin(a)*r) : noeud(h(0,W), h(0,H)); }
    }
    // chaque nœud est relié à ses plus proches voisins, plus quelques liens lointains
    N.forEach((n,i) => {
      const proches = N.map((m,j) => [hypot(m.x-n.x, m.y-n.y), j]).filter(p => p[1]!==i).sort((a,b) => a[0]-b[0]).slice(0,3);
      if (h()<.012) proches.push([0, floor(h(0,N.length))]);
      proches.forEach(([,j]) => { if (n.v.includes(j) || j===i) return; n.v.push(j); N[j].v.push(i); A.push([i,j]); });
      if (h()<.17 && proches.length>2) { // facettes anguleuses
        const b = N[proches[0][1]], d = N[proches[2][1]], pts = [];
        for (let k=0;k<55;k++) { let u=h(), v=h(); if (u+v>1) { u=1-u; v=1-v; } pts.push([u,v]); }
        F.push([n,b,d,pts]);
      }
    });
    foyer(W*.75, H*.3); foyer(W*.3, H*.75);
    for (let i=0;i<9;i++) propager();
  }
  function foyer(x,y) {
    let p = N[0]; for (const n of N) if (hypot(n.x-x,n.y-y) < hypot(p.x-x,p.y-y)) p = n;
    p.e = 1; p.d = 0; p.v.forEach(j => { N[j].e = 1; N[j].d = 0; });
  }
  function propager() {
    const nouveaux = [];
    for (const n of N) {
      n.d++;
      if (n.e===1) { n.v.forEach(j => { if (!N[j].e && h()<CONTAGION) nouveaux.push(N[j]); }); if (n.d>5) { n.e=2; n.d=0; } }
      else if (n.e===2 && n.d>28) n.e=0;
    }
    nouveaux.forEach(n => { n.e=1; n.d=0; });
    if (!N.some(n => n.e===1)) foyer(h(0,W), h(0,H));
  }

  const souris = {x:-999, y:-999};
  let t = 0;
  function place(n) {
    let x = n.x + sin(t+n.ph)*3, y = n.y + cos(t*.8+n.ph*2)*3;
    const dx=x-souris.x, dy=y-souris.y, d=hypot(dx,dy);
    if (d<110 && d>0) { x += dx/d*(110-d)*.5; y += dy/d*(110-d)*.5; }
    n.X = x; n.Y = y;
  }
  const point = (x,y,s=1.2) => g.fillRect(x,y,s,s);
  const teinte = (e) => { g.fillStyle = e===1 ? accent : trame; g.globalAlpha = e===1 ? .9 : e===2 ? .7 : .38; };
  function dessiner() {
    g.clearRect(0,0,W,H);
    N.forEach(place);
    for (const [a,b,d,pts] of F) {
      teinte(a.e);
      for (const [u,v] of pts) point(a.X+(b.X-a.X)*u+(d.X-a.X)*v, a.Y+(b.Y-a.Y)*u+(d.Y-a.Y)*v);
    }
    for (const [i,j] of A) {
      const a=N[i], b=N[j], e = a.e===1||b.e===1 ? 1 : a.e===2&&b.e===2 ? 2 : 0;
      const l = hypot(b.X-a.X, b.Y-a.Y), pas = e===1 ? 2.6 : e===2 ? 7 : 4;
      teinte(e);
      for (let s=0;s<l;s+=pas) point(a.X+(b.X-a.X)*s/l, a.Y+(b.Y-a.Y)*s/l);
    }
    for (const n of N) {
      teinte(n.e);
      for (let k=-4;k<=4;k+=2) { point(n.X+k, n.Y, 1.6); point(n.X, n.Y+k, 1.6); }
      if (n.e===1) for (let s=0;s<7;s++) { // pointes autour d’un nœud infecté
        const a = n.ph + s*2*PI/7, l = 9 + ((s*5+n.d*3)%11)*1.6;
        for (let r=6;r<l;r+=2.2) point(n.X+cos(a)*r, n.Y+sin(a)*r);
      }
    }
  }
  addEventListener("pointermove", e => { souris.x=e.clientX; souris.y=e.clientY; });
  addEventListener("click", e => { if (!e.target.closest("a,button")) foyer(e.clientX, e.clientY); });
  addEventListener("resize", () => { construire(); dessiner(); });
  construire(); dessiner();
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
    setInterval(() => { if (!document.hidden) { t += .06; dessiner(); } }, 90);
    setInterval(() => { if (!document.hidden) propager(); }, VITESSE);
  }
})();
