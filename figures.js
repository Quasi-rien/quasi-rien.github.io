// Figures tramées : chaque page a son motif, dessiné point par point
(() => {
  const c = document.querySelector("canvas");
  if (!c) return;
  const x2 = c.getContext("2d"), L = 143, H = 207;
  c.width = L; c.height = H;
  const style = getComputedStyle(document.body);
  const [trame, accent, texte] = ["--trame","--accent","--texte"].map(v => style.getPropertyValue(v).trim());
  const bayer = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
  const {sin, cos, abs, hypot, floor, atan2} = Math;
  const d = (x,y,a,b) => hypot(x-a, y-b);
  // chaque motif répond : quelle densité de points (0 à 1) à cet endroit, à cet instant ?
  const motifs = {
    "accueil": (x,y,t) => { for (let i=0;i<6;i++) if (d(x,y,72+cos(t/2+i)*(8+i*4), 80+sin(t/2+i*1.7)*(6+i*3)) < 18-i*2) return [i%3 ? 0 : .35, 1];
      return abs(x-72)/55+abs(y-105)/100 < 1 ? [x > 72+sin(t/3)*30 ? .75 : y < 105 ? .15 : .4, 0] : [0,0]; },
    "ecrits/cinema": (x,y,t) => [abs(y-60-(x-10)*.25*sin(t/3)) < x*.45 ? .15+x/220+sin(t*9)*.04 : 0, x>100?1:0],
    "ecrits/histoire": (x,y,t) => { const s = floor((y+sin(x/18+t/6)*7)/23); return [y>30 ? .12+(s*37%9)/12 : 0, s%4===0?1:0]; },
    "ecrits/litterature": (x,y,t) => [y%14<5 && x>12 && x<131 && sin(x/3+y)+sin(x/7-t+y*3)>-.3 ? .8 : 0, floor(y/14)===floor(t*2)%14?1:0],
    "decouvrir/radio": (x,y,t) => { const r = d(x,y,72,104); return [sin(r/4-t*2)>.4 ? 1-r/120 : 0, r<14?1:0]; },
    "decouvrir/litterature": (x,y,t) => { for (let i=0;i<5;i++) if (abs(x-35-i*19-sin(t/2+i)*9)<17 && abs(y-45-i*29-cos(t/3+i)*7)<23) return [.2+i*.15, i===2?1:0]; return [0,0]; },
    "decouvrir/arts-plastiques": (x,y,t,m) => { const a = atan2(y-m.y, x-m.x)+t/5, r = d(x,y,m.x,m.y); return [r<45+18*cos(a*5) ? (floor(a*2.4+20)%2 ? .8 : .3) : 0, r<20?1:0]; },
    "decouvrir/sciences-humaines": (x,y,t) => { const u = abs(sin(x/13+sin(y/29+t/4)*2)), v = abs(sin(y/13+cos(x/23-t/5)*2)); return [u<.15||v<.15 ? .55 : u+v<.7 ? 1 : 0, u+v<.7?1:0]; },
    "archives/scans": (x,y,t) => { const b = (t*25)%H, on = abs(y-b)<3; return [x>20&&x<123&&y>20&&y<187 ? (on ? 1 : y%9<4 ? .5 : .1) : on?.3:0, on?1:0]; },
    "archives/traductions": (x,y,t) => { const g = x<72, q = g ? x : 143-x; return [d(q,y,38,100+(g?sin(t):cos(t*.8))*12) < 30 ? (g?.75:.35) : 0, g?0:1]; }
  };
  const motif = motifs[document.body.dataset.page] || motifs.accueil;
  const souris = {x:72, y:100};
  c.onpointermove = e => { const r = c.getBoundingClientRect(); souris.x = (e.clientX-r.left)*L/r.width; souris.y = (e.clientY-r.top)*H/r.height; };
  let actif = !matchMedia("(prefers-reduced-motion: reduce)").matches, t = 1;
  function dessiner() {
    x2.clearRect(0,0,L,H);
    for (let y=0;y<H;y++) for (let x=0;x<L;x++) {
      const [v,k] = motif(x,y,t,souris);
      const plein = v > (bayer[(y%4)*4+x%4]+.5)/16;
      if (plein) { x2.fillStyle = k ? accent : trame; x2.fillRect(x,y,1,1); }
      else if (d(x,y,souris.x,souris.y)<12 && x%3===0 && y%3===0) { x2.fillStyle = texte; x2.fillRect(x,y,1,1); }
    }
  }
  const pause = document.querySelector(".pause");
  const nommer = () => pause.textContent = actif ? "Arrêter le mouvement" : "Relancer le mouvement";
  pause.onclick = () => { actif = !actif; nommer(); };
  nommer(); dessiner();
  setInterval(() => { if (actif && !document.hidden) { t += .08; dessiner(); } }, 80);
})();
