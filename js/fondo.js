/*
 * Fondo animado "remolino" (swirl) para Plataforma Académica CALO.
 * Inspirado en el efecto "Swirl" de Ambient Canvas Backgrounds de Codrops
 * (https://tympanus.net/Development/AmbientCanvasBackgrounds/, licencia MIT).
 * Implementación propia: partículas que siguen un campo de ruido simplex 3D,
 * con resplandor, en los colores verde y azul de la plataforma.
 */
(function(){
  'use strict';
  // ---- Ruido simplex 3D (algoritmo de Stefan Gustavson, dominio público) ----
  const grad = [[1,1,0],[-1,1,0],[1,-1,0],[-1,-1,0],[1,0,1],[-1,0,1],[1,0,-1],[-1,0,-1],[0,1,1],[0,-1,1],[0,1,-1],[0,-1,-1]];
  const perm = new Uint8Array(512);
  (function(){ const p = new Uint8Array(256); for(let i=0;i<256;i++) p[i]=i;
    for(let i=255;i>0;i--){ const r=Math.floor(Math.random()*(i+1)); const t=p[i]; p[i]=p[r]; p[r]=t; }
    for(let i=0;i<512;i++) perm[i]=p[i&255]; })();
  const F3=1/3, G3=1/6;
  function noise3(x,y,z){
    const s=(x+y+z)*F3, i=Math.floor(x+s), j=Math.floor(y+s), k=Math.floor(z+s);
    const t=(i+j+k)*G3, x0=x-(i-t), y0=y-(j-t), z0=z-(k-t);
    let i1,j1,k1,i2,j2,k2;
    if(x0>=y0){ if(y0>=z0){i1=1;j1=0;k1=0;i2=1;j2=1;k2=0;} else if(x0>=z0){i1=1;j1=0;k1=0;i2=1;j2=0;k2=1;} else {i1=0;j1=0;k1=1;i2=1;j2=0;k2=1;} }
    else { if(y0<z0){i1=0;j1=0;k1=1;i2=0;j2=1;k2=1;} else if(x0<z0){i1=0;j1=1;k1=0;i2=0;j2=1;k2=1;} else {i1=0;j1=1;k1=0;i2=1;j2=1;k2=0;} }
    const x1=x0-i1+G3, y1=y0-j1+G3, z1=z0-k1+G3, x2=x0-i2+2*G3, y2=y0-j2+2*G3, z2=z0-k2+2*G3, x3=x0-1+3*G3, y3=y0-1+3*G3, z3=z0-1+3*G3;
    const ii=i&255, jj=j&255, kk=k&255;
    function c(tt,gi,a,b,d){ if(tt<0) return 0; tt*=tt; const g=grad[gi]; return tt*tt*(g[0]*a+g[1]*b+g[2]*d); }
    const n0=c(.6-x0*x0-y0*y0-z0*z0, perm[ii+perm[jj+perm[kk]]]%12, x0,y0,z0);
    const n1=c(.6-x1*x1-y1*y1-z1*z1, perm[ii+i1+perm[jj+j1+perm[kk+k1]]]%12, x1,y1,z1);
    const n2=c(.6-x2*x2-y2*y2-z2*z2, perm[ii+i2+perm[jj+j2+perm[kk+k2]]]%12, x2,y2,z2);
    const n3=c(.6-x3*x3-y3*y3-z3*z3, perm[ii+1+perm[jj+1+perm[kk+1]]]%12, x3,y3,z3);
    return 32*(n0+n1+n2+n3);
  }

  // ---- Parámetros ----
  const TAU = Math.PI*2;
  const SCALE = 0.5;               // se dibuja a media resolución para ir fluido en celular
  const NOISE_STEPS = 8;
  const X_OFF = 0.00125, Y_OFF = 0.00125, Z_OFF = 0.00045;
  const BASE_TTL = 50, RANGE_TTL = 150;
  const BASE_SPEED = 0.1, RANGE_SPEED = 1.4;
  const BASE_RADIUS = 3.5, RANGE_RADIUS = 5;
  const BASE_HUE = 220, RANGE_HUE = 100; // de azul (220) a morado y magenta (320)
  const BG = '#0b0812';

  const view = document.createElement('canvas');
  view.className = 'fondo-swirl'; view.setAttribute('aria-hidden','true');
  document.body.prepend(view);
  const off = document.createElement('canvas');
  const ctxV = view.getContext('2d'), ctxO = off.getContext('2d');
  let W=0, H=0, tick=0, particles=[], count=0, cx=0, cy=0;
  const rnd = n => n*Math.random();
  const lerp = (a,b,t) => (1-t)*a + t*b;
  const fade = (t,m) => { const h=.5*m; return Math.abs((t+h)%m - h)/h; };

  function resize(){
    W = Math.max(1, Math.floor(window.innerWidth*SCALE));
    H = Math.max(1, Math.floor(window.innerHeight*SCALE));
    view.width = off.width = W; view.height = off.height = H;
    cx = W/2; cy = H/2;
    count = Math.round(Math.min(900, Math.max(300, (window.innerWidth*window.innerHeight)/1700)));
    particles = Array.from({length:count}, () => make({}));
  }
  function make(p){
    p.x = rnd(W); p.y = cy + (Math.random()*2-1)*H*0.32;
    p.vx = 0; p.vy = 0; p.life = 0;
    p.ttl = BASE_TTL + rnd(RANGE_TTL);
    p.speed = BASE_SPEED + rnd(RANGE_SPEED);
    p.r = (BASE_RADIUS + rnd(RANGE_RADIUS))*SCALE;
    p.hue = BASE_HUE + rnd(RANGE_HUE);
    return p;
  }
  function step(){
    tick++;
    // desvanece el cuadro anterior para dejar estelas de remolino
    ctxO.clearRect(0,0,W,H);  // puntos sueltos, sin estela
    ctxO.lineCap = 'round';
    for(const p of particles){
      const n = noise3(p.x/SCALE*X_OFF, p.y/SCALE*Y_OFF, tick*Z_OFF)*NOISE_STEPS*TAU;
      // giro alrededor del centro de la pantalla + turbulencia del ruido = remolino
      const dx = p.x - cx, dy = p.y - cy;
      const t = Math.atan2(dy, dx) + Math.PI/2 + 0.25;
      p.vx = lerp(p.vx, Math.cos(n)*0.85 + Math.cos(t)*0.25, .5);
      p.vy = lerp(p.vy, Math.sin(n)*0.85 + Math.sin(t)*0.25, .5);
      const x2 = p.x + p.vx*p.speed*SCALE*2, y2 = p.y + p.vy*p.speed*SCALE*2;
      ctxO.lineWidth = p.r;
      ctxO.strokeStyle = `hsla(${p.hue},85%,55%,${fade(p.life,p.ttl)})`;
      ctxO.beginPath(); ctxO.moveTo(p.x,p.y); ctxO.lineTo(x2,y2); ctxO.stroke();
      p.x = x2; p.y = y2; p.life++;
      if(p.x<0 || p.x>W || p.y<0 || p.y>H || p.life>p.ttl) make(p);
    }
    ctxV.globalCompositeOperation = 'source-over';
    ctxV.fillStyle = BG; ctxV.fillRect(0,0,W,H);
    ctxV.globalCompositeOperation = 'lighter';
    ctxV.filter = 'blur(4px) brightness(120%)'; ctxV.drawImage(off,0,0);
    ctxV.filter = 'blur(1px)'; ctxV.drawImage(off,0,0);
    ctxV.filter = 'none'; ctxV.globalAlpha = 0.7; ctxV.drawImage(off,0,0); ctxV.globalAlpha = 1;
  }

  // La animación siempre corre (no se detiene). Si requestAnimationFrame
  // no avanza (por ejemplo, dentro de un marco embebido), se usa un temporizador.
  let raf = 0, timer = 0, lastTick = -1;
  function loop(){ step(); raf = requestAnimationFrame(loop); }
  function start(){ if(!raf) raf = requestAnimationFrame(loop); }
  resize();
  step();
  start();
  setInterval(() => {
    if(tick === lastTick){
      if(!timer){ cancelAnimationFrame(raf); raf = 0; timer = setInterval(step, 33); }
    }
    lastTick = tick;
  }, 1000);
  let rt; window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(resize, 200); });
  document.addEventListener('visibilitychange', () => { if(!document.hidden && !timer) start(); });
})();
