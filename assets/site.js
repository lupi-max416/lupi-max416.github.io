(() => {
'use strict';
const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
const storage={
 get(k){try{return localStorage.getItem('lupi-'+k)}catch{return null}},
 set(k,v){try{localStorage.setItem('lupi-'+k,v)}catch{}}
};
const label=(b,text)=>{b.title=text;b.setAttribute('aria-label',text)};
const body=document.body, root=document.documentElement;
const online=location.protocol!=='file:';
if(online) for(const a of all('a[href]')){
 if(a.origin===location.origin&&a.pathname.endsWith('/index.html'))a.pathname=a.pathname.slice(0,-10);
}
const theme=$('#theme');
function applyTheme(t){
 root.dataset.theme=t;
 label(theme,t==='dark'?'切换至浅色':'切换至深色');
}
applyTheme(root.dataset.theme||'light');
theme.onclick=()=>{applyTheme(root.dataset.theme==='dark'?'light':'dark');storage.set('theme',root.dataset.theme)};
const menu=$('#menu'),nav=$('#nav');
function openMenu(value){
 menu.setAttribute('aria-expanded',String(value));
 nav.classList.toggle('open',value);
 label(menu,value?'收起导航':'展开导航');
}
menu.onclick=()=>openMenu(!nav.classList.contains('open'));
document.addEventListener('click',e=>{if(!menu.contains(e.target))openMenu(false)});
const finder=$('#finder'), q=$('#query'), results=$('#results');
if(/Mac|iPhone|iPad/.test(navigator.platform))$('kbd').textContent='⌘ K';
function populate(){
 const term=q.value.trim().toLowerCase();
 const words=term.split(/\s+/);
 const list=window.LUPI_INDEX.filter(p=>{
  const s=[p.course,p.field,p.title,p.tags.join(' '),p.summary,p.body].join(' ').toLowerCase();
  return words.every(w=>s.includes(w));
 }).sort((a,b)=>Number(b.title.toLowerCase().includes(term))-Number(a.title.toLowerCase().includes(term)));
 $('#result-title').textContent=term?(list.length?'找到 '+list.length+' 篇文章':'没有匹配的文章，试试「矩阵」或「BFS」。'):'全部文章';
 results.replaceChildren(...list.map(p=>{
  const a=document.createElement('a'),title=document.createElement('b'),excerpt=document.createElement('span');
  a.href=body.dataset.root+p.url+(online?'':'index.html');
  title.textContent=p.title;excerpt.textContent=p.course+' · '+p.summary;
  a.append(title,excerpt);return a;
 }));
 results.scrollTop=0;
}
function search(value=''){
 openMenu(false);q.value=value;populate();
 if(!finder.open)finder.showModal();
 q.focus();
}
$('[data-search]').onclick=()=>search();
for(const b of all('[data-tag]'))b.onclick=()=>search(b.dataset.tag);
q.oninput=populate;
q.onkeydown=e=>{
 if(e.key==='Enter'&&!e.isComposing){e.preventDefault();results.querySelector('a')?.click()}
 if(e.key==='ArrowDown'){e.preventDefault();results.querySelector('a')?.focus()}
};
results.onkeydown=e=>{
 const target=e.target.closest('a');if(!target)return;
 if(e.key==='ArrowDown'){e.preventDefault();target.nextElementSibling?.focus()}
 if(e.key==='ArrowUp'){e.preventDefault();(target.previousElementSibling||q).focus()}
};
finder.onclick=e=>{
 if(e.target!==finder)return;
 const box=finder.getBoundingClientRect();
 if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)finder.close();
};
const filters=all('[data-filter]');
for(const b of filters)b.onclick=()=>{
 for(const btn of filters)btn.setAttribute('aria-pressed',String(b===btn));
 for(const card of all('[data-field]'))card.hidden=b.dataset.filter!=='全部'&&b.dataset.filter!==card.dataset.field;
};
for(const button of all('[data-copy]'))button.onclick=async()=>{
 const code=button.closest('pre').querySelector('code');
 let ok=false;
 try{await navigator.clipboard.writeText(code.textContent);ok=true}
 catch{
  const r=document.createRange(),sel=getSelection();r.selectNodeContents(code);sel.removeAllRanges();sel.addRange(r);
  try{ok=document.execCommand('copy')}catch{}
 }
 button.lastChild.textContent=ok?'已复制':'请手动复制';
 clearTimeout(button._reset);button._reset=setTimeout(()=>button.lastChild.textContent='复制代码',1700);
};
const hero=$('#hero'),mast=$('#mast'),bar=$('.readline'),headings=all('.prose [id^=section-]'),entries=all('.contents a[href^="#"]');
function updateScroll(){
 if(hero)mast.classList.toggle('over',scrollY<hero.offsetHeight-mast.offsetHeight);
 $('#totop').classList.toggle('show',scrollY>480);
 if(bar){
  bar.style.setProperty('--read',Math.min(1,scrollY/Math.max(1,root.scrollHeight-innerHeight)));
  let active=0;
  headings.forEach((el,i)=>{if(el.getBoundingClientRect().top<125)active=i});
  if(innerHeight+scrollY>=root.scrollHeight-2)active=entries.length-1;
  entries.forEach((a,i)=>{if(i===active)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')});
 }
}
addEventListener('scroll',updateScroll,{passive:true});addEventListener('resize',updateScroll);updateScroll();
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'){
  if(body.classList.contains('immersive'))$('#focus').click();
  if(nav.classList.contains('open')){openMenu(false);menu.focus()}
 }
 if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'&&!body.classList.contains('immersive')){e.preventDefault();search()}
});
if(!hero)return;
function tick(){
 const now=new Date(),two=n=>String(n).padStart(2,'0');
 const hour=now.getHours()+now.getMinutes()/60;
 const night=Math.max(0,Math.min(1,Math.max((hour-17.5)/2.5,(7.5-hour)/2.5)));
 hero.style.setProperty('--night',(night*.26).toFixed(3));
 $('#hh').textContent=two(now.getHours());$('#mm').textContent=two(now.getMinutes());$('#ss').textContent=two(now.getSeconds());
 $('#today').textContent=(now.getMonth()+1)+'月'+now.getDate()+'日\n星期'+'日一二三四五六'[now.getDay()];
 $('#time').dateTime=now.toISOString();
 $('#time').setAttribute('aria-label','本地时间 '+now.toLocaleTimeString('zh-CN',{hour12:false}));
}
let timer;
function syncClock(){
 clearTimeout(timer);tick();if(!document.hidden)timer=setTimeout(syncClock,1005-Date.now()%1000);
}
syncClock();
const focus=$('#focus'),motion=$('#motion'),canvas=$('#petals'),ctx=canvas.getContext('2d');
let w=0,h=0,visible=true,frame=0,last=0,seconds=0;
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
let moving=!reduce.matches&&storage.get('motion')!=='no';
const flakes=Array.from({length:46},(_,i)=>({
 x:Math.random(),y:Math.random(),z:.36+Math.random()*.9,phase:Math.random()*6.28,petal:i%4===0
}));
function resize(){
 w=hero.clientWidth;h=hero.clientHeight;
 const ratio=Math.min(2,devicePixelRatio||1);
 canvas.width=w*ratio;canvas.height=h*ratio;ctx.setTransform(ratio,0,0,ratio,0,0);
}
function draw(now){
 frame=requestAnimationFrame(draw);
 if(now-last<32)return;
 const dt=Math.min(.08,(now-last)/1000);last=now;seconds+=dt;
 window.drawBreeze?.(seconds,dt);
 ctx.clearRect(0,0,w,h);
 const count=Math.min(flakes.length,Math.max(17,Math.round(w/28)));
 for(let i=0;i<count;i++){
  const f=flakes[i],t=seconds*f.z+f.phase;
  const x=(f.x*(w+90)+seconds*17*f.z)%(w+90)-45+Math.sin(t*.76)*15;
  const y=(f.y*(h+90)+seconds*9*f.z)%(h+90)-45+Math.sin(t*.98)*21;
  const s=f.z*(f.petal?5.4:1.8);
  ctx.save();ctx.translate(x,y);ctx.rotate(t*.64);ctx.scale(1, .74+Math.sin(t)*.24);
  ctx.globalAlpha=(.49+.28*Math.sin(t))*(x>w*.55?.48:1);
  ctx.fillStyle=i%3?'#e4fbff':'#aff6ff';ctx.beginPath();
  if(f.petal){
   ctx.moveTo(-s,0);ctx.bezierCurveTo(-s*.7,-s,s*.7,-s*.7,s,0);ctx.bezierCurveTo(s*.45,s*.76,-s*.65,s,-s,0);
  }else{ctx.shadowBlur=8;ctx.shadowColor='#e8faff';ctx.arc(0,0,s,0,2*Math.PI)}
  ctx.fill();ctx.restore();
 }
}
function syncMotion(){
 const awake=visible&&!document.hidden;
 hero.classList.toggle('paused',!moving);hero.classList.toggle('away',!awake);
 motion.setAttribute('aria-pressed',String(moving));label(motion,moving?'暂停背景动效':'播放背景动效');
 cancelAnimationFrame(frame);
 if(moving&&awake){last=performance.now();frame=requestAnimationFrame(draw)}
 else if(!moving)ctx.clearRect(0,0,w,h);
}
motion.onclick=()=>{moving=!moving;storage.set('motion',moving?'yes':'no');syncMotion()};
focus.setAttribute('aria-pressed','false');
focus.onclick=()=>{
 const on=body.classList.toggle('immersive');
 focus.setAttribute('aria-pressed',String(on));label(focus,on?'退出壁纸模式 (Esc)':'欣赏壁纸');
 window.scrollTo({top:0,behavior:'instant'});resize();updateScroll();
};
reduce.addEventListener('change',()=>{moving=!reduce.matches&&storage.get('motion')!=='no';syncMotion()});
document.addEventListener('visibilitychange',()=>{syncClock();syncMotion()});
new ResizeObserver(resize).observe(hero);
new IntersectionObserver(([e])=>{visible=e.isIntersecting;syncMotion()}).observe(hero);
resize();syncMotion();
})();
