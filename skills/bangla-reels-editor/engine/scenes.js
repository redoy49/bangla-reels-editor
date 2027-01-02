'use strict';
/* Every scene function gets (sc, root) and returns {draw(t), dark, behind, front}.
   behind = layer under the cut-out person, front = layer on top. */
const BG_TONES={peach:'bg-peach-soft',lav:'bg-lav-soft',amber:'bg-amber-soft',mint:'bg-mint-soft',white:'bg-white-soft'};
// All 22 official Tailwind CSS color families: [50, 100, 600, 950, shadowRGB]
const TW_PALETTES={
  slate:['#f8fafc','#f1f5f9','#475569','#0f172a','71,85,105'],
  gray:['#f9fafb','#f3f4f6','#4b5563','#030712','75,85,99'],
  zinc:['#fafafa','#f4f4f5','#52525b','#09090b','82,82,91'],
  neutral:['#fafafa','#f5f5f5','#525252','#0a0a0a','82,82,82'],
  stone:['#fafaf9','#f5f5f4','#57534e','#0c0a09','87,83,78'],
  red:['#fef2f2','#fee2e2','#dc2626','#450a0a','220,38,38'],
  orange:['#fff7ed','#ffedd5','#ea580c','#431407','234,88,12'],
  amber:['#fffbeb','#fef3c7','#d97706','#451a03','217,119,6'],
  yellow:['#fefce8','#fef9c3','#ca8a04','#422006','202,138,4'],
  lime:['#f7fee7','#ecfccb','#65a30d','#1a2e05','101,163,13'],
  green:['#f0fdf4','#dcfce7','#16a34a','#052e16','22,163,74'],
  emerald:['#ecfdf5','#d1fae5','#059669','#022c22','5,150,105'],
  teal:['#f0fdfa','#ccfbf1','#0d9488','#042f2e','13,148,136'],
  cyan:['#ecfeff','#cffafe','#0891b2','#083344','8,145,178'],
  sky:['#f0f9ff','#e0f2fe','#0284c7','#082f49','2,132,199'],
  blue:['#eff6ff','#dbeafe','#2563eb','#172554','37,99,235'],
  indigo:['#eef2ff','#e0e7ff','#4f46e5','#1e1b4b','79,70,229'],
  violet:['#f5f3ff','#ede9fe','#7c3aed','#2e1065','124,58,237'],
  purple:['#faf5ff','#f3e8ff','#9333ea','#3b0764','147,51,234'],
  fuchsia:['#fdf4ff','#fae8ff','#c026d3','#4a044e','192,38,211'],
  pink:['#fdf2f8','#fce7f3','#db2777','#500724','219,39,119'],
  rose:['#fff1f2','#ffe4e6','#e11d48','#4c0519','225,29,72'],
};
// Unlimited procedural soft pastel -> #FFFFFF diagonal gradients in the exact Specular Glass recipe
function randPastelBg(seed){const r=rnd(seed||1),h=Math.round(r()*360),s=Math.round(78+r()*16),l=Math.round(92+r()*3),ang=Math.round(125+r()*30),stop=Math.round(74+r()*6);return`linear-gradient(${ang}deg,hsl(${h},${s}%,${l}%) 0%,#FFFFFF ${stop}%)`}
const mint=(root,band)=>{const tone=band?.bgTone||PLAN.bgTone;if(PLAN.bgImage&&!tone){img(root,A(PLAN.bgImage),{position:'absolute',inset:0,width:'100%',height:'100%',objectFit:'cover'})}else if(tone&&BG_TONES[tone]){el(root,'fill '+BG_TONES[tone])}else if(tone&&TW_PALETTES[tone]){el(root,'fill',{background:`linear-gradient(135deg,${TW_PALETTES[tone][1]} 0%,#FFFFFF 76%)`})}else{const seed=Math.round(((band?.start??0)+1)*997+(PLAN._theme?.hue??137)*13);el(root,'fill',{background:randPastelBg(seed)})}if(PLAN._theme?.mode!=='dark'&&PLAN.bgGrid!==false&&band?.bgGrid!==false)el(root,'grid-soft')};
function bandFx(sc,root){const b=(sc.band===false||(PLAN.bgImage&&sc.band!==true))?null:el(root,'band');const y1=(sc.band?.y??.585)*H,h=(sc.band?.h??.172)*H,at=sc.band?.at??sc.start+.12;
  return t=>{if(b){const p=E.expo(prog(t,at,.6));st(b,{top:y1-h*p,height:h*p,opacity:prog(t,at,.15)})}}}

/* ---------- talk: the person on camera ---------- */
function talk(sc,root){
  const cam=el(root,'fill',{transformOrigin:`${(sc.focus?.[0]??.5)*100}% ${(sc.focus?.[1]??.38)*100}%`}),bg=el(cam,'media',{},'','img'),own=STYLE&&sc.grade!==false;
  if(own&&STYLE.tint)for(const c of STYLE.tint())el(cam,'fill',{...c,opacity:(c.opacity??1)*(sc._matte?1:.38)*(c.mixBlendMode==='multiply'?PLAN._dim??1:1)});
  const caps=(sc.captions||[]).concat((sc.elements||[]).filter(e=>e.type==='tag').map(e=>({...e,y:.15})));
  const isTop=c=>c.y==='head'||(c.y??.18)<.45,top=caps.filter(isTop),bot=caps.filter(c=>!isTop(c));
  const mk=(css)=>el(root,'fill',css);
  const sT=!STYLE&&top.length&&sc.scrim!==false?mk({background:'linear-gradient(180deg,rgba(34,40,37,.96) 0%,rgba(44,52,49,.86) 14%,rgba(60,70,68,.55) 27%,rgba(70,80,78,0) 46%)'}):null;
  const behind=el(root,'fill'),needFg=caps.some(c=>c.depth)||(sc.elements||[]).some(e=>e.depth)||sT||(own&&STYLE.tint&&sc._matte);
  const cam2=needFg?el(root,'fill',{transformOrigin:cam.style.transformOrigin}):null,fg=cam2?el(cam2,'media',{maskSize:'100% 100%',maskMode:'luminance'},'','img'):null;if(own&&STYLE.light)(fg||bg).style.filter=lightFilter();
  const sB=!STYLE&&bot.length&&sc.scrim!==false?mk({background:'linear-gradient(0deg,rgba(10,12,10,.93) 0%,rgba(16,18,15,.80) 16%,rgba(22,24,20,.42) 32%,rgba(22,24,20,0) 50%)'}):null;
  if(own&&sc.scrim!==false)for(const c of STYLE.over())mk(c);
  const front=el(root,'fill');const z=sc.zoom||[1,1.1];
  const load=async t=>{const s=PLAN._frames(sc,t);const jobs=[];if(bg._s!==s.rgb){bg._s=s.rgb;bg.src=s.rgb;jobs.push(bg.decode())}
    if(fg){fg.style.display=s.matte?'block':'none';if(s.matte&&fg._s!==s.rgb){fg._s=s.rgb;fg.src=s.rgb;const m=new Image();m.src=s.matte;jobs.push(fg.decode(),m.decode());fg._m=m;st(fg,{maskImage:`url("${s.matte}")`})}}await Promise.all(jobs.map(j=>j.catch(()=>{})))};
  return{dark:true,behind,front,load,draw(t){const p=clamp((t-sc.start)/(sc.end-sc.start)),k=logScale(z[0],z[1],sc.zoomEase==='snap'?E.snapSettle(p):E.softInOut(p)*.55+p*.45),punch=(sc.punch||[]).reduce((a,x)=>a+(t>=x?.06*E.expoOut(prog(t,x,.35)):0),0);
    const tr=`scale(${k+punch})`;cam.style.transform=tr;if(cam2)cam2.style.transform=tr;
    if(sT)sT.style.opacity=E.softLand(prog(t,Math.min(...top.map(c=>c.at??sc.start))-.12,.45));if(sB)sB.style.opacity=E.softLand(prog(t,Math.min(...bot.map(c=>c.at??sc.start))-.3,.5))}}}

/* ---------- photo: full-bleed b-roll still or clip ---------- */
function photo(sc,root){const cam=el(root,'fill',{transformOrigin:`${(sc.focus?.[0]??.5)*100}% ${(sc.focus?.[1]??.5)*100}%`,filter:sc.grade===false?'none':sc.grade==='dark'||!sc.grade?'brightness(.82) contrast(1.08) saturate(.86)':sc.grade});
  const isV=!!PLAN._broll?.[sc.src],i=isV?el(cam,'media',{},'','img'):img(cam,A(sc.src),{},'media');
  el(root,'fill',{background:'linear-gradient(180deg,rgba(6,9,8,.78),rgba(8,12,10,.35) 26%,rgba(0,0,0,0) 45%,rgba(0,0,0,0) 72%,rgba(0,0,0,.35))'});const cv=sc.fx&&sc.fx!=='none'?el(root,'fill',{},'','canvas'):null,front=el(root,'fill');
  if(cv){cv.width=W/2;cv.height=H/2;st(cv,{width:'100%',height:'100%'})}const R=rnd(11),D=[...Array(sc.fx==='rain'?70:46)].map(()=>[R(),R(),R(),R()]);const z=sc.zoom||[1.12,1.02];
  return{dark:true,behind:front,front,async load(t){if(isV){const s=PLAN._brollFrame(sc,t);if(i._s!==s){i._s=s;i.src=s;await i.decode().catch(()=>{})}}},draw(t){const p=clamp((t-sc.start)/(sc.end-sc.start));cam.style.transform=`scale(${logScale(z[0],z[1],p)}) translateX(${lerp(-.008,.008,E.softInOut(p))*W}px)`;
    if(cv){const c=cv.getContext('2d'),w=cv.width,h=cv.height;c.clearRect(0,0,w,h);for(const[a,b,d,e]of D){if(sc.fx==='rain'){const y=((b+t*(1.5+d))%1.2-.1)*h,l=h*(.018+.03*d);c.strokeStyle=`rgba(225,240,235,${.12+.22*e})`;c.lineWidth=.8+d;c.beginPath();c.moveTo(a*w,y);c.lineTo(a*w-l*.06,y+l);c.stroke()}else{const y=((b-t*(.02+.03*d)+9)%1)*h,x=(a+.02*Math.sin(t*(.5+d)+e*6))*w;c.fillStyle=`rgba(255,255,240,${(.10+.35*e)*(.6+.4*Math.sin(t*2+e*9))})`;c.beginPath();c.arc(x,y,.8+2.4*d*d,0,7);c.fill()}}}}}}

/* ---------- plain: mint canvas for text only ---------- */
function plain(sc,root){mint(root,sc);const bg=el(root,'fill',{pointerEvents:'none'}),sheen=el(bg,'fill',{opacity:.55}),b=sc.band?bandFx(sc,root):null,f=el(root,'fill');
  return{dark:PLAN._theme.mode==='dark',behind:f,front:f,draw(t){b&&b(t);const p=clamp((t-sc.start)/Math.max(.5,sc.end-sc.start)),x=lerp(18,82,E.softInOut(p)),y=lerp(24,72,p);
    sheen.style.background=`radial-gradient(62% 48% at ${x}% ${y}%,rgba(255,255,255,${PLAN._theme.mode==='dark'?.07:.34}),transparent 72%)`;
    f.style.transform=`scale(${logScale(1,1.03,p)})`}}}

/* ---------- grid: four options, a roaming selector, a verdict ---------- */
function grid(sc,root){mint(root);const band=bandFx({...sc,band:sc.band===false?false:{y:.685,h:.255,at:sc.start+.05}},root),L=el(root,'fill'),front=el(root,'fill');
  const s=440,g=68,cy=(sc.y??.57)*H,X=[-1,1,-1,1].map(k=>W/2+k*u(s+g)/2),Y=[-1,-1,1,1].map(k=>cy+k*u(s+g)/2),t0=sc.start+.02,pick=sc.pick??3,vAt=sc.verdictAt??sc.end-.45,R=rnd(5);
  const cards=sc.images.slice(0,4).map((src,i)=>{const c=el(L,'card',{width:u(s),height:u(s),borderRadius:u(34),border:`${u(10)}px solid #fff`});const im=img(c,A(src),{borderRadius:u(24)});const lb=sc.labels?.[i]?el(c,'abs',{left:0,right:0,bottom:0,padding:`${u(56)}px ${u(20)}px ${u(20)}px`,background:'linear-gradient(0deg,rgba(0,0,0,.72),transparent)',color:'#fff',fontWeight:680,fontSize:u(48),textAlign:'center',borderRadius:`0 0 ${u(24)}px ${u(24)}px`},sc.labels[i]):null;return{c,im,r:(R()-.5)*16,dx:(R()-.5)*90}});
  const bad=(sc.verdict||'reject')==='reject',col=bad?PLAN._theme.alertPill:PLAN._theme.lo,sel=el(L,'abs',{borderRadius:u(46),border:`${u(12)}px solid ${PLAN._theme.lo}`,width:u(s+44),height:u(s+44),boxShadow:`0 ${u(6)}px ${u(20)}px rgba(${PLAN._theme.shadow},.35)`});
  const big=cards[pick].c,tint=el(big,'fill',{background:bad?PLAN._theme.alertPill+'6b':PLAN._theme.lo+'38',borderRadius:u(24)});
  const mark=el(L,'abs',{width:u(420),height:u(420),zIndex:9},bad?`<svg viewBox="0 0 100 100" width="100%"><path d="M27 27L73 73" pathLength="1"/><path d="M73 27L27 73" pathLength="1"/></svg>`:`<svg viewBox="0 0 100 100" width="100%"><path d="M22 53L42 73L80 30" pathLength="1"/></svg>`);
  const mp=[...mark.querySelectorAll('path')];mp.forEach(p=>{p.setAttribute('fill','none');p.setAttribute('stroke','#fff');p.setAttribute('stroke-width','10');p.setAttribute('stroke-linecap','round');p.setAttribute('stroke-linejoin','round');p.style.filter='drop-shadow(0 1px 2px rgba(0,0,0,.35))'});
  const path=[...(sc.path||[0,1,2,3]).filter((x,i,a)=>!(i===a.length-1&&x===pick)),pick],hop=(vAt-.12-(t0+.18))/Math.max(1,path.length-1+.4),stops=path.map((k,i)=>[t0+.18+i*hop,k]);
  stops.forEach(([a],i)=>{sfx(a+(i?.06:0),'tick',i?.8:.5)});sfx(Math.max(sc.start,vAt-1),'riser',.8);sfx(vAt+.12,bad?'reject':'accept',1);
  return{dark:PLAN._theme.mode==='dark',behind:front,front,draw(t){band(t);const v=E.back(prog(t,vAt,.45),1.1);
    cards.forEach(({c,im,r,dx},i)=>{const p=E.back(prog(t,t0+i*.03,.55),1.15),me=i===pick,k=me?lerp(1,1.5,v):1;st(c,{left:lerp(X[i],me?W/2:X[i],me?v:0)-u(s/2)+u(dx)*(1-p),top:lerp(Y[i],me?cy:Y[i],me?v:0)-u(s/2)+u(120)*(1-p),transform:`rotate(${r*(1-p)}deg) scale(${lerp(.55,1,p)*k*(1+.012*Math.sin(t*1.5+i))})`,opacity:prog(t,t0,.18)*(me?1:1-.72*v),zIndex:me?5:1,filter:me?'none':v>0?`saturate(${1-.5*v})`:'none'});if(me){im.style.filter=bad?`grayscale(${.75*v})`:'none'}});
    tint.style.opacity=v;let a=stops[0],b=a;for(const s_ of stops)if(t>=s_[0]){a=b;b=s_}if(t<stops[0][0])a=b=stops[0];const q=E.io(prog(t,b[0],Math.min(.2,hop*.7))),sx=lerp(X[a[1]],X[b[1]],q),sy=lerp(Y[a[1]],Y[b[1]],q);
    st(sel,{left:lerp(sx,W/2,v)-u((s+44)/2),top:lerp(sy,cy,v)-u((s+44)/2),opacity:prog(t,t0+.08,.15),transform:`scale(${lerp(1,1.5,v)})`,borderColor:v>.3?col:PLAN._theme.lo,zIndex:6});
    st(mark,{left:W/2-u(210),top:cy-u(210)});mp.forEach((p,i)=>{const d=prog(t,vAt+.12+i*.12,bad?.14:.26);p.style.strokeDasharray='1 1';p.style.strokeDashoffset=1-E.out(d);p.style.opacity=d>0?1:0})}}}

/* ---------- props: objects that pop in, get named, then turn to dust ---------- */
function dustCanvas(L){const cv=el(L,'abs',{},'','canvas');let im,g,cells,w,h,pad;
  return{cv,setup(image,ww,hh){im=image;pad=Math.round(ww*.35);w=Math.round(ww);h=Math.round(hh);cv.width=w+pad*2;cv.height=h+pad*2;st(cv,{width:cv.width,height:cv.height});g=cv.getContext('2d');const s=Math.max(8,Math.round(w/66)),R=rnd(w+h);cells=[];for(let y=0;y<h;y+=s)for(let x=0;x<w;x+=s)cells.push([x,y,s,x/w*.58+(1-y/h)*.12+R()*.3,R(),R()])},
    draw(p,cx,cy){st(cv,{left:cx-cv.width/2,top:cy-cv.height/2});g.clearRect(0,0,cv.width,cv.height);if(p<=0){g.drawImage(im,pad,pad,w,h);return}const kx=im.naturalWidth/w,ky=im.naturalHeight/h;
      for(const[x,y,s,th,a,b]of cells){const q=(p*1.36-th)/.36;if(q<=0){g.globalAlpha=1;g.drawImage(im,x*kx,y*ky,s*kx,s*ky,pad+x,pad+y,s+.6,s+.6)}else if(q<1){const e=q*q,z=s*(1-.72*q);g.globalAlpha=(1-q)*.95;g.drawImage(im,x*kx,y*ky,s*kx,s*ky,pad+x-e*w*(.10+.24*a)+(b-.5)*w*.09*q,pad+y-e*h*(.02+.2*b)+(a-.5)*h*.1*q,z,z)}}g.globalAlpha=1}}}
function props(sc,root){mint(root);const sheen=el(root,'fill',{pointerEvents:'none',opacity:.45}),band=bandFx(sc,root),L=el(root,'fill'),front=el(root,'fill'),its=[];
  sc.items.forEach((it,i)=>{const at=it.at,out=it.out??(sc.items[i+1]?sc.items[i+1].at+.02:sc.end+1),sz=(it.size??.62)*W,cx=(it.x??.5)*W,cy=(it.y??.5)*H,sh=el(L,'abs',{background:`radial-gradient(closest-side,rgba(${PLAN._theme.shadow},.38),rgba(${PLAN._theme.shadow},0))`}),wrap=el(L,'abs',{left:0,top:0,width:W,height:H}),im=img(wrap,A(it.src),{display:'none'}),D=dustCanvas(wrap),enter=it.enter||'pop',exit=it.exit||(sc.items[i+1]?'dust':'none');let hh=0,ww=0;
    sfx(enter==='drop'?at+.16:at,it.sfx||(enter==='slide'?'whoosh':enter==='drop'?'drop':'glint'),enter==='slide'?.7:1);if(exit==='fly')sfx(out-.3,'whoosh',.55);if(exit==='dust')sfx(out-.38,'dust',.9);
    UPD.push({layout(){const r=im.naturalHeight/im.naturalWidth||1;ww=Math.min(sz,H*.36/r);hh=ww*r;D.setup(im,ww,hh);st(sh,{width:ww*1.02,height:u(110),left:cx-ww*.51,top:cy+hh*.5+u(12)})}});
    let lab=null;if(it.label){const l=P_(it.label);lab=caption(sc,{at:l.at??at+.05,out:l.out??(exit==='dust'?out-.3:out),y:it.labelY??Math.min(.86,(it.y??.5)+.235),size:l.size||'l',hero:{text:l.text,words:l.words,at:l.at??at+.05,anim:l.anim||'letters'}},false,front)}
    its.push(t=>{const v=t>=at&&t<out+.55;wrap.style.display=v?'block':'none';sh.style.display=v&&it.shadow!==false?'block':'none';lab&&lab(t);if(!v)return;let sx=1,tx=0,ty=0,ry=0,ro=0,o=prog(t,at,.08),bl=0;
      if(enter==='slide'){const p=E.expo(prog(t,at,.85));tx=W*.72*(1-p);ro=5*(1-p);bl=u(14)*(1-prog(t,at,.3));sx=lerp(.86,1,p)}
      else if(enter==='drop'){const p=prog(t,at,.62),b=p<.55?(p/.55)**2:1-.10*Math.abs(Math.sin((p-.55)/.45*Math.PI*1.5))*(1-p)/.45;ty=-(cy+hh)*(1-b);sx=1;ro=9*(1-prog(t,at,.5));bl=p<.5?u(8):0}
      else if(enter==='spin'){const p=E.expo(prog(t,at,.95));ry=-300*(1-p);sx=lerp(.3,1,p)}
      else if(enter==='rise'){const p=E.back(prog(t,at,.7),1.1);ty=H*.34*(1-p);sx=lerp(.8,1,p);bl=u(14)*(1-prog(t,at,.25))}else{const p=E.pop(prog(t,at,.8));sx=lerp(.18,1,p);ro=-13*(1-E.out(prog(t,at,.45)))}
      const idle=t-at;ro+=(it.tilt??2.2)*Math.sin(idle*1.15);sx*=1+.035*prog(t,at+.5,2.5);const dp=exit==='dust'?prog(t,out-.4,.85):0;D.draw(dp,cx,cy);
      let sq=exit==='none'?prog(t,out,.2):0;if(exit==='fly'){const q=E.in(prog(t,out-.06,.34));tx-=W*1.15*q;ro-=16*q;bl=u(12)*q}if(exit==='zoom'){const q=prog(t,out-.05,.24);sx*=1+1.3*q*q;sq=q;bl=u(20)*q}st(wrap,{opacity:o*(1-sq),transformOrigin:`${cx}px ${cy}px`,transform:`perspective(${u(1800)}px) translateX(${tx}px) translateY(${ty+u(6)*Math.sin(idle*1.7)}px) rotateY(${ry+(it.spin??9)*Math.sin(idle*.8)}deg) rotate(${ro}deg) scale(${sx})`,filter:bl>.3?`blur(${bl}px)`:'none'});st(sh,{opacity:o*(1-dp)*clamp(sx)*(1-sq),transform:`translateX(${tx}px) scaleX(${enter==='drop'?clamp(1+ty/H,.1,1):sx})`})})});
  return{dark:PLAN._theme.mode==='dark',behind:front,front,draw(t){band(t);const dp=clamp((t-sc.start)/Math.max(.5,sc.end-sc.start));
    sheen.style.background=`radial-gradient(58% 44% at ${lerp(20,82,E.softInOut(dp))}% ${lerp(22,74,dp)}%,rgba(255,255,255,${PLAN._theme.mode==='dark'?.06:.32}),transparent 72%)`;
    L.style.transform=`scale(${logScale(1,1.03,dp)})`;its.forEach(f=>f(t))}}}

/* ---------- map: routes fly from one country to another ---------- */
function mapScene(sc,root){mint(root);const T=PLAN._theme,F=GEO.feature(WORLD,WORLD.objects.countries).features,find=n=>F.find(f=>f.properties.name.toLowerCase()===String(n).toLowerCase())||F.find(f=>f.properties.name.toLowerCase().includes(String(n).toLowerCase()));
  const a=find(sc.from),bs=[].concat(sc.to).map(find);if(!a||bs.some(x=>!x))throw Error(`map: country not found (${sc.from} -> ${sc.to}). Use English names, e.g. "United States of America"`);
  const S0=1200,pr=GEO.geoMercator().scale(S0).translate([0,0]).center(GEO.geoCentroid(a)).precision(.4),gp=GEO.geoPath(pr);
  // use the largest polygon near the centroid so overseas islands do not blow up the framing
  const main=f=>{if(f.geometry.type!=='MultiPolygon')return f;const P=f.geometry.coordinates.map(c=>({type:'Feature',geometry:{type:'Polygon',coordinates:c}})).map(p=>[GEO.geoArea(p),p]).sort((x,y)=>y[0]-x[0]),keep=P.filter(p=>p[0]>P[0][0]*.25).map(p=>p[1].geometry.coordinates);return{type:'Feature',geometry:{type:'MultiPolygon',coordinates:keep}}};
  const bA=gp.bounds(main(a)),bB=bs.map(b=>gp.bounds(main(b))).reduce((p,q)=>[[Math.min(p[0][0],q[0][0]),Math.min(p[0][1],q[0][1])],[Math.max(p[1][0],q[1][0]),Math.max(p[1][1],q[1][1])]]),c=b=>[(b[0][0]+b[1][0])/2,(b[0][1]+b[1][1])/2],cA=c(bA),cB=c(bB),dist=Math.hypot(cA[0]-cB[0],cA[1]-cB[1]);
  const kA=Math.min(W*1.25/dist,W*.6/(bA[1][0]-bA[0][0]),14),kB=Math.min(W*.8/(bB[1][0]-bB[0][0]),H*.3/(bB[1][1]-bB[0][1]),kA*2.2),y0=(sc.y??.34)*H;
  const pad=2.2*Math.max(W/kA,H/kA,dist),lim=[Math.min(cA[0],cB[0])-pad,Math.min(cA[1],cB[1])-pad,Math.max(cA[0],cB[0])+pad,Math.max(cA[1],cB[1])+pad];
  const vis=F.filter(f=>{const q=gp.bounds(f);return q[1][0]>lim[0]&&q[0][0]<lim[2]&&q[1][1]>lim[1]&&q[0][1]<lim[3]});
  const box=el(root,'fill',{},`<svg width="${W}" height="${H}" style="position:absolute;inset:0"><g>${vis.map(f=>`<path d="${gp(f)}" fill="${T.land}" stroke="${T.landline}" stroke-width="${1.6*U}" vector-effect="non-scaling-stroke"/>`).join('')}${bs.map(b=>`<path class="hi" d="${gp(b)}" fill="${T.lo}" stroke="${T.lo}" stroke-width="${2*U}" vector-effect="non-scaling-stroke" opacity="0"/>`).join('')}<path class="src" d="${gp(a)}" fill="${T.hi}"/></g><g class="ov"></g></svg>`);
  el(root,'fill',{background:`linear-gradient(180deg,${T.bg2}00 52%,${T.bg2} 66%,${T.bg3} 92%)`});const front=el(root,'fill'),g=box.querySelector('g'),ov=box.querySelector('.ov'),hi=[...box.querySelectorAll('.hi')];
  // land on real ground: aim at the centroid of each big landmass, mostly the largest
  const lands=bs.flatMap(b=>{const f=main(b);return(f.geometry.type==='MultiPolygon'?f.geometry.coordinates:[f.geometry.coordinates]).map(q=>({type:'Feature',geometry:{type:'Polygon',coordinates:q}}))}).sort((x,y)=>Math.hypot(...gp.centroid(x).map((v,i)=>v-cA[i]))-Math.hypot(...gp.centroid(y).map((v,i)=>v-cA[i])));
  const R=rnd(9),N=sc.routes??7,rt=[...Array(N)].map((_,i)=>{const q=lands[i%4===3||i%4===1&&lands.length>2?(1+(i>>2))%lands.length:i%4===2&&lands.length>1&&bs.length>1?1:0],tb=gp.centroid(q),bb=gp.bounds(q),A0=[cA[0]+(R()-.5)*(bA[1][0]-bA[0][0])*.4,cA[1]+(R()-.5)*(bA[1][1]-bA[0][1])*.4],B0=[tb[0]+(R()-.5)*(bb[1][0]-bb[0][0])*.16,tb[1]+(R()-.5)*(bb[1][1]-bb[0][1])*.16],mx=(A0[0]+B0[0])/2,my=(A0[1]+B0[1])/2,nx=-(B0[1]-A0[1]),ny=B0[0]-A0[0],k=(ny>0?-1:1)*(.16+.13*R());return{A0,B0,C:[mx+nx*k,my+ny*k],d:i*.05+R()*.05}});
  const NS='http://www.w3.org/2000/svg',mk=(n,a_)=>{const e=document.createElementNS(NS,n);for(const k in a_)e.setAttribute(k,a_[k]);ov.append(e);return e};
  rt.forEach(r=>{r.p=mk('path',{fill:'none',stroke:T.route,'stroke-width':3*U,'stroke-dasharray':`${7*U} ${8*U}`,opacity:.75});r.g=mk('circle',{r:20*U,fill:T.hi,opacity:.4});r.c=mk('circle',{r:8*U,fill:'#fff',stroke:T.route,'stroke-width':3.4*U})});const rings=[0,1].map(()=>mk('circle',{fill:'none',stroke:T.route,'stroke-width':3*U}));
  const D=sc.fly??Math.min(1.25,(sc.end-sc.start)*.6),t0=sc.start-.05,arr=t0+D*.92;sfx(sc.start+.05,'air',.55);sfx(arr,'glint',.7);
  return{dark:PLAN._theme.mode==='dark',behind:front,front,draw(t){const p=E.io(prog(t,t0,D+.1)),dr=1+.05*prog(t,t0+D,4),k=Math.exp(lerp(Math.log(kA),Math.log(kB),p))*dr,X=lerp(cA[0],cB[0],p),Y=lerp(cA[1],cB[1],p),sy=lerp(H*.28,y0,p),f=q=>[(q[0]-X)*k+W/2,(q[1]-Y)*k+sy];g.setAttribute('transform',`translate(${W/2-X*k} ${sy-Y*k}) scale(${k})`);
    hi.forEach(h=>h.setAttribute('opacity',E.out(prog(t,arr,.35))));rt.forEach(r=>{const q=E.io(prog(t,t0+.02+r.d,D*.95)),[a0,cc,b0]=[f(r.A0),f(r.C),f(r.B0)],lx=lerp(a0[0],cc[0],q),ly=lerp(a0[1],cc[1],q),ex=(1-q)**2*a0[0]+2*q*(1-q)*cc[0]+q*q*b0[0],ey=(1-q)**2*a0[1]+2*q*(1-q)*cc[1]+q*q*b0[1];r.p.setAttribute('d',`M${a0}Q${lx} ${ly} ${ex} ${ey}`);for(const e of[r.c,r.g]){e.setAttribute('cx',ex);e.setAttribute('cy',ey)}});
    const b=f(cB);rings.forEach((r,i)=>{const q=((t-arr)*.9+i*.5)%1;r.setAttribute('cx',f(rt[0].B0)[0]);r.setAttribute('cy',f(rt[0].B0)[1]);r.setAttribute('r',Math.max(0,q)*90*U);r.setAttribute('opacity',t>arr?1-q:0)})}}}

/* ---------- social UI ---------- */
const IC={like:'<path d="M7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3m0 11V11m0 11h10.3a3 3 0 0 0 3-2.5l1.2-7A3 3 0 0 0 18.500 9H14V5a3 3 0 0 0-3-3L7 11"/>',comment:'<path d="M21 11.500a8.500 8.500 0 0 1-12.600 7.400L3 21l2.100-5.400A8.500 8.500 0 1 1 21 11.500Z"/>',share:'<path d="M13 5l8 7-8 7v-4c-5 0-8 1.500-10 5 .5-6 4-10.500 10-11V5Z"/>',heart:'<path d="M12 20.500S3.500 15.600 3.500 9.300A4.600 4.600 0 0 1 12 6.800a4.600 4.600 0 0 1 8.500 2.500c0 6.300-8.500 11.200-8.500 11.200Z"/>'};
const icon=(n,s,c,fill)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="${fill?c:'none'}" stroke="${c}" stroke-width="${fill?1.2:1.7}" stroke-linejoin="round" stroke-linecap="round" style="display:block">${IC[n]}</svg>`;
const badge=(n,s)=>{const g=n==='like'?['#29a3ff','#0a5cf0']:['#ff5a72','#e01038'];return`<div style="width:${s}px;height:${s}px;border-radius:50%;background:linear-gradient(150deg,${g[0]},${g[1]});display:flex;align-items:center;justify-content:center;box-shadow:0 ${s*.1}px ${s*.22}px rgba(20,30,60,.32)">${icon(n,s*.56,'#fff',true)}</div>`};
function postHTML(p,w,ih){const k=w/900,av=p.avatar?`<img src="${A(p.avatar)}" style="width:100%;height:100%;object-fit:cover">`:'';const L=PLAN.uiLabels||['Like','Comment','Share'];
  return`<div class="ui" style="background:#fff;width:${w}px"><div style="display:flex;align-items:center;gap:${22*k}px;padding:${26*k}px ${34*k}px ${22*k}px"><div style="width:${86*k}px;height:${86*k}px;border-radius:50%;overflow:hidden;background:linear-gradient(140deg,${PLAN._theme.hi},${PLAN._theme.lo})">${av}</div><div style="flex:1"><div style="font-weight:680;font-size:${36*k}px;line-height:1.2;white-space:nowrap">${p.name||'Your Page'}</div><div style="font-size:${26*k}px;color:#6b7280">${p.time||'2h'}</div></div><div style="font-size:${40*k}px;color:#6b7280;font-weight:700">···</div></div><div class="pimg" style="width:100%;height:${ih}px;overflow:hidden;background:#dfe5da"><img src="${A(p.image)}" style="width:100%;height:${ih}px;object-fit:cover;object-position:50% ${(p.focusY??.5)*100}%"></div><div style="padding:${20*k}px ${34*k}px 0;display:flex">${badge('like',38*k)}<div style="margin-left:${-8*k}px">${badge('heart',38*k)}</div></div><div class="acts" style="display:flex;justify-content:space-around;padding:${14*k}px ${20*k}px ${20*k}px">${['like','comment','share'].map((n,i)=>`<div class="a-${n}" style="display:flex;align-items:center;gap:${12*k}px;font-size:${32*k}px;color:#4b5563;font-weight:540;padding:${14*k}px ${26*k}px;border-radius:${14*k}px">${icon(n,38*k,'#4b5563')}<span>${L[i]}</span></div>`).join('')}</div></div>`}
function pendImgs(root){for(const i of root.querySelectorAll('img'))PEND.push(i.decode().catch(()=>WARN.push('image failed to load: '+i.src)))}
function phone(sc,root){mint(root);const L=el(root,'fill',{perspective:u(2600)}),front=el(root,'fill'),pw=u(650),ph=u(1330),pts=sc.posts,t0=sc.start+.02;
  const P=el(L,'abs'+(sc.glassFrame?' glass-bezel':''),{left:W*(sc.x??.52)-pw/2,top:H*(sc.y??.345),width:pw,height:ph,...(sc.glassFrame?{}:{background:'#07090a',boxShadow:`${u(-26)}px ${u(34)}px ${u(70)}px rgba(${PLAN._theme.shadow},.34),inset 0 0 0 ${u(3)}px #3a4040`}),borderRadius:u(104),padding:u(20),transformOrigin:'50% 40%'}),scn=el(P,'',{position:'relative',width:'100%',height:'100%',overflow:'hidden',borderRadius:u(84),background:'#c9ccd3'}),feed=el(scn,'abs',{left:0,top:u(168),display:'flex',flexDirection:'column',gap:u(40)}),iw=pw-u(40);
  feed.innerHTML=pts.concat(pts[0]).map(p=>postHTML(p,iw,u(500))).join('');el(scn,'abs ui',{left:0,right:0,top:0,height:u(168),background:'#fff',padding:`${u(92)}px ${u(34)}px 0`,fontWeight:760,fontSize:u(52),color:sc.appColor||'#1466e8',letterSpacing:'-.03em',lineHeight:1},sc.app||'social');el(scn,'abs',{left:'50%',top:u(22),width:u(178),height:u(50),marginLeft:u(-89),borderRadius:u(30),background:sc.glassFrame?'rgba(15,23,42,.12)':'#000',...(sc.glassFrame?{border:`1px solid rgba(255,255,255,.72)`}:{})});pendImgs(P);
  const last=pts.length-1,hop=sc.scrollStep??.34,likeAt=sc.likeAt??(sc.reactAt??t0+.4+last*hop)+1.1,rAt=sc.reactAt??t0+.4+last*hop+.15;let ys=[];UPD.push({layout(){ys=[...feed.children].map(c=>c.offsetTop)}});for(let i=0;i<last;i++)sfx(t0+.35+i*hop,'tick',.6);
  const R=rnd(21),RX=[];if(sc.reactions!==false)for(let i=0,a=rAt;a<sc.end&&i<40;i++,a+=.17){const side=i%2?1:-1;RX.push({e:el(L,'abs',{},badge(R()<.42?'like':'heart',u(lerp(96,128,R())))),a,x:side<0?W*lerp(.05,.13,R()):W*lerp(.87,.95,R()),w:R()*6});if(i%3===0)sfx(a,'bubble',.55)}
  const B=el(L,'abs',{left:W*.72,top:H*.665},badge('like',u(214)));sfx(likeAt,'glint',.9);const lk=feed.children[last].querySelector('.a-like');
  return{dark:PLAN._theme.mode==='dark',behind:front,front,draw(t){const p=E.expo(prog(t,t0,.8)),d=t-t0;st(P,{transform:`translateY(${u(560)*(1-p)}px) rotateX(${7}deg) rotateY(${lerp(-24,-13,p)+d*.7}deg) rotateZ(${lerp(17,4.5,E.out(prog(t,t0,1.3)))-d*.25}deg) scale(${1+.015*d})`,opacity:prog(t,t0,.12)});let y=ys[0]||0;for(let i=1;i<=last;i++)y+=((ys[i]||0)-(ys[i-1]||0))*E.io(prog(t,t0+.25+(i-1)*hop,hop*1.35));feed.style.transform=`translateY(${-y}px)`;
    for(const r of RX){const q=t-r.a,k=E.back(prog(t,r.a,.4),1.6),life=1.9;st(r.e,{display:q>0&&q<life?'block':'none',left:r.x-u(56)+Math.sin(q*2.2+r.w)*u(12),top:H*.86-H*.5*E.out(clamp(q/life)),transform:`scale(${k})`,opacity:1-prog(q,life-.45,.45)})}
    const on=sc.reactions!==false&&t>=likeAt;st(B,{display:on?'block':'none',transform:`translate(-50%,-50%) scale(${lerp(.1,1,E.pop(prog(t,likeAt,.7)))})`});lk.style.color=on?'#0a5cf0':'#4b5563';const s=lk.querySelector('svg');s.setAttribute('stroke',on?'#0a5cf0':'#4b5563');s.setAttribute('fill',on?'#0a5cf0':'none')}}}

/* ---------- cta: a post card, then a second option on a slanted panel ---------- */
function cta(sc,root){mint(root);const L=el(root,'fill'),w=u(884),ih=u(590),ih2=u(255),C=el(L,'card',{left:W/2-w/2,width:w,borderRadius:u(30)},postHTML(sc.post,w,ih)),pi=C.querySelector('.pimg'),cm=C.querySelector('.a-'+(sc.press||'comment'));pendImgs(C);const sAt=sc.splitAt,T=PLAN._theme.split;
  const S=sAt!=null?el(root,'fill',{background:`radial-gradient(90% 60% at 0% 45%,${T[0]},transparent 70%),radial-gradient(80% 70% at 100% 100%,${T[2]},transparent 75%),linear-gradient(90deg,${PLAN._theme.bg3},${T[1]} 60%)`}):null,ic=S?el(root,'abs',{left:W*.5}):null,front=el(root,'fill');
  if(ic){if(sc.icon){const i=img(ic,A(sc.icon),{width:u(250),display:'block',filter:`drop-shadow(0 ${u(14)}px ${u(20)}px rgba(60,40,140,.3))`})}else ic.innerHTML=`<svg width="${u(262)}" height="${u(262)}" viewBox="0 0 100 100" style="filter:drop-shadow(0 ${u(12)}px ${u(18)}px rgba(40,60,140,.32));display:block"><defs><linearGradient id="cg" x1="0" y1="0" x2=".8" y2="1"><stop offset="0" stop-color="${PLAN._theme.hi}"/><stop offset="1" stop-color="${PLAN._theme.lo}"/></linearGradient></defs><path d="M50 6C24 6 5 24 5 48c0 13 6 24 15 32v15l15-8c5 1 10 2 15 2 26 0 45-17 45-41S76 6 50 6Z" fill="url(#cg)"/><g fill="#fff"><circle cx="29" cy="48" r="6.500"/><circle cx="50" cy="48" r="6.500"/><circle cx="71" cy="48" r="6.500"/></g></svg>`;sfx(sAt,'whoosh',.75);sfx(sAt+.28,'glint',.9)}
  const pAt=sc.pressAt??sc.start+.75;sfx(pAt,'tick',.8);
  return{dark:PLAN._theme.mode==='dark',behind:front,front,draw(t){const s=sAt!=null?E.expo(prog(t,sAt,.75)):0,p=E.back(prog(t,sc.start,.8),.9);st(C,{top:lerp(H*.125,H*.04,s)+u(150)*(1-p),transform:`scale(${lerp(.92,1,p)})`});pi.style.height=lerp(ih,ih2,s)+'px';pi.firstChild.style.transform=`translateY(${-lerp(0,(ih-ih2)*.42,s)}px)`;
    cm.style.background=`rgba(15,25,15,${.075*E.out(prog(t,pAt,.18))})`;cm.style.transform=`scale(${1-.07*Math.sin(Math.PI*prog(t,pAt,.3))})`;
    if(S){const y=lerp(1.12,.535,s)*100;st(S,{clipPath:`polygon(0 ${y}%,100% ${y-5.6}%,100% 100%,0 100%)`});const k=E.pop(prog(t,sAt+.28,.8));st(ic,{top:H*(sc.iconY??.632),transform:`translate(-50%,-50%) scale(${lerp(.15,1,k)}) rotate(${Math.sin((t-sAt)*2)*2}deg)`,opacity:prog(t,sAt+.28,.1)})}}}}

/* ---------- blueprint: line drawing sweeps in, a scan line makes it real ---------- */
function blueprint(sc,root){mint(root);const L=el(root,'fill'),front=el(root,'fill'),w=(sc.size??.98)*W,cy=(sc.y??.6)*H,t0=sc.drawAt??sc.start+.05,sAt=sc.scanAt??t0+1,D=.72;const sh=el(L,'abs',{background:`radial-gradient(closest-side,rgba(${PLAN._theme.shadow},.36),rgba(${PLAN._theme.shadow},0))`}),sk=img(L,A(sc.src+'#sketch'),{position:'absolute',width:w,left:W/2-w/2}),re=img(L,A(sc.src),{position:'absolute',width:w,left:W/2-w/2}),ln=el(L,'abs',{left:0,right:0,height:u(9),background:PLAN._theme.lo,boxShadow:`0 0 ${u(26)}px ${u(6)}px ${PLAN._theme.hi}`});let h=0;
  const pp=sc.person||sc.pop,pe=pp?img(L,A(pp.src),{position:'absolute',filter:`drop-shadow(0 ${u(14)}px ${u(18)}px rgba(0,0,0,.3))`}):null;let ph=0,pw=0;UPD.push({layout(){h=w*(re.naturalHeight/re.naturalWidth);st(sk,{top:cy-h/2});st(re,{top:cy-h/2});st(sh,{left:W*.04,width:W*.92,top:cy+h*.30,height:h*.4});if(pe){ph=(pp.h??.42)*H;pw=ph*pe.naturalWidth/pe.naturalHeight;st(pe,{height:ph,left:(pp.x??.5)*W-pw/2,top:(pp.bottom??.755)*H-ph,transformOrigin:'50% 100%'})}}});
  sfx(t0,'scan',.8);sfx(sAt,'scan',1);if(pp)sfx(pp.at,'glint',1);
  return{dark:PLAN._theme.mode==='dark',behind:front,front,draw(t){const d=E.io(prog(t,t0,.65)),s=E.io(prog(t,sAt,D)),z=1+.02*(t-sc.start);sk.style.clipPath=`inset(0 ${100*(1-d)}% ${100*s}% 0)`;re.style.clipPath=`inset(${100*(1-s)}% 0 0 0)`;re.style.opacity=s>0?1:0;sh.style.opacity=E.out(prog(t,sAt+.1,.4));st(ln,{top:cy+h/2-h*s-u(4),opacity:s>0&&s<1?1:0});L.style.transformOrigin=`50% ${cy}px`;L.style.transform=`scale(${z})`;
    if(pe){const k=E.pop(prog(t,pp.at,.8));st(pe,{opacity:prog(t,pp.at,.1),transform:`scale(${lerp(.3,1,k)})`})}}}}

/* ---------- glasschart: 4-layer Light/Dark Liquid Glass card + progressive assemble + Feather icon / Nano Banana image ---------- */
function glasschart(sc,root){
  const isDark=(sc.theme==='dark')||(sc.theme!=='light'&&PLAN._theme.mode==='dark');
  let sh=null;
  if(isDark){
    const bg=el(root,'fill',{background:`radial-gradient(900px 680px at 50% 24%,${PLAN._theme.lo}38,transparent 70%),linear-gradient(172deg,#111827,#070a12 85%)`});
    if(sc.shader!==false&&window.createShaderBg){
      const cv=el(bg,'fill',{width:'100%',height:'100%',display:'block'},'','canvas');cv.width=Math.round(W/2);cv.height=Math.round(H/2);
      sh=window.createShaderBg(cv,{colorA:'#090d16',colorB:PLAN._theme.lo||'#1d4ed8',colorC:'#4c1d95'});
    }
  }else{
    mint(root,sc);
  }
  const front=el(root,'fill');
  const CARD_TONES={
    peach:{cls:'card-peach',title:'#431407',sub:'#7c2d12',accent:'#ea580c'},
    lav:{cls:'card-lav',title:'#1e1b4b',sub:'#3730a3',accent:'#4f46e5'},
    amber:{cls:'card-amber',title:'#451a03',sub:'#92400e',accent:'#d97706'},
    mint:{cls:'card-mint',title:'#064e3b',sub:'#065f46',accent:'#2f8f6b'},
    white:{cls:'card-white',title:'#0f2d6b',sub:'#3b5580',accent:'#1d4ed8'},
  };
  const isCardless=!!sc.cardless&&!isDark;
  const cw=Math.round(W*.86),ch=Math.round(H*(sc.compare?.48:sc.subtitle||sc.progress!=null||sc.timeline||sc.iconImage?.length?.44:.38)),cy=Math.round(H*.555);
  const variant=sc.card||sc.tone||PLAN.cardTone||'white';
  const styleMode=sc.cardStyle||sc.glass||'specular';
  const tw=TW_PALETTES[variant];
  const ct=CARD_TONES[variant]||(tw?{cls:'card-white',title:tw[3],sub:tw[2],accent:tw[2]}:CARD_TONES.white);
  let gClass,cardCss={left:(W-cw)/2,top:cy-ch/2,width:cw,height:ch,padding:`${u(38)}px ${u(40)}px`,display:'flex',flexDirection:'column',justifyContent:'space-between',gap:u(18)};
  if(isCardless){gClass='';cardCss={left:(W-cw)/2,top:cy-ch/2,width:cw,height:ch,padding:`${u(26)}px ${u(20)}px`,display:'flex',flexDirection:'column',justifyContent:'space-between',gap:u(18),background:'transparent',border:'none',boxShadow:'none'}}
  else if(isDark)gClass=sc.glass==='liquid'?'liquid-glass':'solid-glass-strong';
  else if(styleMode==='shadow-xs'){gClass='card-shadow-xs'+(variant!=='white'&&CARD_TONES[variant]?' '+variant:'');if(!CARD_TONES[variant]&&tw)cardCss.background=tw[0]}
  else if(styleMode==='frosted')gClass='card-frosted';
  else if(styleMode==='liquid')gClass='light-liquid-glass';
  else if(styleMode==='solid')gClass='light-solid-glass';
  else{gClass=ct.cls;if(!CARD_TONES[variant]&&tw){cardCss.background=`linear-gradient(155deg,#FFFFFF 0%,${tw[0]} 52%,${tw[1]} 100%)`;cardCss.boxShadow=`0 0 0 1px rgba(${tw[4]},.16),0 1px 2px rgba(20,33,61,.04),0 8px 20px -6px rgba(${tw[4]},.16),inset 0 1.5px 0 #FFFFFF`;cardCss.color=tw[3]}}
  const pClass=isDark?'solid-glass-pill':'light-glass-pill';
  const titleCol=isDark?'#f8fafc':ct.title;
  const subCol=isDark?'rgba(226,232,240,.82)':ct.sub;
  const accent=sc.down?'#e11d48':(isDark?(PLAN._theme.hi||'#38bdf8'):(styleMode==='liquid'||styleMode==='solid'?(PLAN._theme.lo||'#1d4ed8'):ct.accent));
  const card=el(front,'abs'+(gClass?' '+gClass:''),cardCss);

  // Layer 4: subtle giant watermark icon for depth
  if(window.renderIcon&&!isDark&&!isCardless){
    const wm=el(card,'lg-wm');
    wm.innerHTML=window.renderIcon(sc.icon||(sc.down?'trending-down':'trending-up'),{lib:sc.iconLib||'feather',size:Math.round(u(250)),color:accent,strokeWidth:1.3});
  }

  // Layer 1: top row (icon pill + title + optional status badge; minimal centered pills in cardless mode)
  const hdr=el(card,'',{display:'flex',alignItems:'center',justifyContent:isCardless?'center':'flex-start',gap:u(14),position:'relative',zIndex:1});
  const icWrap=isCardless?null:el(hdr,pClass,{width:u(60),height:u(60),display:'grid',placeItems:'center',flexShrink:0});
  if(icWrap&&window.renderIcon)icWrap.innerHTML=window.renderIcon(sc.icon||'trending-up',{lib:sc.iconLib||'feather',size:Math.round(u(30)),color:accent,strokeWidth:2.2});
  if(!isCardless)el(hdr,'',{fontSize:u(36),fontWeight:700,color:titleCol,letterSpacing:'-.01em',flex:1,whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis'},sc.title||'');
  else if(sc.title)el(hdr,'',{display:'inline-flex',alignItems:'center',gap:u(10),padding:`${u(9)}px ${u(22)}px`,borderRadius:'999px',background:'rgba(255,255,255,.78)',border:'1px solid rgba(255,255,255,.95)',boxShadow:'0 6px 18px -6px rgba(20,33,61,.14)',fontSize:u(26),fontWeight:700,color:titleCol},sc.title);
  const badgeEl=sc.badge?el(hdr,'lg-badge',isDark?{background:'rgba(56,189,248,.16)',color:'#7dd3fc',borderColor:'rgba(56,189,248,.3)'}:(isCardless?{background:'rgba(255,255,255,.82)',borderColor:'rgba(255,255,255,.96)',boxShadow:'0 6px 16px -6px rgba(20,33,61,.14)',fontSize:u(24),padding:`${u(8)}px ${u(20)}px`}:{}),sc.badge):null;

  // Layer 2: center content (chart OR hero metric + optional 3D icon + subtitle)
  const chartBox=el(card,'',{flex:1,minHeight:0,overflow:'hidden',display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',gap:u(14),willChange:'clip-path',position:'relative',zIndex:1});
  const hasSeries=Array.isArray(sc.values)&&sc.values.length>=2;
  let mainEl=null,subEl=null,imgEl=null;
  if(hasSeries&&window.renderChart){
    const lbls=Array.isArray(sc.labels)&&sc.labels.length===sc.values.length?sc.labels:sc.values.map((_,i)=>String(i+1));
    window.renderChart(chartBox,{lib:sc.chartLib||'chartjs',type:sc.chartType||'area',labels:lbls,values:sc.values,color:accent,width:Math.round(cw-u(84)),height:Math.round(ch-u(sc.compare?295:190))});
  }else{
    if(sc.iconImage){
      imgEl=img(chartBox,A(sc.iconImage),{width:u(sc.iconSize??210),maxWidth:'100%',maxHeight:u(sc.iconMaxH??420),height:'auto',objectFit:'contain',filter:'drop-shadow(0 '+u(18)+'px '+u(28)+'px rgba(29,78,216,.20))'});
    }
    if(sc.metric!=null&&String(sc.metric).trim()!==''){
      mainEl=el(chartBox,'',{fontSize:u(sc.iconImage?96:124),fontWeight:850,color:accent,lineHeight:1.06,textAlign:'center',letterSpacing:'-.015em',textShadow:isDark?`0 ${u(6)}px ${u(28)}px ${accent}55`:`0 ${u(6)}px ${u(22)}px rgba(29,78,216,.14)`},String(sc.metric));
    }else if(!sc.iconImage&&window.renderIcon){
      mainEl=el(chartBox,'');mainEl.innerHTML=window.renderIcon(sc.icon||(sc.down?'trending-down':'trending-up'),{lib:sc.iconLib||'feather',size:Math.round(u(130)),color:accent,strokeWidth:1.8});
    }
    if(sc.subtitle){
      subEl=el(chartBox,'',{fontSize:u(32),fontWeight:500,color:subCol,textAlign:'center',lineHeight:1.25},sc.subtitle);
    }
  }

  // Layer 3: bottom progress bar, compare pills, OR timeline travel scale (zero dummy values!)
  let fillEl=null,tlEl=null,tlFill=null,cmpEl=null;
  if(Array.isArray(sc.compare)&&sc.compare.length===2){
    cmpEl=el(card,'',{display:'grid',gridTemplateColumns:'1fr auto 1fr',alignItems:'center',gap:u(16),position:'relative',zIndex:1});
    el(cmpEl,'',{borderRadius:'999px',padding:`${u(18)}px ${u(22)}px`,textAlign:'center',fontSize:u(30),fontWeight:800,background:'#fff1f2',color:'#be123c',border:'1.5px solid #fecdd3',boxShadow:isCardless?'0 8px 20px -8px rgba(190,18,60,.18)':''},sc.compare[0]);
    el(cmpEl,'',{fontSize:u(36),fontWeight:800,color:'#2563eb'},'→');
    el(cmpEl,'',{borderRadius:'999px',padding:`${u(18)}px ${u(22)}px`,textAlign:'center',fontSize:u(30),fontWeight:800,background:'#ecfdf5',color:'#047857',border:'1.5px solid #a7f3d0',boxShadow:isCardless?'0 8px 20px -8px rgba(4,120,87,.18)':''},sc.compare[1]);
  }else if(Array.isArray(sc.timeline)&&sc.timeline.length===2){
    tlEl=el(card,'',{display:'flex',flexDirection:'column',gap:u(10),position:'relative',zIndex:1});
    const row=el(tlEl,'',{display:'flex',justifyContent:'space-between',alignItems:'center',fontSize:u(26),fontWeight:700,color:subCol});
    el(row,'',{},sc.timeline[0]);el(row,'',{color:accent},sc.timeline[1]);
    const tr=el(tlEl,'lg-track');tlFill=el(tr,'lg-fill',{width:'0%'});
  }else if(sc.progress!=null){
    const tr=el(card,'lg-track',{position:'relative',zIndex:1});
    fillEl=el(tr,'lg-fill',{width:'0%'});
  }

  // Subtle continuous diagonal light sweep (prevents dead static frames; cards only)
  const sweep=isCardless?null:el(card,'abs',{top:'-20%',bottom:'-20%',width:'38%',pointerEvents:'none',zIndex:0,background:'linear-gradient(105deg,transparent,rgba(255,255,255,.32) 50%,transparent)',transform:'translateX(-160%)'});
  // Progressive assemble SFX
  sfx(sc.start+.08,'whoosh',.55);sfx(sc.start+.24,'glint',.55);if(badgeEl)sfx(sc.start+.18,'tick',.32);
  return{dark:isDark,behind:front,front,draw(t){
    if(sh)sh.draw(t-sc.start);
    const dur=Math.max(.8,sc.end-sc.start),dp=clamp((t-sc.start)/dur);
    const p=E.back(prog(t,sc.start+.04,.52),.8);
    card.style.opacity=E.softLand(prog(t,sc.start+.04,.20));
    card.style.transform=`translateY(${u(44)*(1-p)}px) scale(${lerp(.94,1,p)*logScale(1,1.032,dp)})`;
    if(sweep)sweep.style.transform=`translateX(${lerp(-140,360,E.softInOut(dp))}%)`;
    // Staggered progressive assemble (icon/hdr -> badge -> main -> subtitle -> bar)
    const ph=E.out(prog(t,sc.start+.08,.32));
    hdr.style.opacity=ph;hdr.style.transform=`translateY(${u(14)*(1-ph)}px)`;
    if(badgeEl){const pb=E.back(prog(t,sc.start+.16,.34),1.4);badgeEl.style.opacity=prog(t,sc.start+.16,.18);badgeEl.style.transform=`scale(${lerp(.6,1,pb)})`}
    if(imgEl){const pi=E.pop(prog(t,sc.start+.14,.55));imgEl.style.opacity=prog(t,sc.start+.14,.18);imgEl.style.transform=`translateY(${u(18)*(1-pi)+u(5)*Math.sin((t-sc.start)*2.2)}px) scale(${lerp(.78,1,pi)})`}
    if(mainEl){const pm=E.back(prog(t,sc.start+.20,.42),1.05);mainEl.style.opacity=prog(t,sc.start+.20,.20);mainEl.style.transform=`translateY(${u(22)*(1-pm)}px) scale(${lerp(.88,1,pm)})`}
    if(subEl){const ps=E.out(prog(t,sc.start+.30,.32));subEl.style.opacity=ps;subEl.style.transform=`translateY(${u(12)*(1-ps)}px)`}
    const barDur=Math.min(.75,Math.max(.35,(sc.end-sc.start)*.42));
    if(fillEl){const pf=E.expo(prog(t,sc.start+.32,barDur));fillEl.style.width=`${Math.round(clamp(sc.progress,0,1)*100*pf)}%`}
    if(tlFill){const pt=E.expo(prog(t,sc.start+.28,barDur));tlFill.style.width=`${Math.round(100*pt)}%`}
    if(hasSeries){
      const cp=E.io(prog(t,sc.start+.12,Math.min(.9,Math.max(.4,(sc.end-sc.start)*.55))));
      chartBox.style.clipPath=`inset(0 ${100*(1-cp)}% 0 0)`;
    }
  }}
}

/* ---------- textmask (optional): live video/photo playing inside big display type ---------- */
function textmask(sc,root){mint(root);const front=el(root,'fill'),isDark=PLAN._theme.mode==='dark';
  const wrap=el(front,'fill',{display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',padding:`0 ${u(72)}px`});
  const kick=sc.kicker?el(wrap,'',{fontSize:u(42),fontWeight:700,color:isDark?'#bfdbfe':'#1d4ed8',marginBottom:u(22),padding:`${u(10)}px ${u(28)}px`,borderRadius:'999px',background:isDark?'rgba(255,255,255,.12)':'rgba(239,246,255,.94)',border:`1.5px solid ${isDark?'rgba(255,255,255,.22)':'#bfdbfe'}`},sc.kicker):null;
  const word=el(wrap,'',{fontSize:u(sc.fontSize||240),fontWeight:'var(--herow)',lineHeight:1.12,padding:`${u(18)}px ${u(12)}px`,textAlign:'center',backgroundSize:'cover',backgroundPosition:`${(sc.focus?.[0]??.5)*100}% ${(sc.focus?.[1]??.32)*100}%`,WebkitBackgroundClip:'text',backgroundClip:'text',color:'transparent',filter:`drop-shadow(0 ${u(16)}px ${u(28)}px rgba(15,45,107,.22))`},sc.text);
  const sub=sc.subtitle?el(wrap,'',{marginTop:u(18),fontSize:u(40),fontWeight:600,color:isDark?'#e2e8f0':'#1e3a8a',textAlign:'center',lineHeight:1.35},sc.subtitle):null;
  const isV=!sc.src&&PLAN.source||!!PLAN._broll?.[sc.src];let lastSrc='';
  const load=async t=>{const src=sc.src?(PLAN._broll?.[sc.src]?PLAN._brollFrame(sc,t):A(sc.src)):PLAN._frames(sc,t).rgb;
    if(src!==lastSrc){lastSrc=src;word.style.backgroundImage=`url("${src}")`;const im=new Image();im.src=src;await im.decode().catch(()=>{})}};
  sfx(sc.start+.05,'whoosh',.75);
  return{dark:isDark,behind:front,front,load:isV||sc.src?load:null,draw(t){const dur=Math.max(.5,sc.end-sc.start),p=clamp((t-sc.start)/dur),en=E.softLand(prog(t,sc.start,.45)),ex=sc.zoomOut?E.accelExit(prog(t,sc.end-.38,.38)):0;
    const scVal=logScale(.88,sc.zoomOut?1.45:1.06,p)+(ex*2.6);word.style.opacity=E.softLand(prog(t,sc.start,.22))*(1-ex*.85);
    word.style.transform=`translateY(${u(44)*(1-en)}px) scale(${scVal})`;
    if(kick){kick.style.opacity=E.softLand(prog(t,sc.start+.06,.24))*(1-ex);kick.style.transform=`translateY(${u(16)*(1-en)}px)`}
    if(sub){sub.style.opacity=E.softLand(prog(t,sc.start+.20,.28))*(1-ex);sub.style.transform=`translateY(${u(16)*(1-E.softLand(prog(t,sc.start+.20,.32)))}px)`}}}}

/* ---------- brollsplit: 2-pane real video/photo vertical split + frosted rounded-full pills ---------- */
function brollsplit(sc,root){
  const wrap=el(root,'fill',{display:'grid',gridTemplateRows:'1fr 1fr'});
  const mkPane=(src,pos,from,scrim)=>{const p=el(wrap,'',{position:'relative',overflow:'hidden'}),isV=!!PLAN._broll?.[src],im=isV?el(p,'media',{},'','img'):img(p,A(src),{},'media');st(im,{objectPosition:pos||'50% 50%'});el(p,'fill',{background:scrim});return{im,isV,src,from:from??0}};
  const p1=mkPane(sc.topSrc,sc.topPos||'50% 42%',sc.topFrom,'linear-gradient(180deg,rgba(10,16,30,.82) 0%,rgba(10,16,30,.46) 32%,rgba(10,16,30,.10) 60%,rgba(10,16,30,.36) 100%)');
  const p2=mkPane(sc.botSrc,sc.botPos||'50% 55%',sc.botFrom,'linear-gradient(0deg,rgba(10,16,30,.74) 0%,rgba(10,16,30,.10) 55%,rgba(10,16,30,.28) 100%)');
  el(root,'abs',{left:0,right:0,top:'50%',height:u(5),marginTop:u(-2.5),background:'rgba(255,255,255,.88)',boxShadow:`0 0 ${u(22)}px rgba(147,180,255,.75)`,zIndex:4});
  const front=el(root,'fill');front.style.zIndex=6;
  const mkP=(txt,css)=>txt?el(front,'pill glass',{fontSize:u(38),padding:`${u(14)}px ${u(36)}px`,height:'auto',...css},txt):null;
  const b1=mkP(sc.topLabel,{left:'50%',top:`calc(50% - ${u(110)}px)`,transform:'translateX(-50%)'});
  const b2=mkP(sc.botLabel,{left:'50%',top:`calc(50% + ${u(38)}px)`,transform:'translateX(-50%)'});
  const b3=mkP(sc.bottomPill,{left:'50%',bottom:u(270),transform:'translateX(-50%)',background:'rgba(16,185,129,.36)',borderColor:'rgba(167,243,208,.88)'});
  const t1=sc.topAt??sc.start+.12,t2=sc.botAt??sc.start+.48,t3=sc.pillAt??sc.start+.92;
  sfx(t1,'tap_soft',.6);if(b2)sfx(t2,'tap_soft',.65);if(b3)sfx(t3,'glint',.55);
  return{dark:true,behind:front,front,async load(t){const jobs=[];for(const q of[p1,p2])if(q.isV){const s=PLAN._brollFrame(sc,t,q.src,q.from);if(q.im._s!==s){q.im._s=s;q.im.src=s;jobs.push(q.im.decode().catch(()=>{}))}}await Promise.all(jobs)},draw(t){
    const dp=clamp((t-sc.start)/Math.max(.5,sc.end-sc.start));p1.im.style.transform=`scale(${logScale(1.06,1.0,dp)})`;p2.im.style.transform=`scale(${logScale(1.0,1.07,dp)})`;
    for(const[b,at]of[[b1,t1],[b2,t2],[b3,t3]])if(b){const p=E.back(prog(t,at,.36),1.35);st(b,{opacity:E.softLand(prog(t,at,.18)),transform:`translateX(-50%) scale(${lerp(.75,1,p)}) translateY(${u(16)*(1-E.softLand(prog(t,at,.3)))}px)`})}}}}

/* ---------- fork: 2-path liquid-water divergence timeline (e.g. 2026 -> 2031) ---------- */
function fork(sc,root){
  mint(root,sc);const front=el(root,'fill'),cl=!!sc.cardless,cw=Math.round(W*(cl?.88:.86)),cy=Math.round(H*.575);
  const card=el(front,'abs'+(cl?'':' card-white'),cl?{left:(W-cw)/2,top:cy-u(470),width:cw,height:u(940),padding:`${u(26)}px ${u(14)}px`,display:'flex',flexDirection:'column',justifyContent:'space-between',alignItems:'center'}:{left:(W-cw)/2,top:cy-u(470),width:cw,height:u(940),borderRadius:u(46),padding:`${u(42)}px ${u(38)}px`,display:'flex',flexDirection:'column',justifyContent:'space-between',alignItems:'center'});
  const yrStyle=`font-size:${u(cl?66:60)}px;font-weight:800;line-height:1.1;background:linear-gradient(180deg,var(--gltop,#93c5fd) 2%,var(--glmid,#3b82f6) 44%,var(--glbot,#1d4ed8) 96%);-webkit-background-clip:text;background-clip:text;color:transparent;`;
  const yrs=el(card,'',{display:'flex',alignItems:'center',gap:u(26),width:cl?'auto':'100%',justifyContent:'center',background:cl?'rgba(255,255,255,.80)':'linear-gradient(180deg,#fff,#f4f9ff)',borderRadius:'999px',padding:`${u(18)}px ${u(cl?48:36)}px`,border:'1.5px solid rgba(255,255,255,.95)',boxShadow:`0 ${u(12)}px ${u(26)}px ${u(-12)}px rgba(34,54,84,.18),inset 0 2px 0 #fff`});
  el(yrs,'',{cssText:yrStyle},sc.fromLabel||'২০২৬');
  el(yrs,'',{},`<svg width="${u(96)}" height="${u(32)}" viewBox="0 0 110 36"><defs><linearGradient id="fka" x1="0" x2="1"><stop offset="0" stop-color="#3b82f6"/><stop offset="1" stop-color="#1d4ed8"/></linearGradient></defs><line x1="6" y1="18" x2="94" y2="18" stroke="url(#fka)" stroke-width="6" stroke-linecap="round"/><polyline points="78 6 96 18 78 30" fill="none" stroke="#1d4ed8" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg>`);
  el(yrs,'',{cssText:yrStyle},sc.toLabel||'২০৩১');
  const fbox=el(card,'',cl?{width:'100%',flex:1,margin:`${u(16)}px 0`,display:'flex',alignItems:'center',justifyContent:'center'}:{width:'100%',flex:1,margin:`${u(22)}px 0 ${u(18)}px`,borderRadius:u(34),background:'linear-gradient(180deg,#fff,#f6fbff)',border:'1.5px solid rgba(0,100,228,.10)',padding:u(18),display:'flex',alignItems:'center',justifyContent:'center'});
  const id='fk'+Math.round(sc.start*100);
  fbox.innerHTML=`<svg width="100%" height="100%" viewBox="0 0 780 410"><defs><linearGradient id="${id}u" x1="0" y1="1" x2="1" y2="0"><stop offset="0%" stop-color="#93c5fd"/><stop offset="50%" stop-color="#2563eb"/><stop offset="100%" stop-color="#10b981"/></linearGradient><linearGradient id="${id}f" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#93c5fd" stop-opacity=".28"/><stop offset="100%" stop-color="#93c5fd" stop-opacity="0"/></linearGradient></defs><line x1="40" y1="90" x2="740" y2="90" stroke="#e2e8f0" stroke-width="2"/><line x1="40" y1="190" x2="740" y2="190" stroke="#e2e8f0" stroke-width="2"/><line x1="40" y1="290" x2="740" y2="290" stroke="#e2e8f0" stroke-width="2"/><path class="fa" d="M 110 290 C 290 290 420 120 675 78 L 675 290 Z" fill="url(#${id}f)"/><line class="fb" x1="110" y1="290" x2="675" y2="290" stroke="#fb7185" stroke-width="10" stroke-dasharray="18 14" stroke-linecap="round"/><path class="fg" d="M 110 290 C 290 290 420 120 670 80" fill="none" stroke="url(#${id}u)" stroke-width="14" stroke-linecap="round" pathLength="1" stroke-dasharray="1 1"/><polyline class="fh" points="632 76 678 78 656 122" fill="none" stroke="#10b981" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/><text x="515" y="338" text-anchor="middle" font-size="26" font-weight="700" fill="#be123c">${sc.badLine||'একই অভ্যাস = একই জায়গা'}</text><text x="415" y="102" text-anchor="middle" font-size="29" font-weight="800" fill="#047857">${sc.goodLine||'নতুন প্ল্যান → ড্রিম লাইফ ↗'}</text><circle cx="110" cy="290" r="32" fill="#93c5fd" opacity=".28"/><circle cx="110" cy="290" r="18" fill="#fff" stroke="#1d4ed8" stroke-width="7"/><rect x="44" y="340" width="132" height="50" rx="25" fill="url(#${id}u)"/><text x="110" y="374" text-anchor="middle" font-size="24" font-weight="800" fill="#fff">${sc.startLabel||'আজ'}</text><circle cx="675" cy="290" r="13" fill="#fff" stroke="#f43f5e" stroke-width="6"/><text x="675" y="384" text-anchor="middle" font-size="23" font-weight="700" fill="#64748b">${sc.toLabel||'২০৩১'}</text></svg>`;
  const fg=fbox.querySelector('.fg'),fa=fbox.querySelector('.fa'),fh=fbox.querySelector('.fh');
  const row=el(card,'',{display:'grid',gridTemplateColumns:'1fr 1fr',gap:u(20),width:'100%'});
  el(row,'',{borderRadius:u(32),padding:`${u(22)}px ${u(18)}px`,textAlign:'center',background:'#fff1f2',border:'1.5px solid #fecdd3'},`<div style="display:inline-block;padding:${u(6)}px ${u(20)}px;border-radius:999px;background:#ffe4e6;color:#be123c;font-size:${u(22)}px;font-weight:800;margin-bottom:${u(8)}px">${sc.badPill||'✕ একই অভ্যাস'}</div><div style="font-size:${u(34)}px;font-weight:800;color:#881337">${sc.badTitle||'একই জায়গা'}</div>`);
  el(row,'',{borderRadius:u(32),padding:`${u(22)}px ${u(18)}px`,textAlign:'center',background:'#ecfdf5',border:'1.5px solid #a7f3d0'},`<div style="display:inline-block;padding:${u(6)}px ${u(20)}px;border-radius:999px;background:#d1fae5;color:#047857;font-size:${u(22)}px;font-weight:800;margin-bottom:${u(8)}px">${sc.goodPill||'↗ নতুন প্ল্যান'}</div><div style="font-size:${u(34)}px;font-weight:800;color:#065f46">${sc.goodTitle||'ড্রিম লাইফ'}</div>`);
  sfx(sc.start+.08,'whoosh',.5);sfx(sc.start+.45,'glint',.55);
  return{dark:false,behind:front,front,draw(t){const dur=Math.max(.8,sc.end-sc.start),dp=clamp((t-sc.start)/dur),p=E.back(prog(t,sc.start+.04,.5),.85);
    card.style.opacity=E.softLand(prog(t,sc.start+.04,.2));card.style.transform=`translateY(${u(40)*(1-p)}px) scale(${lerp(.94,1,p)*logScale(1,1.03,dp)})`;
    const drw=E.softInOut(prog(t,sc.start+.22,Math.min(1.0,dur*.55)));fg.style.strokeDashoffset=1-drw;fa.style.opacity=drw;fh.style.opacity=prog(t,sc.start+.22+Math.min(1.0,dur*.55)*.75,.2)}}}

/* ---------- notionpad: Liquid-Glass iPad Pro bezel + rounded-full live-typed Notion UI ---------- */
function notionpad(sc,root){
  mint(root,sc);const front=el(root,'fill'),ipad=el(front,'abs glass-bezel',{left:W*.072,right:W*.072,top:H*.332,height:u(590),borderRadius:u(54),padding:u(20)});
  el(ipad,'abs',{top:'50%',left:u(8),width:u(9),height:u(9),marginTop:u(-4.5),borderRadius:'999px',background:'rgba(100,116,139,.35)',border:'1px solid rgba(255,255,255,.8)'});
  const scr=el(ipad,'',{width:'100%',height:'100%',borderRadius:u(36),background:'#fff',overflow:'hidden',display:'flex',flexDirection:'column',boxShadow:'inset 0 0 0 1.5px rgba(59,130,246,.10)'});
  const lg=sc.logo?A(sc.logo):'';
  const wb=el(scr,'',{height:u(60),flexShrink:0,background:'rgba(248,250,252,.96)',borderBottom:'1.5px solid #e2e8f0',padding:`0 ${u(20)}px`,gap:u(10),display:'flex',alignItems:'center',justifyContent:'space-between'},`<div style="display:flex;gap:${u(9)}px;flex-shrink:0">${['#f87171','#fbbf24','#34d399'].map(c=>`<i style="width:${u(14)}px;height:${u(14)}px;border-radius:999px;background:${c};display:block"></i>`).join('')}</div><div style="font-size:${u(18)}px;font-weight:600;color:#334155;background:#fff;border:1.5px solid #e2e8f0;border-radius:999px;padding:${u(6)}px ${u(20)}px;display:flex;align-items:center;gap:${u(8)}px;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${lg?`<img src="${lg}" style="width:${u(20)}px;height:${u(20)}px;flex-shrink:0">`:''}${sc.url||'notion.so / my-life-reset'}</div><div style="font-size:${u(18)}px;font-weight:700;color:#047857;background:#ecfdf5;border:1.5px solid #a7f3d0;padding:${u(5)}px ${u(14)}px;border-radius:999px;white-space:nowrap;flex-shrink:0">${sc.savedLabel||'Saved ✓'}</div>`);
  const ws=el(scr,'',{display:'flex',flex:1,minHeight:0});
  const nav=(sc.sidebar||['Inbox','Daily Log','Life Reset','Goals 5Y']).map(n=>`<div style="font-size:${u(18)}px;padding:${u(9)}px ${u(13)}px;border-radius:999px;white-space:nowrap;${n===(sc.activeNav||'Life Reset')?'background:#eff6ff;color:#1d4ed8;font-weight:700;border:1px solid #bfdbfe':'color:#64748b;font-weight:600'}">• ${n}</div>`).join('');
  el(ws,'',{width:u(178),flexShrink:0,background:'#f8fafc',borderRight:'1.5px solid #eef2f6',padding:`${u(22)}px ${u(12)}px`,display:'flex',flexDirection:'column',gap:u(10)},`<div style="display:flex;align-items:center;gap:${u(8)}px;padding:0 ${u(6)}px ${u(10)}px;border-bottom:1px solid #e2e8f0;font-size:${u(19)}px;font-weight:800;color:#0f172a;white-space:nowrap">${lg?`<img src="${lg}" style="width:${u(22)}px;height:${u(22)}px">`:''}My Notes</div>${nav}`);
  const mn=el(ws,'',{flex:1,minWidth:0,padding:`${u(24)}px ${u(26)}px ${u(20)}px`,display:'flex',flexDirection:'column',justifyContent:'center',gap:u(14),background:'linear-gradient(180deg,#fff,#f9fbff)'});
  el(mn,'',{display:'flex',alignItems:'center',gap:u(16),paddingBottom:u(12),borderBottom:'1.5px solid #eef2f6'},`<div style="width:${u(62)}px;height:${u(62)}px;border-radius:999px;background:#f8fafc;border:1.5px solid #e2e8f0;display:grid;place-items:center;flex-shrink:0">${lg?`<img src="${lg}" style="width:${u(38)}px;height:${u(38)}px">`:''}</div><div style="min-width:0"><div style="font-size:${u(40)}px;font-weight:800;color:#0f172a;line-height:1.1;white-space:nowrap">${sc.title||'My Life Reset'}</div><div style="font-size:${u(19)}px;color:#64748b;font-weight:500">${sc.subtitle||'আজ রাতে নিজের সাথে অনেস্ট কথা…'}</div></div>`);
  const items=(sc.items||[]).map((it,i)=>{
    const row=el(mn,'',{display:'flex',alignItems:'center',gap:u(14),padding:`${u(15)}px ${u(22)}px`,borderRadius:'999px',background:'#f8fafc',border:'1.5px solid #e2e8f0',fontSize:u(25),fontWeight:700,color:'#1e293b',whiteSpace:'nowrap',overflow:'hidden'});
    const chk=el(row,'',{width:u(36),height:u(36),borderRadius:'999px',border:'2.5px solid #94a3b8',background:'#fff',flexShrink:0});
    const tx=el(row,'',{});const cur=el(row,'',{width:u(4),height:u(32),borderRadius:'999px',background:'#2563eb',marginLeft:u(2),display:'none'});
    const at=it.at??sc.start+.25+i*.55,gs=graphemes(it.text),dur=Math.min(it.dur??.75,Math.max(.32,(sc.end-at-.12)));
    for(let k=0;k<gs.length;k+=3)sfx(at+k*dur/gs.length,'type'+(k/3%3+1),.45);
    return{row,chk,tx,cur,gs,at,dur,i}});
  el(mn,'',{alignSelf:'flex-start',marginTop:u(4),fontSize:u(20),fontWeight:600,color:'#64748b',background:'#fff',border:'1.5px dashed #cbd5e1',padding:`${u(8)}px ${u(22)}px`,borderRadius:'999px'},'+ Press / for more blocks…');
  sfx(sc.start+.05,'whoosh',.5);
  return{dark:false,behind:front,front,draw(t){const dur=Math.max(.6,sc.end-sc.start),dp=clamp((t-sc.start)/dur),p=E.back(prog(t,sc.start+.02,.52),.85);
    ipad.style.opacity=E.softLand(prog(t,sc.start+.02,.2));ipad.style.transform=`translateY(${u(48)*(1-p)}px) scale(${lerp(.94,1,p)*logScale(1,1.03,dp)})`;
    let actIdx=-1;items.forEach((it,i)=>{if(t>=it.at)actIdx=i});
    items.forEach((it,i)=>{const on=t>=it.at-.06,q=prog(t,it.at,it.dur),n=Math.floor(clamp(q)*it.gs.length);it.row.style.opacity=on?E.softLand(prog(t,it.at-.06,.18)):.28;it.tx.textContent=t>=it.at?it.gs.slice(0,Math.max(1,n)).join(''):'';const isA=i===actIdx;
      it.row.style.background=isA?'linear-gradient(135deg,#eef7ff,#fff)':'#f8fafc';it.row.style.border=isA?'2px solid #2563eb':'1.5px solid #e2e8f0';it.chk.style.borderColor=isA?'#2563eb':'#94a3b8';it.cur.style.display=isA&&((t*2.4)%1<.65)?'inline-block':'none'})}}}

/* ---------- wallet: Liquid-Glass iPhone + real avatar + geometric USD Fintech card + Feather SVG icons ---------- */
function wallet(sc,root){
  mint(root,sc);const front=el(root,'fill'),fi=(n,sz,c,sw=2.1)=>window.renderIcon?window.renderIcon(n,{lib:'feather',size:Math.round(u(sz)),color:c,strokeWidth:sw}):'';
  const ph=el(front,'abs glass-bezel',{left:'50%',top:H*.250,width:u(790),height:u(1125),marginLeft:u(-395),borderRadius:u(84),padding:u(22)});
  const scr=el(ph,'',{width:'100%',height:'100%',borderRadius:u(64),background:'#f4f5f7',padding:`${u(24)}px ${u(30)}px ${u(20)}px`,display:'flex',flexDirection:'column',gap:u(16),overflow:'hidden',position:'relative',fontFamily:`Inter,${PLAN._font.css}`,boxShadow:'inset 0 0 0 1.5px rgba(59,130,246,.08)'});
  el(scr,'',{width:u(160),height:u(38),borderRadius:'999px',background:'rgba(15,23,42,.12)',border:'1px solid rgba(255,255,255,.72)',margin:'0 auto'});
  el(scr,'',{display:'flex',justifyContent:'space-between',alignItems:'center',fontSize:u(20),fontWeight:700,color:'#0f172a',marginTop:u(-33),padding:`0 ${u(12)}px`},`<span>${sc.time||'6:00'}</span><span>••• 5G ▮</span>`);
  const av=sc.avatar?`<img src="${A(sc.avatar)}" style="width:100%;height:100%;object-fit:cover">`:'';
  el(scr,'',{display:'flex',justifyContent:'space-between',alignItems:'center',marginTop:u(10)},`<div style="display:flex;align-items:center;gap:${u(14)}px"><div style="width:${u(66)}px;height:${u(66)}px;border-radius:999px;overflow:hidden;border:2.5px solid #fff;box-shadow:0 ${u(6)}px ${u(14)}px ${u(-4)}px rgba(15,23,42,.2);background:#dbeafe">${av}</div><div><div style="font-size:${u(18)}px;color:#64748b">${sc.greeting||'Welcome Back'}</div><div style="font-size:${u(25)}px;font-weight:800;color:#0f172a">${sc.name||'Your Account'}</div></div></div><div style="width:${u(58)}px;height:${u(58)}px;border-radius:999px;background:#fff;display:grid;place-items:center;box-shadow:0 ${u(6)}px ${u(14)}px ${u(-4)}px rgba(15,23,42,.1);position:relative">${fi('bell',26,'#0f172a',2.0)}<span style="position:absolute;top:${u(12)}px;right:${u(13)}px;width:${u(10)}px;height:${u(10)}px;border-radius:999px;background:#e11d48;border:2px solid #fff"></span></div>`);
  const bc=el(scr,'',{borderRadius:u(32),minHeight:u(350),padding:`${u(40)}px ${u(32)}px ${u(36)}px`,display:'flex',flexDirection:'column',justifyContent:'space-between',color:'#fff',position:'relative',overflow:'hidden',background:'radial-gradient(circle at 86% 90%,#ffd4a8 0%,#fb7185 36%,#e11d48 76%,#9f1239 100%)',boxShadow:`0 ${u(24)}px ${u(48)}px ${u(-14)}px rgba(225,29,72,.42),inset 0 1.5px 0 rgba(255,255,255,.35)`});
  el(bc,'fill',{backgroundImage:'linear-gradient(rgba(255,255,255,.10) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.10) 1px,transparent 1px)',backgroundSize:`${u(38)}px ${u(38)}px`,maskImage:'radial-gradient(120% 90% at 80% 15%,#000 10%,transparent 78%)'});
  el(bc,'abs',{right:u(-18),top:u(-22),width:u(132),height:u(132),border:'1.5px solid rgba(255,255,255,.22)',borderRadius:u(20),transform:'rotate(14deg)'});
  el(bc,'abs',{right:u(42),bottom:u(-36),width:u(110),height:u(110),background:'rgba(255,255,255,.09)',border:'1.5px solid rgba(255,255,255,.18)',borderRadius:u(16),transform:'rotate(-12deg)'});
  el(bc,'',{position:'relative',zIndex:2,display:'flex',justifyContent:'space-between',alignItems:'center',fontSize:u(21),fontWeight:600},`<span style="display:flex;align-items:center;gap:${u(8)}px">Est. Total Value ${fi('eye',18,'#fff',2.2)}</span><span style="background:rgba(255,255,255,.22);border:1px solid rgba(255,255,255,.3);padding:${u(6)}px ${u(18)}px;border-radius:999px;font-size:${u(19)}px;font-weight:700">${sc.currency||'USD'} ⌄</span>`);
  const balEl=el(bc,'',{position:'relative',zIndex:2,fontSize:u(88),fontWeight:800,letterSpacing:'-.025em',margin:`${u(26)}px 0 ${u(22)}px`,lineHeight:1},sc.balance||'$0.00');
  el(bc,'',{position:'relative',zIndex:2,display:'flex',justifyContent:'space-between',alignItems:'center',fontSize:u(19),fontWeight:600},`<span style="display:flex;align-items:center;gap:${u(6)}px">${fi('arrow-down-right',20,'#fff',2.3)} ${sc.delta||'$0.00 (0.00%)'}</span><span style="display:flex;align-items:center;gap:${u(10)}px"><svg width="${u(36)}" height="${u(26)}" viewBox="0 0 36 26"><rect x="1" y="1" width="34" height="24" rx="5" fill="rgba(255,255,255,.24)" stroke="rgba(255,255,255,.6)" stroke-width="1.5"/><line x1="12" y1="1" x2="12" y2="25" stroke="rgba(255,255,255,.45)" stroke-width="1.3"/><line x1="24" y1="1" x2="24" y2="25" stroke="rgba(255,255,255,.45)" stroke-width="1.3"/><line x1="1" y1="13" x2="35" y2="13" stroke="rgba(255,255,255,.45)" stroke-width="1.3"/></svg>•••• ${sc.cardLast4||'4820'}</span>`);
  el(scr,'',{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:u(12)},[['plus','Deposit'],['arrow-up-right','Send'],['repeat','Convert']].map(([ic,lb])=>`<div style="background:#fff;border-radius:999px;padding:${u(16)}px ${u(10)}px;display:flex;align-items:center;justify-content:center;gap:${u(7)}px;font-size:${u(20)}px;font-weight:700;color:#0f172a;box-shadow:0 ${u(6)}px ${u(16)}px ${u(-6)}px rgba(15,23,42,.1)">${fi(ic,19,'#0f172a',2.2)} ${lb}</div>`).join(''));
  el(scr,'',{fontSize:u(24),fontWeight:800,color:'#0f172a',display:'flex',justifyContent:'space-between',alignItems:'center'},`<span>Transactions</span><span style="font-size:${u(19)}px;color:#64748b;font-weight:600">See All</span>`);
  const txs=(sc.transactions||[{title:'Overnight Luck',meta:'06:00 AM • Today',amount:'+$5,000.00',status:'Failed',icon:'x',tone:'red',strike:true},{title:'Real Work',meta:'Skill + Consistency',amount:'Pending',status:'Step by step',icon:'clock',tone:'slate'}]).map((tx,i)=>{
    const red=tx.tone==='red',row=el(scr,'',{background:'#fff',borderRadius:'999px',padding:`${u(18)}px ${u(24)}px`,display:'flex',alignItems:'center',justifyContent:'space-between',boxShadow:`0 ${u(6)}px ${u(18)}px ${u(-8)}px rgba(15,23,42,.08)`},`<div style="display:flex;align-items:center;gap:${u(16)}px"><div style="width:${u(62)}px;height:${u(62)}px;border-radius:999px;background:${red?'#fff1f2':'#f1f5f9'};display:grid;place-items:center;flex-shrink:0">${fi(tx.icon||(red?'x':'clock'),26,red?'#e11d48':'#475569',2.3)}</div><div><div style="font-size:${u(23)}px;font-weight:800;color:#0f172a">${tx.title}</div><div style="font-size:${u(17)}px;color:#64748b">${tx.meta}</div></div></div><div><div style="font-size:${u(23)}px;font-weight:800;text-align:right;color:${red?'#9f1239':'#059669'};${tx.strike?'text-decoration:line-through':''}">${tx.amount}</div><div style="font-size:${u(18)}px;font-weight:700;text-align:right;color:${red?'#e11d48':'#64748b'}">${tx.status}</div></div>`);
    return{row,at:tx.at??sc.start+.28+i*.32}});
  el(scr,'',{marginTop:'auto',background:'#fff',borderRadius:'999px',padding:`${u(10)}px ${u(26)}px`,display:'flex',justifyContent:'space-between',alignItems:'center',boxShadow:`0 ${u(12)}px ${u(28)}px ${u(-10)}px rgba(15,23,42,.12)`},`${fi('home',25,'#0f172a',2.1)}${fi('credit-card',25,'#64748b',2.0)}<div style="width:${u(68)}px;height:${u(68)}px;border-radius:999px;background:linear-gradient(135deg,#e11d48,#fb7185);display:grid;place-items:center;box-shadow:0 ${u(10)}px ${u(22)}px rgba(225,29,72,.38)">${fi('repeat',26,'#fff',2.3)}</div>${fi('star',25,'#64748b',2.0)}${fi('grid',24,'#64748b',2.0)}`);
  sfx(sc.start+.05,'whoosh',.55);sfx(sc.start+.3,'reject',.45);
  return{dark:false,behind:front,front,draw(t){const dur=Math.max(.6,sc.end-sc.start),dp=clamp((t-sc.start)/dur),p=E.back(prog(t,sc.start+.02,.55),.9);
    ph.style.opacity=E.softLand(prog(t,sc.start+.02,.2));ph.style.transform=`translateY(${u(64)*(1-p)}px) scale(${lerp(.92,1,p)*logScale(1,1.03,dp)})`;
    txs.forEach(x=>{const q=E.back(prog(t,x.at,.38),1.2);x.row.style.opacity=E.softLand(prog(t,x.at,.2));x.row.style.transform=`translateY(${u(22)*(1-q)}px)`})}}}

/* ---------- coursecard: floating frosted course module cards stack (no heavy outer box) ---------- */
function coursecard(sc,root){
  mint(root,sc);const front=el(root,'fill'),fi=(n,sz,c,sw=2.1)=>window.renderIcon?window.renderIcon(n,{lib:'feather',size:Math.round(u(sz)),color:c,strokeWidth:sw}):'';
  const wrap=el(front,'abs',{left:W*.08,right:W*.08,top:H*.335,display:'flex',flexDirection:'column',gap:u(22)});
  const hdr=sc.badge?el(wrap,'',{display:'flex',alignItems:'center',justifyContent:'center',gap:u(12),marginBottom:u(4)}):null;
  if(hdr){el(hdr,'',{padding:`${u(8)}px ${u(24)}px`,borderRadius:'999px',background:'rgba(255,255,255,.86)',border:'1px solid rgba(255,255,255,.95)',boxShadow:'0 8px 20px -8px rgba(109,40,217,.22)',fontSize:u(24),fontWeight:800,color:sc.accent||'#6d28d9'},sc.badge)}
  const cards=(sc.items||[]).map((it,i)=>{
    const col=it.color||'#6d28d9',soft=it.bg||'#f5f3ff',bd=it.border||'#ddd6fe';
    const c=el(wrap,'card-white',{position:'relative',borderRadius:u(34),padding:`${u(26)}px ${u(28)}px`,display:'flex',alignItems:'center',gap:u(22),background:`linear-gradient(155deg,#FFFFFF 0%,${soft} 75%)`,boxShadow:`0 0 0 1px ${bd},0 14px 32px -12px rgba(20,33,61,.16),inset 0 1.5px 0 #FFFFFF`});
    const ic=el(c,'',{width:u(78),height:u(78),borderRadius:'999px',background:'#fff',border:`1.5px solid ${bd}`,display:'grid',placeItems:'center',flexShrink:0,boxShadow:`0 8px 20px -8px ${col}33`});
    if(it.logo)ic.innerHTML=`<img src="${A(it.logo)}" style="width:${u(44)}px;height:${u(44)}px;object-fit:contain">`;
    else ic.innerHTML=fi(it.icon||'cpu',34,col,2.1);
    const tx=el(c,'',{flex:1,minWidth:0});
    if(it.num)el(tx,'',{fontSize:u(20),fontWeight:800,color:col,letterSpacing:'.04em',marginBottom:u(3)},it.num);
    el(tx,'',{fontSize:u(31),fontWeight:800,color:'#0f172a',lineHeight:1.15},it.title||'');
    if(it.sub)el(tx,'',{fontSize:u(21),fontWeight:500,color:'#475569',marginTop:u(3)},it.sub);
    if(it.pill)el(c,'',{padding:`${u(9)}px ${u(20)}px`,borderRadius:'999px',background:'#ecfdf5',border:'1.5px solid #a7f3d0',color:'#047857',fontSize:u(21),fontWeight:800,flexShrink:0},it.pill);
    const at=it.at??sc.start+.12+i*.18;sfx(at,'tick',.55);return{c,at}});
  sfx(sc.start+.05,'whoosh',.5);
  return{dark:false,behind:front,front,draw(t){const dp=clamp((t-sc.start)/Math.max(.6,sc.end-sc.start));wrap.style.transform=`scale(${logScale(1,1.028,dp)})`;
    if(hdr){const ph=E.softLand(prog(t,sc.start+.02,.25));hdr.style.opacity=ph;hdr.style.transform=`translateY(${u(14)*(1-ph)}px)`}
    cards.forEach(({c,at},i)=>{const p=E.back(prog(t,at,.42),1.15);st(c,{opacity:E.softLand(prog(t,at,.18)),transform:`translateX(${u(i%2?44:-44)*(1-p)}px) translateY(${u(22)*(1-p)}px) scale(${lerp(.92,1,p)})`})})}}}

const SCENES={talk,photo,brollsplit,fork,notionpad,wallet,coursecard,plain,grid,props,map:mapScene,phone,cta,blueprint,glasschart,textmask};
