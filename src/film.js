(function(){
'use strict';
window.__aq=true;
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>Array.from(r.querySelectorAll(s));
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const LITE=window.__lite===true; if(LITE) gsap.ticker.lagSmoothing(0);

/* clips: day and night fall back to existing footage until their videos arrive */
const CLIPS={approach:'assets/film/approach.mp4', sauna:'assets/film/sauna.mp4', sunset:'assets/film/sunset.mp4', lounge:'assets/film/lounge.mp4', plunge:'assets/film/plunge.mp4'};
const ALIAS={day:'approach', night:'sunset'};
const FILTER={night:'brightness(.42) saturate(1.25) hue-rotate(-12deg)'};

/* stage */
const stage=$('#stage');
function fit(){ const s=Math.min(innerWidth/1920,innerHeight/1080); stage.style.transform=`translate(${-960*s}px,${-540*s}px) scale(${s})`; }
fit(); addEventListener('resize',fit);
$$('.split').forEach(h=>{ (function walk(node){ Array.from(node.childNodes).forEach(n=>{
  if(n.nodeType===3){ const f=document.createDocumentFragment(); n.textContent.split(/(\s+)/).forEach(p=>{ if(!p) return; if(/^\s+$/.test(p)){f.appendChild(document.createTextNode(p));return;} const w=document.createElement('span'); w.className='w'; const i=document.createElement('span'); i.textContent=p; w.appendChild(i); f.appendChild(w); }); n.replaceWith(f); }
  else if(n.nodeType===1 && n.tagName!=='BR') walk(n); }); })(h); });
const slides=$$('.slide'), N=slides.length;

/* the itinerary on slide 3 */
(function(){ const path=$('#routePath'); if(!path) return; const svg=path.ownerSVGElement, L=path.getTotalLength(), fr=[0,.19,.39,.6,.8,1];
  $$('.s-xp .stop').forEach((el,i)=>{ const q=path.getPointAtLength(L*fr[i]); const c=document.createElementNS('http://www.w3.org/2000/svg','circle'); c.setAttribute('class','dot'); c.setAttribute('cx',q.x); c.setAttribute('cy',q.y); c.setAttribute('r',7); svg.appendChild(c);
    el.style.left=(100+q.x+34)+'px'; el.style.top=(290+q.y-22)+'px'; }); })();

/* film layer: one <video> per clip, scrubbed frame-accurately (every frame is a keyframe) */
const film=$('#film'), dimEl=$('#dim'), V={};
Object.entries(CLIPS).forEach(([k,src])=>{ const v=document.createElement('video'); v.src=src; v.poster=src.replace('.mp4','.jpg'); v.muted=true; v.playsInline=true; v.preload='auto'; v.setAttribute('muted',''); v.setAttribute('playsinline',''); v.className='clip'; film.appendChild(v); V[k]=v; });
const clipOf=name=>V[ALIAS[name]||name]||V.approach;
let curClip=null, curName='', seekTw=null;
function setTime(v,t){ if(!v.duration) return; const x=Math.max(0,Math.min(v.duration-.04,t*v.duration)); if(v.seeking){ v._pending=x; return; } v.currentTime=x; }
Object.values(V).forEach(v=>v.addEventListener('seeked',()=>{ if(v._pending!=null){ const x=v._pending; v._pending=null; v.currentTime=x; } }));
function scrub(v,to,dur,ease='power2.inOut'){ if(seekTw) seekTw.kill(); const o={t:v.duration?v.currentTime/v.duration:0};
  seekTw=gsap.to(o,{t:to,duration:dur,ease,onUpdate:()=>setTime(v,o.t)}); return seekTw; }
function showClip(name,from,to,dur,instant){
  const v=clipOf(name), filt=FILTER[name]||'none';
  if(v!==curClip){
    const old=curClip; curClip=v; curName=name;
    if(from!=null) setTime(v,from);
    v.style.filter=filt;
    if(old){ gsap.to(old,{opacity:0,scale:1.16,duration:instant?0:1.5,ease:'power2.inOut',onComplete:()=>{ old.style.zIndex=0; }}); }
    v.style.zIndex=1; gsap.fromTo(v,{opacity:0,scale:1.1},{opacity:1,scale:1,duration:instant?0:1.5,ease:'power2.out'});
  } else { if(from!=null) setTime(v,from); if(curName!==name){ curName=name; gsap.to(v,{filter:filt,duration:Math.min(dur,1.5)}); } }
  scrub(v,to,instant?.01:dur);
}

/* text choreography */
function fmt(el,v){ const d=+(el.dataset.dec||0); let s=v.toFixed(d); if(el.dataset.sep) s=Number(s).toLocaleString('en-US'); return (el.dataset.prefix||'')+s+(el.dataset.suffix||''); }
function animIn(s){ const tl=gsap.timeline(); const words=$$('.split .w>span',s), a=$$('.a',s);
  if(words.length) tl.fromTo(words,{yPercent:115,rotate:3,opacity:1,y:0,filter:'blur(0px)'},{yPercent:0,rotate:0,duration:1.15,stagger:.04,ease:'expo.out'},.1);
  tl.fromTo(a,{y:46,opacity:0,filter:'blur(14px)'},{y:0,opacity:1,filter:'blur(0px)',duration:1.05,stagger:.07,ease:'power3.out',clearProps:'filter'},.3);
  $$('[data-count]',s).forEach(el=>{ const end=parseFloat(el.dataset.count), o={v:0}; tl.to(o,{v:end,duration:1.8,ease:'power3.out',onUpdate:()=>el.textContent=fmt(el,o.v)},.45); });
  $$('[data-draw]',s).forEach(el=>{ const f=parseFloat(el.dataset.frac||1); el.style.strokeDasharray='1 1'; tl.fromTo(el,{strokeDashoffset:1},{strokeDashoffset:1-f,duration:1.9,ease:'power2.inOut'},.4); });
  const bx=$$('[data-bar]',s); if(bx.length) tl.fromTo(bx,{scaleX:0},{scaleX:1,duration:1.4,stagger:.1,ease:'expo.out'},.6);
  const bv=$$('[data-barv]',s); if(bv.length) tl.fromTo(bv,{scaleY:0},{scaleY:1,duration:1.5,stagger:.1,ease:'expo.out'},.6);
  return tl; }
function animOut(s){ return gsap.to($$('.split .w>span',s).concat($$('.a',s)),{y:-30,opacity:0,filter:'blur(10px)',duration:.45,stagger:.006,ease:'power2.in'}); }

let dayTL=null;
function dayRun(s){ const steps=$$('.steps5>div',s), arc=$('#sunArc'), dot=$('#sunDot'), done=$('#sunDone'), AL=arc.getTotalLength(), sp={p:0}, clockEl=$('#clock'), mins={v:390};
  dayTL=gsap.timeline({delay:.5}); done.style.strokeDasharray=AL; done.style.strokeDashoffset=AL;
  dayTL.to(sp,{p:1,duration:9,ease:'none',onUpdate(){ const q=arc.getPointAtLength(AL*sp.p); dot.setAttribute('cx',q.x); dot.setAttribute('cy',q.y); done.style.strokeDashoffset=AL*(1-sp.p); }},0);
  dayTL.to(mins,{v:1095,duration:9,ease:'none',onUpdate(){ const m=Math.round(mins.v); clockEl.textContent=String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0'); }},0);
  if(!V.day) dayTL.to(curClip,{filter:'brightness(.85) sepia(.35) saturate(1.3) hue-rotate(-18deg)',duration:4,ease:'sine.inOut'},5);
  [0,.3,1.2,6.1,7.8].forEach((at,i)=>dayTL.add(()=>steps.forEach((x,j)=>x.classList.toggle('on',j<=i)),at+.2)); }

/* navigation */
let idx=-1, busy=false; const prog=$('#prog'), count=$('#count'), secname=$('#secname');
function go(n,instant){ n=Math.max(0,Math.min(N-1,n)); if(n===idx||busy) return; busy=true; const prev=idx; idx=n;
  const s=slides[n], d=s.dataset; if(dayTL){ dayTL.kill(); dayTL=null; }
  const back=prev>n; const clip=d.clip, to=parseFloat(d.t), from=d.from!=null&&!back?parseFloat(d.from):null, restart=d.restart!=null&&!back;
  const same=clipOf(clip)===curClip; const v=clipOf(clip);
  const dist=Math.abs(to-(v.duration?v.currentTime/v.duration:0))*(v.duration||5);
  const dur=instant?.01:(restart?9.5:Math.max(1.8,Math.min(dist*1.1+.4,6)));
  if(!instant && prev>=0 && (d.mist || slides[prev].dataset.sec!==d.sec)){ const mist=$('#mist'); gsap.killTweensOf(mist); gsap.timeline().fromTo(mist,{opacity:0,xPercent:-18,scale:1.25},{opacity:.85,xPercent:0,scale:1.1,duration:.8,ease:'power2.in'}).to(mist,{opacity:0,xPercent:16,scale:1,duration:1.2,ease:'power2.out'}); }
  showClip(clip, restart?from:(same?null:(back?to:from)), to, dur, instant);
  gsap.to(dimEl,{opacity:parseFloat(d.dim||0),duration:instant?0:1.2,ease:'power2.inOut'});
  gsap.to(film,{filter:`blur(${d.dim>=1?10:0}px)`,duration:instant?0:1.2});
  const out=prev>=0?animOut(slides[prev]):null;
  const showNew=()=>{ if(prev>=0) slides[prev].classList.remove('active'); s.classList.add('active'); animIn(s); if(s.classList.contains('s-day')) dayRun(s); setTimeout(()=>busy=false,500); };
  if(out&&!instant) gsap.delayedCall(.6,showNew); else showNew();
  prog.style.transform=`scaleX(${(n+1)/N})`; count.textContent=String(n+1).padStart(2,'0')+' / '+String(N).padStart(2,'0'); secname.textContent=d.sec||''; }
window.go=go;

const next=()=>go(idx+1), prev=()=>go(idx-1);
$('#next').addEventListener('click',next); $('#prev').addEventListener('click',prev);
$('#fs').addEventListener('click',()=>{ try{ const p=document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen(); if(p&&p.catch) p.catch(()=>{}); }catch(e){} });
addEventListener('keydown',e=>{ if(['ArrowRight','ArrowDown',' ','PageDown','Enter'].includes(e.key)){e.preventDefault();next();} else if(['ArrowLeft','ArrowUp','PageUp'].includes(e.key)){e.preventDefault();prev();} else if(e.key==='Home') go(0); else if(e.key==='End') go(N-1); else if(e.key==='f'||e.key==='F') $('#fs').click(); });
let wheelLock=0; addEventListener('wheel',e=>{ const now=Date.now(); if(now<wheelLock||Math.abs(e.deltaY)<18) return; wheelLock=now+1300; e.deltaY>0?next():prev(); },{passive:true});
let tx=null; addEventListener('touchstart',e=>{tx=e.touches[0].clientX;},{passive:true}); addEventListener('touchend',e=>{ if(tx===null) return; const dx=e.changedTouches[0].clientX-tx; if(Math.abs(dx)>50) dx<0?next():prev(); tx=null; },{passive:true});
stage.addEventListener('click',e=>{ if(e.target.closest('button,a')) return; if(String(getSelection())) return; (e.clientX>innerWidth*.35)?next():prev(); });

/* living still: a slow drift so held frames never feel frozen */
gsap.to(film,{scale:1.035,xPercent:-.6,duration:14,ease:'sine.inOut',yoyo:true,repeat:-1});

/* start once the opening clip can play */
const intro=$('#intro');
function start(){ if(reduce||LITE){ intro.remove(); go(0,true); return; }
  gsap.timeline()
    .from('#introMark',{y:30,opacity:0,scale:.92,duration:1.4,ease:'expo.out'})
    .from('#introWord',{clipPath:'inset(0 100% 0 0)',opacity:0,duration:1.4,ease:'expo.inOut'},'-=1')
    .from('#introSub',{opacity:0,y:10,duration:.7},'-=.5')
    .to('.intro .in',{opacity:0,y:-24,scale:.98,duration:.8,ease:'power2.in'},'+=.6')
    .to(intro,{opacity:0,duration:1.2,onComplete:()=>intro.remove()},'-=.2')
    .add(()=>go(0),'-=1.2'); }
let started=false; const kick=()=>{ if(started) return; started=true; start(); };
if(V.approach.readyState>=2) kick(); else { V.approach.addEventListener('loadeddata',kick,{once:true}); setTimeout(kick,4000); }
})();
