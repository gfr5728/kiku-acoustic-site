import { mix, smooth, type Renderer, type Scene } from './cinemaState';
import { type Context, closingShot, color, gradient, halo, resize, surface } from './photography';

const tau = Math.PI * 2;
const base = (s: Scene, alpha = 1) => color([11, 11, 14], [245, 242, 235], s.paper, alpha);
const rim = (s: Scene, alpha = 1) => color([172, 154, 249], [103, 79, 194], s.paper, alpha);

function ring(ctx: Context, x: number, y: number, r: number) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, tau);
}

function negative(ctx: Context, s: Scene, plate?: HTMLImageElement) {
  const { w, h, short, bevelX: x, bevelY: y, opening, paper, portrait } = s;
  const [left, top, width, height] = s.plate;
  ctx.fillStyle = base(s);
  ctx.fillRect(0, 0, w, h);
  if (plate) {
    ctx.drawImage(plate, left, top, width, height);
    ctx.fillStyle = gradient(ctx.createLinearGradient(0, top, 0, top + height),
      [base(s), 'transparent','transparent','transparent','transparent','transparent','transparent',base(s)]);
    ctx.fillRect(left, top, width, height);
    const edge = portrait ? y : x;
    const from = edge * .16;
    const fade = portrait ? ctx.createLinearGradient(0, from, 0, y) : ctx.createLinearGradient(from, 0, x, 0);
    ctx.fillStyle = gradient(fade, [base(s, 1 - opening), base(s, .48 * (1 - opening)), 'transparent']);
    ctx.fillRect(0, 0, w, h);
    if (paper) {
      ctx.save();
      ctx.globalAlpha = paper;
      ctx.fillStyle = '#f5f2eb';
      ctx.fillRect(0, 0, w, h);
      ctx.translate(left, top);
      ctx.scale(width / 1344, height / 756);
      halo(ctx, 1056, 641, 411, 160, '#26232977');
      ctx.shadowColor = '#161519a8';
      ctx.shadowOffsetY = 16;
      ctx.shadowBlur = 41;
      ctx.fillStyle = '#17161a';
      ctx.beginPath();
      ctx.moveTo(872, 368);
      ctx.lineTo(1196, 154);
      ctx.lineTo(1344, 172);
      ctx.lineTo(1344, 690);
      ctx.lineTo(889, 600);
      ctx.quadraticCurveTo(872, 597, 872, 580);
      ctx.closePath();
      ctx.fill();
      ctx.clip();
      ctx.drawImage(plate, 0, 0, 1344, 756);
      ctx.restore();
    }
  }
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(.59);
  halo(ctx, 0, -short * .235, short * .057, short * .305, color([234,194,144],[190,126,58],paper,.4));
  halo(ctx, 0, -short * .16, short * .023, short * .21, '#f8d3a833');
  ctx.restore();
  halo(ctx, x, y, short * .17, short * .145, '#ffd39c54');
  let seed = 85391;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  for (let i = 0; i < 870; ++i) {
    const u = random() - .5, v = random() - .5, focus = random();
    const strength = Math.exp(-(u*u + v*v)*11) * (.14 + .5*focus);
    ctx.fillStyle = 'rgba(255,227,191,' + strength + ')';
    ring(ctx, x + (u - .11*s.p)*short, y + (v + .08*s.p)*short, .35 + (1-focus)**4 * 1.45);
    ctx.fill();
  }
}

function string(ctx: Context, s: Scene, sharp: boolean) {
  const { short, bevelX: x, bevelY: y, opening, p } = s;
  const entry = mix(.212, .69, opening);
  const pulse = Math.sin(tau * smooth(.012,.195,p));
  ctx.save();
  ctx.translate(x, y);
  for (let k = sharp ? 0 : 3; k >= 0; k--) {
    const tone = k ? rim(s, .53/k) : color([255,238,215], [103,79,194], s.paper);
    const fade = ctx.createLinearGradient(-entry * short, 0, .76 * short, 0);
    fade.addColorStop(0, 'transparent');
    fade.addColorStop((entry - .046) / (entry + .76), tone);
    fade.addColorStop((entry + .01) / (entry + .76), k ? rim(s,.53/k) : '#ffeed7');
    fade.addColorStop((entry + .153) / (entry + .76), k ? tone : '#d4cbff');
    fade.addColorStop(1, 'transparent');
    ctx.strokeStyle = fade;
    ctx.shadowColor = k ? rim(s) : '#ffe6bd';
    ctx.shadowBlur = k ? 6 : 9;
    ctx.lineWidth = k ? 1.25 : 1.38;
    ctx.beginPath();
    for (let px = -entry * short; px < .76 * short; px += 1) {
      const q = px / short, t = q + k*.022;
      const wave = Math.sin(t*22 - k*.19) * Math.exp(-t*t*17);
      const dy = sharp ? .036-.083*smooth(-.003,.003,q)-.018*q :
        -.151*t-(.079+.038*pulse+.012*k)*wave-k*.006;
      ctx.lineTo(px, dy*short);
    }
    ctx.stroke();
  }
  ctx.restore();
}

function lens(ctx: Context, s: Scene, clean: Context) {
  const { x, y, r } = s.lens;
  const { w, h, grow } = s;
  if (s.p < .142) return;
  ctx.save();
  ctx.globalAlpha = smooth(.142,.198,s.p);
  ring(ctx, x, y, r);
  ctx.lineWidth = 1.4;
  ctx.strokeStyle = gradient(ctx.createLinearGradient(x-r, y+r, x+r, y-r),
    ['#eed7c6',rim(s,.17),rim(s,.9),'#fff6dc']);
  ctx.stroke();
  if (grow) {
    ctx.globalAlpha = smooth(0,.84,grow);
    ctx.save();
    ctx.clip();
    ctx.translate(x, y);
    ctx.scale(1.48,1.48);
    ctx.translate(-x,-y);
    ctx.drawImage(clean.canvas, 0, 0, w, h);
    string(ctx, s, true);
    ctx.restore();
    const gradientEdge = ctx.createRadialGradient(x,y,r*.71,x,y,r);
    for (const [stop, tint] of [
      [0,'transparent'], [.5,'#00000025'], [.72,rim(s,.21)], [.84,'#1312189d'],
      [.94,rim(s,.5)], [1,'#ffffff80'],
    ] as const) gradientEdge.addColorStop(stop,tint);
    ctx.fillStyle = gradientEdge;
    ring(ctx, x, y, r);
    ctx.fill();
    ctx.shadowBlur = 12;
    ctx.shadowColor = '#fcdfb1';
    ctx.strokeStyle = gradient(ctx.createLinearGradient(x, y-r, x+r, y),
      ['transparent','#ffedce','transparent']);
    ctx.lineWidth = Math.max(2, r*.018);
    ctx.beginPath();
    ctx.arc(x, y, r*.934, -Math.PI/2, 0);
    ctx.stroke();
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x, y, r*1.078, -Math.PI/2, 0);
    ctx.stroke();
  }
  ctx.restore();
}

function rib(ctx: Context, s: Scene, side: number) {
  const r = s.rad;
  ctx.save();
  ctx.transform(1,0,side*.166,1,side*.39*r,.63*r);
  const width = .463*r, length = (1.22 + s.rise)*r;
  ctx.shadowColor = '#000b';
  ctx.shadowBlur = r*.105;
  ctx.shadowOffsetY = r*.125;
  ctx.shadowOffsetX = -r*.093;
  ctx.fillStyle = '#17161a';
  ctx.fillRect(-width/2,0,width,length+s.depth*.25);
  ctx.shadowBlur = ctx.shadowOffsetX = ctx.shadowOffsetY = 0;
  const face = ctx.createLinearGradient(-width*.5,0,width*.5,0);
  const shades = ['#938e84','#24232a','#4a4643','#353436','#716863','#c2ab90'];
  ctx.fillStyle = gradient(face, shades);
  ctx.fillRect(-width/2,0,width,length);
  ctx.fillStyle = gradient(ctx.createLinearGradient(0,0,0,length),
    ['#0a090bc0','#f1ce8d14','#0e0e1177','#0007']);
  ctx.fillRect(-width/2,0,width,length);
  ctx.fillStyle = '#a2998a';
  ctx.fillRect(-width/2,length-1,width,1);
  ctx.fillStyle = '#15151899';
  for (const i of [-1,1]) ctx.fillRect(i*width*.34,0,1.3,length);
  ctx.restore();
}

function toroid(ctx: Context, s: Scene, x: number) {
  const { rad: r, tilt, depth, ty, rise } = s;
  ctx.save();
  ctx.translate(x, ty);
  halo(ctx, -r*.07, depth, r*1.48, r*tilt*1.36, '#000');
  const side = ctx.createLinearGradient(-r,0,r,0);
  ctx.fillStyle = gradient(side, ['#121116','#4b3a2d','#211f21','#80624e','#201c1c']);
  ctx.beginPath();
  ctx.ellipse(0,depth,r,r*tilt,0,0,Math.PI);
  ctx.lineTo(-r,0);
  ctx.ellipse(0,0,r,r*tilt,0,Math.PI,tau);
  ctx.fill();
  for (let i=0; i<72; ++i) {
    const a = i*Math.PI/72;
    ctx.fillStyle = i%2 ? '#e4ba8729' : '#0b08097a';
    ctx.fillRect(Math.cos(a)*r, Math.sin(a)*r*tilt, r*.009, depth);
  }
  ctx.scale(1,tilt);
  ring(ctx, 0, 0, r);
  ctx.fillStyle = gradient(ctx.createConicGradient(-.78,0,0),
    ['#dab891','#514942','#272528','#5d5042','#937560','#423f3e','#302b2a','#87705e','#dab891']);
  ctx.fill();
  const winding = 1-smooth(.645,.716,s.p);
  for (let i = 0; i<72; i++) {
    ctx.rotate(tau/72);
    ctx.fillStyle = 'rgba(15,12,10,' + .43*winding + ')';
    ctx.fillRect(r*.33,0,r*.664,r*.009);
    ctx.fillStyle = 'rgba(255,224,188,' + .3*winding + ')';
    ctx.fillRect(r*.33,r*.009,r*.66,r*.004);
  }
  ctx.fillStyle = gradient(ctx.createRadialGradient(0,0,r*.33,0,0,r),
    ['#000c','transparent','#241d1966','#100f0f11','#16110fe0']);
  ctx.fill();
  for (let i=0; i<24+rise*72; i++) {
    ring(ctx,0,0,r*(.36+i*.62/(24+rise*72)));
    ctx.strokeStyle = i%2 ? '#fff2dc12' : '#02020232';
    ctx.lineWidth = .82;
    ctx.stroke();
  }
  for (const factor of [.36,.61,.977]) {
    ring(ctx,0,0,r*factor);
    ctx.strokeStyle = gradient(ctx.createLinearGradient(-r,r,r,-r), ['#fff0d9','#393637','#e8bf93']);
    ctx.lineWidth = factor===.977 ? r*.012 : 1;
    ctx.stroke();
  }
  ring(ctx,0,0,r*.35);
  ctx.fillStyle = gradient(ctx.createLinearGradient(0,-r*.35,0,r*.33),['#141313','#332a24','#09090b']);
  ctx.fill();
  ctx.restore();
}

function sculpture(ctx: Context, s: Scene) {
  const { w, h, tx, ty, rad } = s;
  ctx.fillStyle = base(s);
  ctx.fillRect(0,0,w,h);
  halo(ctx,w*.5,h*.57,w*.66,h*.57,color([59,50,45],[156,150,149],s.paper));
  for (const x of [tx + rad*(2.23 + s.rise*.65), tx]) {
    ctx.save();
    ctx.translate(x, ty);
    ctx.globalAlpha = smooth(.503,.573,s.p);
    halo(ctx, 0, rad, rad*.5, rad*1.2, '#e5b88761');
    rib(ctx,s,-1);
    rib(ctx,s,1);
    ctx.restore();
    toroid(ctx,s,x);
  }
}

export function createFallback(canvas: HTMLCanvasElement): Renderer {
  const ctx = canvas.getContext('2d', { alpha: false })!;
  const layer = surface();
  return {
    draw(s, plates, dpr) {
      resize(ctx, s, dpr);
      resize(layer, s, dpr);
      if (s.metal < 1) {
        negative(layer, s, plates.a);
        ctx.drawImage(layer.canvas,0,0,s.w,s.h);
        string(ctx,s,false);
        lens(ctx,s,layer);
      }
      if (s.metal > 0 && s.dial < 1) {
        sculpture(layer, s);
        ctx.globalAlpha = s.metal;
        ctx.drawImage(layer.canvas,0,0,s.w,s.h);
        ctx.globalAlpha = 1;
      }
      if (s.dial < 1) {
        ctx.fillStyle = color([11,11,14],[120,111,101],s.paper,.06);
        ctx.fillRect(0,0,s.w,s.h);
      }
      if (s.dial > 0) {
        closingShot(layer,s,plates,dpr);
        ctx.globalAlpha = s.dial;
        ctx.drawImage(layer.canvas,0,0,s.w,s.h);
        ctx.globalAlpha = 1;
      }
    },
    dispose() { layer.canvas.width = 1; },
  };
}
