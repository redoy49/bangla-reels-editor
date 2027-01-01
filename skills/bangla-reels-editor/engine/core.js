'use strict';
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),lerp=(a,b,p)=>a+(b-a)*p,prog=(t,a,d)=>clamp((t-a)/d);
// log-space zoom (cinetic, MIT): equal visual speed across any zoom range
const logScale=(a,b,p)=>a>0&&b>0?a*Math.pow(b/a,p):lerp(a,b,p);
const _pOut=k=>t=>1-Math.pow(1-t,k),_pIn=k=>t=>Math.pow(t,k),_exOut=k=>{const d=1-Math.exp(-k);return t=>(1-Math.exp(-k*t))/d};
const _sRamp=(w,tau)=>{const n=w*(1-Math.exp(-1/tau))+(1-w);return t=>(w*(1-Math.exp(-t/tau))+(1-w)*t)/n};
const _sOver=(A,ta,td)=>{const f=t=>(1+A*Math.exp(-t/td))*(1-Math.exp(-t/ta)),n=f(1);return t=>f(t)/n};
const _spr=(c,om)=>{const f=t=>1-Math.exp(-c*t)*(Math.cos(om*t)+(c/om)*Math.sin(om*t)),n=f(1);return t=>f(t)/n};
const _smP=p=>t=>{const a=Math.pow(t,p),b=Math.pow(1-t,p);return a/(a+b)};
const _gd=f=>t=>t<=0?0:t>=1?1:f(t);
const E={out:p=>1-(1-p)**3,expo:p=>p>=1?1:1-2**(-10*p),in:p=>p**3,io:p=>p<.5?4*p**3:1-(-2*p+2)**3/2,
  back:(p,s=1.7)=>1+(s+1)*(p-1)**3+s*(p-1)**2,
  // object pop, measured from the reference: overshoots to ~1.12, dips to ~.97, settles
  pop:p=>p>=1?1:1-Math.exp(-6.2*p)*Math.cos(p*9.2),
  // 12 measured curves (motionmaxxing, Apache-2.0) + true exponential out (cinetic, MIT)
  crashIn:_gd(_sOver(2.0,.19,.218)),popOver:_gd(_spr(2.67,4.36)),bounceHard:_gd(_spr(1.34,5.07)),
  snapSettle:_gd(_sRamp(.942,.118)),softLand:_gd(_exOut(3.41)),whip:_gd(_pOut(2.52)),
  glide:_gd(_pOut(1.7)),cruise:_gd(t=>t),softInOut:_gd(_smP(1.42)),
  gentleIn:_gd(_pIn(2.07)),accelExit:_gd(_pIn(2.6)),crashOut:_gd(_pIn(3.97)),
  expoOut:_gd(_exOut(6)),expoIn:p=>1-_gd(_exOut(6))(1-p)};
const rnd=s=>{let a=s*1597334677>>>0;return()=>{a=(a+0x6D2B79F5)>>>0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
let W,H,U,PLAN,FPS;const SFX=[],WARN=[],UPD=[],PEND=[];
const sfx=(t,name,gain=1)=>{if(name&&name!=='none')SFX.push({t:+t.toFixed(3),name,gain})};
const el=(parent,cls='',css={},html='',tag='div')=>{const e=document.createElement(tag);if(cls)e.className=cls;st(e,css);if(html)e.innerHTML=html;parent.append(e);return e};
const PXK=new Set(['opacity','zIndex','fontWeight','flex','scale','lineHeight']);
function st(e,css){for(const k in css){const v=css[k];e.style[k]=typeof v==='number'&&!PXK.has(k)?v+'px':v}}
const u=x=>x*U;
const img=(parent,src,css={},cls='')=>{const i=el(parent,cls,css,'','img');i.src=src;PEND.push(i.decode().catch(()=>WARN.push('image failed to load: '+src)));return i};
// asset lookup: "logo:chatgpt" / "bg:sky-white" -> bundled, anything else resolved to a file URL by render.py
const A=src=>(PLAN._assets&&PLAN._assets[src])||src;
// colours arrive ready-made from scripts/palette.py as PLAN._theme
