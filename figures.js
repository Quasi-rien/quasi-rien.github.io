// Figures en pointillé fin, d’après l’imagerie médicale et la gravure. Une par page.
(() => {
  const c = document.querySelector("canvas");
  if (!c) return;
  const g = c.getContext("2d"), L = 600, H = 860;
    const style = getComputedStyle(document.body);
  const teintes = ["--trame","--accent"].map(v => style.getPropertyValue(v).trim());
  const {sin, cos, sqrt, abs, hypot, PI} = Math;
  // hasard reproductible : la figure reste la même d’une visite à l’autre
  let graine = 7;
  const h = (a=0,b=1) => a + (b-a) * ((graine = graine*16807 % 2147483647) / 2147483647);
  const P = [];
  const pt = (x,y,k=0) => P.push([x,y,k,h(0,7)]);
  const ligne = (n,f,flou=1,k=0) => { for (let i=0;i<n;i++) { const [x,y] = f(i/n); pt(x+h(-flou,flou), y+h(-flou,flou), k); } };
  const disque = (cx,cy,r,n,k=0) => { for (let i=0;i<n;i++) { const a=h(0,2*PI), d=sqrt(h())*r; pt(cx+cos(a)*d, cy+sin(a)*d, k); } };
  const forme = (cx,cy,rx,ry,a,ph=0) => { const r = 1 + .08*sin(3*a+ph) + .05*sin(7*a+ph*2); return [cx+cos(a)*rx*r, cy+sin(a)*ry*r]; };
  function branche(x,y,a,long,n) {
    if (n<1) return;
    const x2=x+cos(a)*long, y2=y+sin(a)*long, t=h(-18,18);
    ligne(long*n*.6, u => [x+(x2-x)*u+sin(u*PI)*t, y+(y2-y)*u], n*.8, n<3?1:0);
    branche(x2,y2,a-h(.25,.8),long*h(.7,.85),n-1);
    branche(x2,y2,a+h(.25,.8),long*h(.7,.85),n-1);
  }
  function cellules(n) { // coupe histologique
    for (let i=0;i<n;i++) {
      const [x,y] = forme(300,430,sqrt(h())*260,0,0), a=h(0,2*PI), d=sqrt(h());
      const cx=300+cos(a)*d*250, cy=430+sin(a)*d*370, r=h(3,9);
      disque(cx,cy,r*.6,14,i%4?0:1);
      ligne(16, u => forme(cx,cy,r*1.7,r*1.7,u*2*PI,i), .6);
    }
  }
  const motifs = {
    "accueil": () => { cellules(330);
      for (const [x,y,r] of [[230,300,38],[390,520,54],[330,170,22],[190,610,26]]) {
        for (const e of [1,1.18,1.45]) ligne(r*11*e, u => forme(x,y,r*e,r*e*.75,u*2*PI,x), 1.2, 1);
        disque(x,y,r*.55,r*12,1); } },
    "ecrits/cinema": () => { // coupe tomographique
      for (let i=1;i<22;i++) ligne(i*75, u => forme(300,430,i*12,i*16,u*2*PI,i*.22), i%5?.7:3, i%7?0:1);
      disque(245,400,34,700); disque(372,465,22,500,1); },
    "ecrits/histoire": () => { // os gravé, coupe en longueur
      for (let i=-24;i<=24;i++) ligne(520, u => { const y=60+u*740, l=60+95*(abs(u-.5)*2)**3;
        return [300+i/24*l+sin(u*9+i*.15)*9, y+abs(i)*1.6]; }, .6);
      for (let i=0;i<70;i++) { const x=h(245,355), y=h(180,690), r=h(3,15); ligne(r*9, u => forme(x,y,r*.6,r*1.7,u*2*PI,i), .5, i%5?0:1); disque(x,y,r*.5,r*6); } },
    "ecrits/litterature": () => { // drapé
      for (let i=0;i<48;i++) ligne(420, u => [60+i*10+sin(u*5+i*.19)*48*u+sin(u*13+i*.4)*9, 70+u*(640+70*sin(i*.31))], .5, i%12?0:1); },
    "decouvrir/radio": () => { // cochlée
      for (let j=0;j<9;j++) ligne(1100, u => { const a=u*7.2*PI, r=(14+u*255)*(1+(j-4)*.028); return [300+cos(a)*r, 430+sin(a)*r*1.12]; }, .7, j===4?1:0);
      ligne(330*14, u => { const i=(u*330|0)/330, a=i*7.2*PI, v=h(.89,1.11), r=(14+i*255)*v; return [300+cos(a)*r, 430+sin(a)*r*1.12]; }, .4); },
    "decouvrir/litterature": () => cellules(420),
    "decouvrir/arts-plastiques": () => { // planche d’insecte, symétrique
      for (const s of [-1,1]) {
        for (let i=0;i<11;i++) for (let j=-3;j<=3;j++)
          ligne(130, u => [300+s*(30+u*(120+110*sin(i*.4))), 180+i*47+j*u*9+sin(u*PI)*(-35+i*3)], .6);
        ligne(1400, u => [300+s*(14+34*sin(u*PI)**.7+sin(u*60)*3), 140+u*600], 1, 1); }
      for (let i=0;i<19;i++) ligne(150, u => forme(300,160+i*31,11,13,u*2*PI,i), .6);
      branche(300,130,-2.1,55,3); branche(300,130,-1.04,55,3); },
    "decouvrir/sciences-humaines": () => { branche(300,830,-PI/2,175,9); },
    "archives/scans": () => { // radiographie d’un thorax imaginaire
      for (const s of [-1,1]) for (let i=0;i<10;i++) for (let j=0;j<3;j++)
        ligne(260, u => [300+s*(22+sin(u*PI*.82)*(130+i*11-i*i*.6)), 130+i*58+j*6+u*u*105-sin(u*PI)*35], 3);
      for (let i=0;i<14;i++) disque(300,110+i*51,19,260);
      disque(345,500,75,1100,1); },
    "archives/traductions": () => { // deux lobes en miroir, dissemblables
      for (const s of [-1,1]) {
        for (let i=1;i<15;i++) ligne(i*55, u => forme(300+s*(20+i*7.6),430+i*3,i*8,i*(s<0?23:20),u*2*PI,s<0?1:2.4), .7, s<0?0:i%3===0);
        branche(300+s*25,330,s<0?2.5:.6,62,5); }
      ligne(500, u => [300,60+u*270], 6); }
  };
  (motifs[document.body.dataset.page] || motifs.accueil)();
  // Éclatement : la figure est brisée en lambeaux dispersés sur toute la fenêtre
  document.body.prepend(c); c.className = "fond";
  const sort = n => { const v = sin(n*127.1)*43758.5453; return v - Math.floor(v); }; // hasard fixe
  let W, Ht, Q;
  function eclater() {
    W = c.width = innerWidth; Ht = c.height = innerHeight; Q = [];
    const e = Math.max(Ht/760, .8);
    [[.72,.45,1.35,.25,0],[.18,.92,1,-1.2,40],[.97,.02,.8,2.4,90]].forEach(([px,py,z,rot,d], n) => {
      for (let i=0; i<P.length; i += n ? 2 : 1) {
        const [x,y,k,ph] = P[i];
        const id = d + Math.floor((x+sin(y/47)*45)/95)*31 + Math.floor((y+sin(x/59)*45)/120);
        if (sort(id+5) < .15) continue; // des manques
        const a = rot + (sort(id)-.5)*1.6, u = (x-300)*e*z, v = (y-430)*e*z;
        let X = px*W + u*cos(a) - v*sin(a) + (sort(id+1)-.5)*360;
        let Y = py*Ht + u*sin(a) + v*cos(a) + (sort(id+2)-.5)*260;
        if (sort(i+n*.3) < .07) { X += (sort(i+3)-.5)*380; Y += (sort(i+4)-.5)*380; } // poussière
        Q.push([X,Y,k,ph,id]);
      }
    });
  }
  const souris = {x:-999, y:-999};
  addEventListener("pointermove", ev => { souris.x = ev.clientX; souris.y = ev.clientY; });
  const calme = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let t = 0;
  function dessiner() {
    g.clearRect(0,0,W,Ht);
    for (const k of [0,1]) {
      g.fillStyle = teintes[k]; g.globalAlpha = k ? .8 : .55;
      for (const p of Q) {
        if (p[2] != k) continue;
        let x = p[0] + sin(t*.5+p[4])*14 + sin(t*3+p[3])*.6, y = p[1] + cos(t*.35+p[4]*1.7)*14;
        const dx=x-souris.x, dy=y-souris.y, d=hypot(dx,dy);
        if (d<80 && d>0) { x += dx/d*(80-d)*.6; y += dy/d*(80-d)*.6; }
        g.fillRect(x,y,1.3,1.3);
      }
    }
  }
  eclater(); dessiner();
  addEventListener("resize", () => { eclater(); dessiner(); });
  if (!calme) setInterval(() => { if (!document.hidden) { t += .05; dessiner(); } }, 70);
})();
