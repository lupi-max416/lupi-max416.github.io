import {site} from './site.mjs';
import {posts,esc,icon,byCourse,uniq,feed} from './content.mjs';
import {render,link,asset,avatar,urls,github,rss} from './shell.mjs';
const courses=Object.entries(site.courses).filter(([,c])=>!c.journal);
const cover=p=>p.cover==='window'?asset('window.webp'):asset('art/'+p.cover+'.svg');
const category=p=>`<span class="category ${p.c.tone}">${p.c.label}</span>`;
const tags=p=>`<div class="tags">${p.tags.map(t=>`<button type="button" data-tag="${esc(t)}"># ${esc(t)}</button>`).join('')}</div>`;
const tile=c=>`<span class="tile ${c.tone}">${icon(c.icon)}</span>`;
const back=(route,name)=>`<a class="back" href="${link(route)}">${icon('arrow-left')}${name}</a>`;
function card(p){
 return `<article class="post-card" data-field="${p.c.field}">
 <a class="thumb" href="${link(p.url)}" tabindex="-1" aria-hidden="true"><img src="${cover(p)}" alt="" width="400" height="260" loading="lazy"></a>
 <div class="summary"><div class="meta">${category(p)}<time datetime="${p.date}">${p.date}</time><span>${icon('clock-3')} ${p.minutes} 分钟</span></div>
 <h3><a href="${link(p.url)}">${esc(p.title)}</a></h3><p>${esc(p.summary)}</p>${tags(p)}</div></article>`;
}
function side(){
 return `<aside class="side"><section class="panel"><h2>${icon('book-open')}课程目录</h2>
 ${courses.map(([id,c])=>`<a class="side-course" href="${link('courses/'+id+'/')}">${tile(c)}<span><b>${c.label}</b><small>${c.field} · ${byCourse(id).length} 篇笔记</small></span>${icon('chevron-right')}</a>`).join('')}</section>
 <section class="panel tagbox"><h2>${icon('tags')}标签</h2><div>${uniq(posts.flatMap(p=>p.tags)).map(t=>`<button data-tag="${esc(t)}">${esc(t)}</button>`).join('')}</div></section></aside>`;
}
const heading=(name,desc)=>`<div class="page-title"><h1>${esc(name)}</h1><p>${esc(desc)}</p></div>`;
render('','','',site.intro,()=>`<div class="homegrid"><section><div class="section-head"><h2>最新文章</h2>
 <div class="filters" aria-label="文章分类">${['全部',...uniq(posts.map(p=>p.c.field))].map((f,i)=>`<button aria-pressed="${i===0}" data-filter="${f}">${f}</button>`).join('')}</div></div>
 <div class="cards">${posts.map(card).join('')}</div></section>${side()}</div>`);
function chapterLinks(id,c){
 const list=byCourse(id).map((p,i)=>{
  const title=c.lectures?p.title.replace(/^第 \d+ 讲 · /,''):p.title;
  return `<a class="chapter" href="${link(p.url)}"><small>${String(p.order??i+1).padStart(2,'0')}</small>${esc(title)}${icon('chevron-right')}</a>`;
 }).join('');
 return c.lectures?`<div class="lecture-chapters">${list}</div>`:list;
}
function lectureNav(items){
 return `<nav class="lecture-jump" aria-label="按讲次阅读">${items.map(p=>`<a href="${link(p.url)}" aria-label="${esc(p.title)}" title="${esc(p.title)}">${String(p.order).padStart(2,'0')}</a>`).join('')}</nav>`;
}
render('courses/','courses/','课程','按学科、课程与章节顺序阅读学习笔记。',()=>`${heading('课程目录','按章节阅读，或从感兴趣的问题开始。')}
<div class="course-grid">${courses.map(([id,c])=>`<section class="panel syllabus${c.lectures?' lecture-series':''}"><a class="syll-title" href="${link('courses/'+id+'/')}">${tile(c)}<div><small>${c.field} · ${byCourse(id).length} ${c.lectures?'讲':'篇'}</small><h2>${c.label}</h2></div>${icon('arrow-up-right')}</a><p>${c.description}</p>
 ${chapterLinks(id,c)}</section>`).join('')}</div>`);
for(const [id,c] of courses)render('courses/'+id+'/','courses/',c.label,c.description,()=>{
 const list=byCourse(id);
 return `<div class="narrow">${back('courses/','全部课程')}${heading(c.label,c.description)}${c.lectures?lectureNav(list):''}<div class="cards">${list.map(card).join('')}</div></div>`;
});
function archive(route,subset,title='文章归档'){
 render(route,'archives/',title,'按时间查阅课程笔记和随笔。',()=>`<div class="narrow">${route==='archives/'?'':back('archives/','全部归档')}${heading(title,'共 '+subset.length+' 篇文章')}
 ${uniq(subset.map(p=>p.date.slice(0,4))).map(year=>`<section class="archive"><h2>${year}</h2>${subset.filter(p=>p.date.startsWith(year)).map(p=>`<a href="${link(p.url)}"><time datetime="${p.date}">${p.date.slice(5)}</time><b>${esc(p.title)}</b>${category(p)}</a>`).join('')}</section>`).join('')}</div>`);
}
archive('archives/',posts);
for(const year of uniq(posts.map(p=>p.date.slice(0,4))))archive('archives/'+year+'/',posts.filter(p=>p.date.startsWith(year)),year+' 年');
for(const m of uniq(posts.map(p=>p.date.slice(0,7))))archive('archives/'+m.replace('-','/')+'/',posts.filter(p=>p.date.startsWith(m)),m.replace('-',' 年 ')+' 月');
render('about/','about/','关于','关于 '+site.name+' 和这里的课程笔记。',()=>`<div class="about narrow"><section class="about-top"><img src="${asset('window.webp')}" alt=""><div>${avatar()}<h1>你好，我是 ${site.author}</h1></div></section>
 <section class="about-info"><p>这里是我的个人博客。数学笔记会从一个具体例子开始，再一步步写出推导。计算机笔记里有可以直接运行的代码，也会记录容易忽略的边界情况。</p>
 <p>可以从<a href="${link('courses/')}">课程目录</a>按顺序读，也可以在<a href="${link('archives/')}">归档</a>里找以前的随笔。</p>
 <div class="social">${github}${rss()}</div>
 <h2 id="credits">插画与署名</h2>
 <p>头像选自 <a href="https://www.pixiv.net/artworks/133187084" rel="noopener" target="_blank">Ina 的《🤍》</a>。窗边壁纸沿用<a href="https://github.com/lupi-max416/Image/blob/main/屏幕截图%202025-04-25%20210612(1).jpg">旧站背景</a>，原图标注「B站 -夜莺Night」，经 AI 修整并加入实时钟与动态光影。插画版权归各自权利人所有。</p>
 <p>原创文字沿用 <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/deed.zh-hans">CC BY-NC-SA 4.0</a> 许可。课程示例由 AI 辅助编写，供自学参考。</p></section></div>`);
for(const p of posts)render(p.url,p.c.journal?'archives/':'courses/',p.title,p.summary,()=>{
 const all=byCourse(p.course),n=all.indexOf(p);
 const toc=p.toc.map(t=>`<a href="#${t.id}" class="${t.level}">${esc(t.label)}</a>`).join('');
 const next=(t,direction)=>t?`<a href="${link(t.url)}"><small>${direction}</small>${esc(t.title)}</a>`:'<span></span>';
 return `<div class="readline"></div><div class="article-layout">
 <article class="entry${p.c.lectures?' lecture-entry':''}">
 ${back(p.c.journal?'archives/':'courses/'+p.course+'/',p.c.journal?'文章归档':p.c.label)}
 <h1>${esc(p.title)}</h1>
 <div class="byline">${avatar()}${p.sample?'示例笔记':site.author}<time datetime="${p.date}">${p.date}</time><span>${p.minutes} 分钟阅读</span></div>
 ${toc?`<details class="inline-toc"><summary>本篇目录</summary>${toc}</details>`:''}
 <div class="prose">${p.html}</div>${tags(p)}
 <nav class="post-nav">${next(all[n-1],p.c.lectures?'← 上一讲':'← 上一节')}${next(all[n+1],p.c.lectures?'下一讲 →':'下一节 →')}</nav>
 </article><aside class="contents">${toc?`<h2>${icon('list')}本篇目录</h2>${toc}`:''}<h2>${icon('book-open')}${p.c.label}</h2>${all.map(t=>`<a href="${link(t.url)}" ${t===p?'aria-current="page"':''}>${esc(t.title)}</a>`).join('')}</aside>
 </div>`;
},{post:true,math:p.html.includes('katex')});
render('404.html',null,'找不到页面','页面不存在',()=>`<section class="notfound"><h1>404</h1><p>这里还没有笔记，试试搜索文章或从首页重新出发。</p>${back('','返回首页')}</section>`);
feed(urls);
console.log('生成完成，共 '+posts.length+' 篇文章、'+urls.length+' 个页面。');
