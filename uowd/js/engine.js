// Движок упражнений с автопроверкой. Типы: mcq, multi, num, order, match, sort, cloze.
(function(){
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const LBL={mcq:'Выбери ответ',multi:'Выбери все верные',num:'Посчитай',order:'Расставь по порядку',match:'Сопоставь',sort:'Разложи по группам',cloze:'Заполни пропуски'};
function body(x,id){
  switch(x.t){
    case 'mcq':case 'multi':{const o=x._o||(x._o=shuffle(x.o.map((v,i)=>i)));
      return `<div class="eo">${o.map(i=>`<label class="opt"><input type="${x.t==='mcq'?'radio':'checkbox'}" name="${id}" value="${i}"><span>${x.o[i]}</span></label>`).join('')}</div>`}
    case 'num':return `<div class="row"><input class="num" type="text" inputmode="decimal" id="${id}-n" placeholder="Ответ" autocomplete="off">${x.u?`<span class="unit">${x.u}</span>`:''}</div>`;
    case 'order':{const o=x._o||(x._o=shuffle(x.o.map((v,i)=>i)));
      return `<ol class="ord">${o.map(i=>`<li data-i="${i}"><span>${x.o[i]}</span><span class="ob"><button type="button" data-up aria-label="Выше">↑</button><button type="button" data-dn aria-label="Ниже">↓</button></span></li>`).join('')}</ol>`}
    case 'match':{const r=x._o||(x._o=shuffle(x.p.map((v,i)=>i)));
      return `<div class="mt">${x.p.map((p,i)=>`<div class="mr"><span>${p[0]}</span><select data-i="${i}" aria-label="Пара для ${esc(p[0].replace(/<[^>]+>/g,''))}"><option value="">—</option>${r.map(j=>`<option value="${j}">${esc(x.p[j][1].replace(/<[^>]+>/g,''))}</option>`).join('')}</select></div>`).join('')}</div>`}
    case 'sort':{const o=x._o||(x._o=shuffle(x.i.map((v,i)=>i)));
      return `<div class="srt">${o.map(i=>`<div class="sr" data-i="${i}"><span>${x.i[i][0]}</span><span class="seg">${x.b.map((b,k)=>`<button type="button" data-b="${k}">${b}</button>`).join('')}</span></div>`).join('')}</div>`}
    case 'cloze':{let k=0;return `<p class="cz">${x.q2.replace(/\{\}/g,()=>{const j=k++;return `<select data-i="${j}" aria-label="Пропуск ${j+1}"><option value="">…</option>${x.o[j].map((v,m)=>`<option value="${m}">${esc(v)}</option>`).join('')}</select>`})}</p>`}
  }
}
function read(el,x){
  switch(x.t){
    case 'mcq':{const c=el.querySelector('input:checked');return c?+c.value:null}
    case 'multi':return [...el.querySelectorAll('input:checked')].map(c=>+c.value);
    case 'num':{const v=el.querySelector('.num').value.replace(/\s/g,'').replace(',','.').replace('%','').replace(/[−–]/g,'-');return v===''?null:parseFloat(v)}
    case 'order':return [...el.querySelectorAll('.ord li')].map(li=>+li.dataset.i);
    case 'match':return [...el.querySelectorAll('.mt select')].map(s=>s.value===''?null:+s.value);
    case 'sort':return [...el.querySelectorAll('.sr')].map(r=>{const b=r.querySelector('button.on');return[+r.dataset.i,b?+b.dataset.b:null]});
    case 'cloze':return [...el.querySelectorAll('.cz select')].map(s=>s.value===''?null:+s.value);
  }
}
function ok(x,v){
  switch(x.t){
    case 'mcq':return v===x.a;
    case 'multi':return v.length===x.a.length&&x.a.every(a=>v.includes(a));
    case 'num':{if(v===null||isNaN(v))return false;const tol=x.tol??0.01;return Math.abs(v-x.a)<=Math.max(Math.abs(x.a)*tol,x.abs??0.005)}
    case 'order':return v.every((i,k)=>i===k);
    case 'match':return v.every((j,i)=>j===i);
    case 'sort':return v.every(([i,b])=>b===x.i[i][1]);
    case 'cloze':return v.every((m,i)=>m===x.a[i]);
  }
}
function empty(x,v){if(v===null)return true;if(Array.isArray(v)){if(x.t==='sort')return v.some(p=>p[1]===null);if(x.t==='match'||x.t==='cloze')return v.some(a=>a===null);if(x.t==='multi')return!v.length}return false}
function answer(x){
  switch(x.t){
    case 'mcq':return x.o[x.a];
    case 'multi':return x.a.map(i=>x.o[i]).join('; ');
    case 'num':return (Math.round(x.a*100)/100).toLocaleString('ru-RU')+(x.u?' '+x.u:'');
    case 'order':return x.o.join(' → ');
    case 'match':return x.p.map(p=>p[0]+' — '+p[1]).join('; ');
    case 'sort':return x.b.map((b,k)=>b+': '+x.i.filter(i=>i[1]===k).map(i=>i[0]).join(', ')).join(' | ');
    case 'cloze':return x.a.map((m,i)=>x.o[i][m]).join(', ');
  }
}
// mount(container, exercise, id, {state, onDone(id, correct, firstTry)})
function mount(box,x,id,opt){
  opt=opt||{};const st=opt.state;
  box.innerHTML=`<div class="ex ${st===1?'solved':''}" data-t="${x.t}"><div class="exh"><span class="ext">${LBL[x.t]}</span>${x.lvl?`<span class="lvl l${x.lvl}">${['','База','Норм','Хардкор'][x.lvl]}</span>`:''}${st===1?'<span class="done">Решено</span>':''}</div>
    <div class="exq">${x.q}</div>${body(x,id)}
    <div class="row exa"><button type="button" class="btn" data-check>Проверить</button><button type="button" class="lnk" data-show hidden>Показать ответ</button><span class="fb" aria-live="polite"></span></div>
    <div class="exp" hidden></div></div>`;
  const el=box.firstElementChild,fb=el.querySelector('.fb'),ex=el.querySelector('.exp');let tries=0;
  el.querySelectorAll('[data-up],[data-dn]').forEach(b=>b.onclick=()=>{const li=b.closest('li');if(b.hasAttribute('data-up')&&li.previousElementSibling)li.parentNode.insertBefore(li,li.previousElementSibling);else if(b.hasAttribute('data-dn')&&li.nextElementSibling)li.parentNode.insertBefore(li.nextElementSibling,li);el.classList.remove('bad')});
  el.querySelectorAll('.sr .seg button').forEach(b=>b.onclick=()=>{b.parentNode.querySelectorAll('button').forEach(z=>z.classList.toggle('on',z===b));el.classList.remove('bad')});
  el.querySelector('[data-check]').onclick=()=>{
    const v=read(el,x);if(empty(x,v)){fb.textContent='Сначала ответь на всё';return}
    tries++;const good=ok(x,v);
    el.classList.toggle('good',good);el.classList.toggle('bad',!good);
    fb.textContent=good?(tries===1?'Верно с первой попытки':'Верно'):'Пока неверно. Попробуй ещё';
    if(good||tries>=2){ex.hidden=false;ex.innerHTML=(good?'':'<b>Правильный ответ:</b> '+answer(x)+'<br>')+(x.e?'<b>Почему:</b> '+x.e:'')}
    if(!good&&tries>=1)el.querySelector('[data-show]').hidden=false;
    if(opt.onDone)opt.onDone(id,good,tries===1);
  };
  el.querySelector('[data-show]').onclick=()=>{ex.hidden=false;ex.innerHTML='<b>Правильный ответ:</b> '+answer(x)+(x.e?'<br><b>Почему:</b> '+x.e:'');if(opt.onDone)opt.onDone(id,false,false,true)};
  return el;
}
// Проверка без интерфейса — для тестов на время
window.EX={mount,ok,read,empty,answer,shuffle,esc,LBL};
})();
