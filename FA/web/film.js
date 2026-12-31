/* FA.  —  One exposed frame, pulled vertically through the film gate.
   The strip is painted once. Only its transform moves during transport. */
(() => {
  'use strict';
  let active;
  const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x));

  function expose(frame) {
    const strip = document.createElement('canvas');
    const w = innerWidth, h = innerHeight;
    const margin = clamp(.105 * h, 36, 122);
    const base = margin + h;
    const height = Math.ceil(base + margin * 1.8);
    // Control GPU memory on large/high-density displays.
    const scale = Math.min(devicePixelRatio || 1, 2, Math.sqrt(3600000 / (w * height)));
    strip.width = Math.ceil(w * scale);
    strip.height = Math.ceil(height * scale);
    const ctx = strip.getContext('2d');
    if (!ctx) return null;
    ctx.scale(strip.width / w, strip.height / height);
    strip.setAttribute('aria-hidden','true');
    strip.className = 'fa-film-strip';
    strip.style.cssText = 'position:fixed;inset:0 auto auto 0;pointer-events:none;z-index:2147483645;max-width:none;display:block;will-change:transform;width:'+w+'px;height:'+height+'px;transform:translate3d(0,100vh,0)';
    const rail = clamp(Math.min(w * .065, h * .069), 27, 62);
    const index = ((Math.trunc(+frame) || 1) % 1000 + 1000) % 1000;
    const n = String(index).padStart(2,'0');
    let seed = 711 + index;
    const rand = () => (seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 4294967296;
    // A shared fracture line keeps the emulsion, folded paper and fibre edge aligned.
    const edge = [];
    let waviness = 0;
    for (let x = -2; x <= w + 4; x += .85 + rand() * 2.5) {
      waviness = .925 * waviness + (rand() - .5) * 3.3;
      edge.push([x,base + margin * (.535 + .83 * x / w + .05 * Math.sin(x*.023)) + waviness + rand()*2.5]);
    }
    const outline = (offset, curl=0) => {
      const p = new Path2D();
      p.moveTo(w+4,-1);
      p.lineTo(-4,margin*.33);
      for(const [x,y] of edge) p.lineTo(x,y-offset-curl*(.5+.5*Math.sin(2.6 + x/w*5)));
      p.closePath();
      return p;
    };
    const fill = (p,c) => {ctx.fillStyle=c;ctx.fill(p)};
    const rect = (x,y,a,b,c) => {ctx.fillStyle=c;ctx.fillRect(x,y,a,b)};
    const round = (x,y,a,b,r,c) => {
      const p = new Path2D();
      p.roundRect(x,y,a,b,r);
      fill(p,c);
    };
    const glow = (x,y,rx,ry,stops) => {
      ctx.save();
      ctx.translate(x,y);
      ctx.scale(rx,ry);
      const g=ctx.createRadialGradient(0,0,0,0,0,1);
      for(const [pos,color] of stops) g.addColorStop(pos,color);
      rect(-1,-1,2,2,g);
      ctx.restore();
    };
    for (let k=26;k>0;k-=3) fill(outline(-k),'rgba(26,12,0,.023)');
    fill(outline(0),'#fff5db');
    fill(outline(1.7,1.6),'#dfcbb2');
    const film=outline(4.2,margin*.27);
    ctx.clip(film);
    rect(0,0,w,height,'#1b1311');
    const gate = new Path2D();
    gate.roundRect(rail,margin*1.27,w-2*rail,h-margin*.54,Math.max(5, rail*.14));
    ctx.save();
    ctx.clip(gate);
    rect(0,0,w,height,'#101212');
    glow(.48*w,margin+.47*h,.63*w,.79*h,[[0,'#2f3030'],[.65,'#1d2021'],[1,'#0e0e0f']]);
    glow(.91*w,base,Math.min(w*.75,h),.71*h,[[0,'#c6340ace'],[.38,'#b1331040'],[1,'#b9300a00']]);
    glow(rail*.7,margin,.37*w,h*.53,[[0,'#e45619c7'],[.4,'#d0411254'],[1,'#b2120900']]);
    const focus = clamp(w*.042,23,48), cx=w/2, cy=margin+h*.5;
    for (const dx of [-1,1]) for(const dy of [-1,1]) {
      const x=cx+focus*dx, y=cy+focus*.67*dy;
      rect(x,y,-dx*focus*.27,-dy*1.3,'#f6e2c2ac');
      rect(x,y,-dx*1.3,-dy*focus*.27,'#f6e2c2ac');
    }
    rect(cx-5,cy-.7,10,1.4,'#ff6b2e');
    rect(cx-.7,cy-5,1.4,10,'#ff6b2e');
    ctx.restore();
    // Edge code and perforations move with the same sheet of acetate.
    const pitch = rail*.93;
    for(const side of [0,1]) {
      ctx.save();
      if(side) { ctx.translate(w, 2*margin+h); ctx.rotate(Math.PI); }
      rect(rail*.936,-margin,.75,height+margin,'#c9672b62');
      for(let y=margin+h*.5 - Math.ceil(height*.65/pitch)*pitch-rail*.1605;y<height+margin;y+=pitch) {
        round(rail*.129,y,rail*.455,rail*.321,rail*.047,'#0b0908');
        round(rail*.129,y+1.25,rail*.455,rail*.321,rail*.047,'#dddbcf');
      }
      ctx.translate(rail*.667, margin + h*.14);
      ctx.rotate(Math.PI*.5);
      ctx.font='500 '+clamp(rail*.19,6.1,11)+'px "FA Mono", monospace';
      ctx.fillStyle='#ffa451';
      ctx.fillText('FA.  400',0,0);
      ctx.fillText('► '+n+(side?'A':''),h*.33,0);
      for(let i=0;i<24;i++) if (rand()<.58) ctx.fillRect(h*.62+i*1.75,-rail*.16,1+rand()*.7,rail*.16);
      ctx.restore();
    }
    // The light entering at the unsealed tail warms the emulsion.
    glow(.89*w,base+margin*.92,.53*w,h*.5,[[0,'#fff7ba'],[.09,'#ffac46'],[.27,'#fc5419e6'],[.52,'#fa35156b'],[1,'#f0491700']]);
    glow(.06*w,margin*.4,.41*w,margin*1.72,[[0,'#ffa330bd'],[.25,'#e84b1990'],[1,'#ec1b1700']]);
    // A fine matte grain, generated per exposure and tiled at native resolution.
    const tile = document.createElement('canvas');
    tile.width=tile.height=160;
    const t=tile.getContext('2d'), px=t.createImageData(160,160);
    for(let i=0;i<px.data.length;i+=4) {
      px.data[i]=px.data[i+1]=px.data[i+2]=rand()<.5?0:255;
      px.data[i+3]=rand()*16;
    }
    t.putImageData(px,0,0);
    ctx.resetTransform();
    rect(0,0,strip.width,strip.height,ctx.createPattern(tile,'repeat'));
    return {strip, height, h, margin};
  }

  function change(callback,frameNumber=1) {
    if (typeof callback !== 'function') return;
    active?.finish();
    const reduced=matchMedia('(prefers-reduced-motion: reduce)');
    if(reduced.matches || document.hidden || !document.body || !Element.prototype.animate || innerWidth<140 || innerHeight<120) {
      callback();
      return;
    }
    let view;
    try {view=expose(frameNumber)} catch { /* drawing unavailable */ }
    if(!view){callback();return}
    const {strip,height,h,margin}=view, w=innerWidth;
    const onResize=()=>{if(w!==innerWidth || innerHeight>h)finish()};
    let committed=false, done=false, timer, animation;
    const commit=()=>{
      if(committed)return;
      committed=true;
      callback();
    };
    const finish=()=>{
      if(done)return;
      done=true;
      if(active?.finish===finish)active=null;
      clearTimeout(timer);
      window.removeEventListener('resize',onResize);
      document.removeEventListener('visibilitychange',finish);
      reduced.removeEventListener?.('change',finish);
      animation?.cancel();
      strip.remove();
      commit();
    };
    active={finish};
    window.addEventListener('resize',onResize);
    document.addEventListener('visibilitychange',finish);
    reduced.addEventListener?.('change',finish);
    document.body.appendChild(strip);
    const at=(y,offset,easing='linear')=>({transform:'translate3d(0,'+y+'px,0)',offset,easing});
    // Two independent transports guarantee at least one fully occluded frame
    // during replacement, even when the browser is busy rebuilding the view.
    timer=setTimeout(finish,1250);
    try {
      animation=strip.animate([
        at(h+4,0,'cubic-bezier(.45,0,.13,1)'),
        at(-margin*.97,1)
      ],{duration:300,fill:'forwards'});
      animation.onfinish=()=>{
        if(done)return;
        try {
          commit();
          if(done)return;
          strip.style.transform='translate3d(0,'+(-margin*.97)+'px,0)';
          animation.cancel();
          animation=strip.animate([
            at(-margin*.97,0,'ease-out'),
            at(-margin*1.045,.105,'cubic-bezier(.48,.02,.18,.98)'),
            at(-height-4,1)
          ],{duration:435,fill:'forwards'});
          animation.onfinish=finish;
        } catch(error) {
          finish();
          throw error;
        }
      };
    } catch {finish()}
  }

  window.faFilm=Object.freeze({change,cancel(){active?.finish()}});
})();
