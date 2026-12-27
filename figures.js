// Des particules dans un fluide, parmi lesquelles circule une contagion. Aucune ligne n’est tracée :
// ce qu’on voit comme des filaments est le sillage des points, qui s’efface progressivement.
(() => {
  const c = document.querySelector("canvas");
  if (!c) return;
  document.body.prepend(c); c.className = "fond";
  const g = c.getContext("2d"), style = getComputedStyle(document.body);
  const [trame, accent] = ["--trame","--accent"].map(v => style.getPropertyValue(v).trim());
  const {sin, cos, exp, hypot, min, floor, random, PI} = Math;

  // ===== RÉGLAGES =====
  const DENSITE = 190;      // plus petit = plus de points
  const TRAINEE = .11;      // plus petit = sillages plus longs
  const CONTAGION = .16;    // probabilité de transmission
  const FORCE_SOURIS = 2.4; // puissance du remous créé par la souris

  // chaque page a son propre écoulement
  let graine = [...document.body.dataset.page].reduce((s,x) => (s*31 + x.charCodeAt(0)) % 99991, 7);
  const h = (a=0,b=1) => a + (b-a) * ((graine = graine*16807 % 2147483647) / 2147483647);
  const ondes = Array.from({length:6}, (_,i) => ({ a: h(0,2*PI), k: 2*PI/(520/(1+i*.7)), p: h(0,2*PI), w: h(-.006,.006), f: .75/(1+i*.3) }));
  const tourbillons = Array.from({length:5}, () => ({ x: h(), y: h(), r: h(70,220), s: h()<.5 ? -1 : 1 }));
  let W, H, P = [], t = 0;

  function construire() {
    W = c.width = innerWidth; H = c.height = innerHeight;
    P = Array.from({length: min(14000, floor(W*H/DENSITE))}, () => ({x:random()*W, y:random()*H, u:0, v:0, e:0, d:0, m:.04+random()*.16}));
    for (let i=0;i<5;i++) foyer(random()*W, random()*H);
  }
  function foyer(x,y) { for (const p of P) if (hypot(p.x-x,p.y-y)<28) { p.e=1; p.d=0; } }

  // vitesse du fluide en un point : un écoulement sans source ni puits, donc sans cassure
  function courant(x,y) {
    let u=0, v=0;
    for (const o of ondes) { const dx=cos(o.a), dy=sin(o.a), q=cos((x*dx+y*dy)*o.k + o.p + t*o.w + sin((x*dy-y*dx)*o.k*.6)*1.3)*o.f; u+=dy*q; v-=dx*q; }
    for (const b of tourbillons) { const dx=x-b.x*W, dy=y-b.y*H, q=b.s*exp(-(dx*dx+dy*dy)/(2*b.r*b.r))*2.2/b.r; u-=dy*q; v+=dx*q; }
    return [u,v];
  }

  const souris = {x:-999, y:-999, u:0, v:0};
  function avancer() {
    t++;
    for (const p of P) {
      const [u,v] = courant(p.x,p.y);
      p.u += (u-p.u)*p.m; p.v += (v-p.v)*p.m;   // inertie : les points s’amassent par endroits
      const dx=p.x-souris.x, dy=p.y-souris.y, d=hypot(dx,dy);
      if (d<170 && d>1) { const f=(1-d/170)**2;   // remous : poussée, rotation et entraînement
        p.u += (dx/d*.5 - dy/d)*f*FORCE_SOURIS*.5 + souris.u*f*.02;
        p.v += (dy/d*.5 + dx/d)*f*FORCE_SOURIS*.5 + souris.v*f*.02; }
      p.x += p.u + random()*.3-.15; p.y += p.v + random()*.3-.15;
      if (p.x<-20) p.x+=W+40; else if (p.x>W+20) p.x-=W+40;
      if (p.y<-20) p.y+=H+40; else if (p.y>H+20) p.y-=H+40;
    }
    souris.u *= .85; souris.v *= .85;
    if (t%7===0) contagion();
  }
  function contagion() { // on ne contamine que ce qu’on touche
    const cases = new Set(), cle = p => floor(p.x/11)+","+floor(p.y/11);
    let malades = 0;
    for (const p of P) if (p.e===1) { cases.add(cle(p)); malades++; }
    for (const p of P) {
      p.d++;
      if (p.e===0 && random()<CONTAGION && cases.has(cle(p))) { p.e=1; p.d=0; }
      else if (p.e===1 && p.d>16) { p.e=2; p.d=0; }
      else if (p.e===2 && p.d>55) p.e=0;
    }
    if (malades<20) foyer(random()*W, random()*H);
  }
  function dessiner() {
    g.globalCompositeOperation = "destination-out";
    g.globalAlpha = TRAINEE; g.fillRect(0,0,W,H);
    g.globalCompositeOperation = "source-over";
    for (const e of [0,2,1]) {
      g.fillStyle = e===1 ? accent : trame; g.globalAlpha = e===1 ? .9 : e===2 ? .3 : .55;
      const s = e===1 ? 1.9 : 1.2;
      for (const p of P) if (p.e===e) g.fillRect(p.x,p.y,s,s);
    }
  }
  const image = () => { avancer(); dessiner(); };
  const amorcer = () => { construire(); for (let i=0;i<70;i++) image(); };
  addEventListener("pointermove", e => { if (souris.x>-999) { souris.u=e.clientX-souris.x; souris.v=e.clientY-souris.y; } souris.x=e.clientX; souris.y=e.clientY; });
  document.documentElement.addEventListener("pointerleave", () => { souris.x = souris.y = -999; });
  addEventListener("click", e => { if (!e.target.closest("a,button")) foyer(e.clientX, e.clientY); });
  addEventListener("resize", amorcer);
  amorcer();
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
    let avant = 0;
    const boucle = n => { if (n-avant>32) { avant=n; image(); } requestAnimationFrame(boucle); };
    requestAnimationFrame(boucle);
  }
})();
