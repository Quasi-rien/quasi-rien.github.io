// Une coupe de tissu envahie par une tumeur : des cellules faites de points, un front irrégulier qui avance,
// un cœur qui se nécrose, quelques vaisseaux. Puis la tumeur reflue et recommence.
(() => {
  const c = document.querySelector("canvas");
  if (!c) return;
  document.body.prepend(c); c.className = "fond";
  const g = c.getContext("2d"), style = getComputedStyle(document.body);
  const rgb = v => { const n = parseInt(style.getPropertyValue(v).trim().slice(1), 16); return (n>>16) | (n&0xff00) | ((n&255)<<16); };
  const trame = rgb("--trame"), accent = rgb("--accent");
  const {sin, cos, sqrt, floor, min, max, hypot, PI} = Math;

  // ===== RÉGLAGES (une ligne = un réglage) =====
  const MAILLE = 11;       // taille des cellules : plus petit = plus dense
  const POINTS = 13;       // points par cellule envahie
  const CROISSANCE = .9;   // vitesse d’avancée de la tumeur
  const OPACITE = 1;       // de 0 (invisible) à 1

  let graine = [...document.body.dataset.page].reduce((s,x) => (s*31 + x.charCodeAt(0)) % 99991, 7);
  const h = (a=0,b=1) => a + (b-a) * ((graine = graine*16807 % 2147483647) / 2147483647);
  // bruit lisse à plusieurs échelles : il donne au front ses digitations
  const alea = (x,y) => { const s = sin(x*127.1+y*311.7)*43758.5453; return s - floor(s); };
  const bruit = (x,y) => { const i=floor(x), j=floor(y); let a=x-i, b=y-j; a*=a*(3-2*a); b*=b*(3-2*b);
    return (alea(i,j)*(1-a)+alea(i+1,j)*a)*(1-b) + (alea(i,j+1)*(1-a)+alea(i+1,j+1)*a)*b; };
  const fractal = (x,y) => bruit(x/190,y/190)*.55 + bruit(x/63,y/63)*.3 + bruit(x/21,y/21)*.15;

  let W, H, n, X, Y, DX, DY, T, R, image, pixels, foyers, vaisseaux, front = 0, sens = 1, fin = 0, t = 0;
  const arrivee = (x,y) => { let d = 1e9; for (const f of foyers) d = min(d, hypot(x-f.x, y-f.y) + f.t); return d + (fractal(x,y)-.5)*430; };

  function construire() {
    W = c.width = innerWidth; H = c.height = innerHeight;
    image = g.createImageData(W,H); pixels = new Uint32Array(image.data.buffer);
    foyers = [{x:W*.78, y:H*.28, t:0}, {x:W*.3, y:H*.85, t:120}, {x:W*.95, y:H*.9, t:200}];
    vaisseaux = Array.from({length:16}, () => ({x:h(0,W), y:h(0,H), r:h(9,34), a:h(0,PI)}));
    const x=[], y=[], rang=[];
    const semer = (a,b,k) => { x.push(a); y.push(b); rang.push(k); };
    for (let j=0;j<H/MAILLE;j++) for (let i=0;i<W/MAILLE;i++) {
      const cx = (i + (j%2)*.5 + h(-.35,.35))*MAILLE, cy = (j + h(-.35,.35))*MAILLE;
      if (vaisseaux.some(v => hypot(cx-v.x,cy-v.y) < v.r+4)) continue;
      const rayon = h(2,MAILLE*.62), allonge = h(.6,1.5);
      for (let k=0;k<POINTS;k++) { const a=h(0,2*PI), d=sqrt(h())*rayon; semer(cx+cos(a)*d*allonge, cy+sin(a)*d/allonge, k); }
    }
    for (const v of vaisseaux) for (let k=0;k<v.r*22;k++) { // paroi épaisse et globules
      const a=h(0,2*PI), paroi = k%4, d = paroi ? v.r*h(.92,1.3) : v.r*sqrt(h())*.6;
      semer(v.x+cos(a)*d*1.3*cos(v.a)-sin(a)*d*sin(v.a), v.y+cos(a)*d*1.3*sin(v.a)+sin(a)*d*cos(v.a), paroi ? 0 : -1);
    }
    n = x.length; X = Float32Array.from(x); Y = Float32Array.from(y); R = Int8Array.from(rang);
    DX = new Float32Array(n); DY = new Float32Array(n); T = new Float32Array(n);
    let grand = 0;
    for (let i=0;i<n;i++) { T[i] = arrivee(X[i],Y[i]); grand = max(grand,T[i]); }
    fin = grand*.85; if (!front) front = fin*.45;
  }

  const souris = {x:-999, y:-999};
  function dessiner() {
    pixels.fill(0);
    const a1 = (255*OPACITE)|0;
    for (let i=0;i<n;i++) {
      const age = front - T[i], k = R[i];
      let couleur = trame, alpha = .75, gros = false, x = X[i], y = Y[i];
      if (k<0) { couleur = accent; alpha = .9; gros = true; }
      else if (age<0) { if (k>2) continue; alpha = .3; }                  // tissu sain
      else if (age<70) { couleur = accent; alpha = .95; gros = k%3===0;    // front qui prolifère
        x += sin(t*4+i)*1.6; y += cos(t*3+i*1.7)*1.6; }
      else if (age<330) { if (k%5===0) couleur = accent; gros = k%4===0;   // masse tumorale
        x += sin(t+Y[i]/40)*2; y += cos(t+X[i]/40)*2; }
      else { if (bruit(X[i]/38,Y[i]/38) > .46 && k>1) continue; alpha = .5; } // nécrose
      // la souris écarte les points, qui reviennent ensuite à leur place
      const ex = x+DX[i]-souris.x, ey = y+DY[i]-souris.y, d2 = ex*ex+ey*ey;
      if (d2<12100 && d2>1) { const d=sqrt(d2), f=(1-d/110)*9; DX[i] += ex/d*f - ey/d*f*.35; DY[i] += ey/d*f + ex/d*f*.35; }
      DX[i] *= .9; DY[i] *= .9;
      const px = (x+DX[i])|0, py = (y+DY[i])|0;
      if (px<0 || py<0 || px>=W-1 || py>=H-1) continue;
      const v = (((alpha*a1)<<24) | couleur) >>> 0, o = py*W+px;
      pixels[o] = v; pixels[o+1] = v;
      if (gros) { pixels[o+W] = v; pixels[o+W+1] = v; }
    }
    g.putImageData(image,0,0);
  }
  function evoluer() {
    t += .06; front += sens*CROISSANCE;
    if (front>fin) sens = -1; else if (front<fin*.2) sens = 1;
    dessiner();
  }
  addEventListener("pointermove", e => { souris.x=e.clientX; souris.y=e.clientY; });
  document.documentElement.addEventListener("pointerleave", () => { souris.x = souris.y = -999; });
  addEventListener("click", e => { if (e.target.closest("a,button")) return; // métastase
    foyers.push({x:e.clientX, y:e.clientY, t:front-40}); for (let i=0;i<n;i++) T[i] = arrivee(X[i],Y[i]); });
  addEventListener("resize", () => { construire(); dessiner(); });
  construire(); dessiner();
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
    let avant = 0;
    const boucle = m => { if (m-avant>40) { avant=m; evoluer(); } requestAnimationFrame(boucle); };
    requestAnimationFrame(boucle);
  }
})();
