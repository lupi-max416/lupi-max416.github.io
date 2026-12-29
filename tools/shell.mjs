import path from 'node:path';
import {site} from './site.mjs';
import {save,esc,icon} from './content.mjs';
export const urls=[];
let root='./';
export const link=route=>root+route+'index.html';
export const asset=file=>root+'assets/'+file;
export const avatar=()=>`<span class="avatar"><img src="${asset('ina.webp')}" width="440" height="600" alt="伊蕾娜手捧白花"></span>`;
export const github=`<a href="${site.github}" target="_blank" rel="noopener">${icon('code-xml')}GitHub</a>`;
export const rss=()=>`<a href="${root}atom.xml">${icon('rss')}订阅</a>`;
const nav=[['','首页'],['courses/','课程'],['archives/','归档'],['about/','关于']];
const round=(id,title,a,b)=>`<button id="${id}" class="round" title="${title}" aria-label="${title}">${icon(a)}${icon(b)}</button>`;
function header(active,home){
 return `<a class="skip" href="#main">跳到正文</a><header class="mast ${home?'over':''}" id="mast"><div class="wrap mast-in">
 <a class="brand" href="${link('')}">${avatar()}<span>${site.author}</span></a>
 <nav aria-label="主导航" id="nav">${nav.map(([r,n])=>`<a href="${link(r)}" ${active===r?'aria-current="page"':''}>${n}</a>`).join('')}</nav>
 <div class="actions">
 <button class="search-btn" data-search aria-label="搜索文章" title="搜索文章 (Ctrl K)">${icon('search')}<span>搜索</span><kbd>Ctrl K</kbd></button>
 ${round('theme','切换深浅色','moon','sun')}
 <button class="round" id="menu" aria-label="展开导航" aria-expanded="false" aria-controls="nav">${icon('menu')}${icon('x')}</button>
 </div></div></header>`;
}
function hero(){
 return `<section id="hero" class="hero" aria-label="窗边的伊蕾娜与本地时间">
 <div class="scene" aria-hidden="true">
 <img class="backdrop" src="${asset('window.webp')}" width="1635" height="962" fetchpriority="high" alt="">
 <div class="sky-light"></div><div class="lantern"></div><div class="mist"></div>
 </div>
 <canvas id="petals" aria-hidden="true"></canvas>
 <div class="clock-layer"><div class="dial"><time id="time" aria-label="本地时间"><span id="hh">--</span><span class="colon">:</span><span id="mm">--</span><span id="ss"></span></time><span id="today"></span></div></div>
 <div class="intro wrap"><h1>${site.name}<svg class="stars" viewBox="0 0 58 60" aria-hidden="true"><path fill="currentColor" d="M22 3Q24 22 41 24Q24 26 22 46Q20 26 3 24Q20 22 22 3M47 31Q48 42 57 43Q48 44 47 55Q46 44 37 43Q46 42 47 31"/></svg></h1>
 <p>${site.intro}</p>
 </div>
 <a href="#main" class="down" aria-label="向下阅读">${icon('chevron-down')}</a>
 <div class="media-buttons">${round('motion','暂停背景动效','pause','play')}${round('focus','欣赏壁纸','maximize','minimize')}</div></section>`;
}
function footer(home){
 return `<footer><div class="wrap"><div>© 2025–${new Date().getFullYear()} ${site.author} <span>·</span> <a href="${link('about/')}#credits">插画与署名</a></div><div>${github}${rss()}</div></div></footer>
 <a class="round" id="totop" href="#top" aria-label="回到顶部">${icon('arrow-up')}</a>
 <dialog id="finder" aria-label="搜索文章"><form method="dialog" class="find-bar">${icon('search')}<input id="query" type="search" aria-label="关键词" placeholder="搜索标题、课程、标签或正文" autocomplete="off"><button type="submit" class="round" aria-label="关闭搜索">${icon('x')}</button></form>
 <div id="result-title" role="status"></div><div id="results"></div></dialog>
 <script src="${asset('lookup.js')}" defer></script>
 ${home?'<script src="'+asset('breeze.js')+'?v=2" defer></script>':''}
 <script src="${asset('site.js')}?v=2" defer></script>`;
}
export function render(route,active,title,desc,body,options={}){
 const home=route==='',missing=route==='404.html';
 root=missing?'/':(path.posix.relative(route||'.','.')||'.')+'/';
 const canonical=site.url+'/'+route;
 const fulltitle=title?title+' · '+site.name:site.name+' · 数学与计算机笔记';
 if(!missing)urls.push(canonical);
 const content=body();
 const html=`<!doctype html>
<html lang="zh-CN" id="top">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(fulltitle)}</title>
<meta name="description" content="${esc(desc)}">
<meta name="author" content="${site.author}">
${missing?'<meta name="robots" content="noindex">':`<link rel="canonical" href="${canonical}">`}
<meta property="og:title" content="${esc(fulltitle)}"><meta property="og:type" content="${options.post?'article':'website'}"><meta property="og:url" content="${canonical}"><meta property="og:description" content="${esc(desc)}"><meta property="og:image" content="${site.url}/assets/window.webp"><meta property="og:locale" content="zh_CN">
<link rel="alternate" type="application/atom+xml" title="${site.name}" href="${root}atom.xml">
<link rel="icon" href="${asset('logo.svg')}" type="image/svg+xml">
<script>try{let t=localStorage.getItem('lupi-theme');document.documentElement.dataset.theme=t||(matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light')}catch(e){}</script>
${options.math?`<link rel="stylesheet" href="${asset('katex.css')}">`:''}
<link rel="stylesheet" href="${asset('site.css')}${home?'?v=3':''}">
</head><body class="${home?'home':'inside'}${options.post?' reading':''}" data-root="${root}">${header(active,home)}${home?hero():''}
<main id="main" class="wrap">${content}</main>
${footer(home)}
</body></html>`;
 save(missing?route:route+'index.html',html.replace(/^ +$/gm,''));
}
