import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import MarkdownIt from 'markdown-it';
import texmath from 'markdown-it-texmath';
import katex from 'katex';
import hljs from 'highlight.js';
import {parse} from 'yaml';
import {site} from './site.mjs';

process.chdir(fileURLToPath(new URL('..',import.meta.url)));
const read = f=>fs.readFileSync(f,'utf8');
export function save(file,data){
 fs.mkdirSync(path.dirname(file),{recursive:true});
 fs.writeFileSync(file,data);
}
export const esc = value=>String(value).replace(/[&<>"']/g,a=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[a]));
export const icon = name=>read('node_modules/lucide-static/icons/'+name+'.svg').replace(/<!--.*?-->/g,'').trim().replace('<svg','<svg aria-hidden="true"').replace('stroke-width="2"','stroke-width="1.8"').replace(/\s+/g,' ');
const md=new MarkdownIt({html:false,linkify:true,highlight(code,lang){
 const html=lang&&hljs.getLanguage(lang)?hljs.highlight(code,{language:lang,ignoreIllegals:true}).value:esc(code);
 return `<pre class="codebox"><span class="code-header"><span>${esc(lang||'text')}</span><button data-copy>${icon('copy')}复制代码</button></span><code class="hljs">${html}</code></pre>`;
}}).use(texmath,{engine:katex,delimiters:'dollars'});
for(const displayMode of [true,false]){
 md.renderer.rules[displayMode?'math_block':'math_inline']=(tokens,i)=>{
  const formula=katex.renderToString(tokens[i].content,{displayMode,strict:'ignore',throwOnError:true,trust:false});
  return displayMode?'<div class="formula">'+formula+'</div>':formula;
 };
}
export const uniq = arr=>[...new Set(arr)];
export const posts=fs.readdirSync('content').filter(f=>f.endsWith('.md')).sort().flatMap(file=>{
 const raw=read('content/'+file).replace(/\r\n/g,'\n').trim();
 const match=raw.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
 if(!match)throw Error('缺少文章信息 '+file);
 const p=parse(match[1]);
 if(p.draft)return [];
 const c=site.courses[p.course];
 if(!/^[a-z0-9][a-z0-9-]*$/.test(p.slug)||!c||!p.title||!p.summary||!Array.isArray(p.tags)||!/^\d{4}-\d\d-\d\d$/.test(p.date))throw Error('请检查文章信息 '+file);
 const body=match[2].trim(),env={},tokens=md.parse(body,env),toc=[];
 for(let i=0;i<tokens.length;i++)if(tokens[i].type==='heading_open'){
  const id='section-'+(toc.length+1);
  tokens[i].attrSet('id',id);
  toc.push({id,label:tokens[i+1].content,level:tokens[i].tag});
 }
 const html=md.renderer.render(tokens,md.options,env);
 const url=p.slug==='hello-world'?'2025/04/25/hello-world/':'notes/'+p.slug+'/';
 const minutes=Math.max(1,Math.ceil(body.replace(/\s/g,'').length/370));
 const cover=p.cover||(fs.existsSync('assets/art/'+p.slug+'.svg')?p.slug:c.cover);
 if(!/^[a-z0-9-]+$/.test(cover))throw Error('无效插图名');
 return [{...p,body,html,url,toc,minutes,cover,c}];
}).sort((a,b)=>b.date.localeCompare(a.date)||Number(!!a.sample)-Number(!!b.sample));
if(uniq(posts.map(p=>p.slug)).length!==posts.length)throw Error('文章 slug 重复');
export const byCourse=id=>posts.filter(p=>p.course===id).sort((a,b)=>(a.order??999)-(b.order??999));
const index=posts.map(p=>({title:p.title,course:p.c.label,field:p.c.field,url:p.url,summary:p.summary,tags:p.tags,body:p.body}));
save('assets/lookup.js','window.LUPI_INDEX = '+JSON.stringify(index).replaceAll('<','\\u003c')+';\n');
save('content.json',JSON.stringify({posts:index}));
const copy=(from,to)=>save(to,fs.readFileSync(from));
copy('node_modules/@fontsource-variable/nunito/files/nunito-latin-wght-normal.woff2','assets/nunito.woff2');
const kdir='node_modules/katex/dist/';
save('assets/katex.css',read(kdir+'katex.min.css').replace(/,url\([^)]+\.(?:woff|ttf)\) format\([^)]+\)/g,''));
for (const f of fs.readdirSync(kdir+'fonts').filter(x=>x.endsWith('.woff2')))copy(kdir+'fonts/'+f,'assets/fonts/'+f);
save('assets/licenses.txt',['@fontsource-variable/nunito','lucide-static','katex'].map(id=>id+'\n'+read('node_modules/'+id+'/LICENSE').replace(/[ \t]+$/gm,'')).join('\n\n'));
save('.nojekyll','');
export function feed(urls){
 save('robots.txt','User-agent: *\nAllow: /\nSitemap: '+site.url+'/sitemap.xml\n');
 save('sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.map(url=>'<url><loc>'+esc(url)+'</loc></url>').join('\n')}</urlset>`);
 const stamp=p=>(p.updated||p.date)+'T00:00:00+08:00';
 save('atom.xml',`<?xml version="1.0" encoding="UTF-8"?>
<feed xmlns="http://www.w3.org/2005/Atom"><id>${site.url}/</id><title>${site.name}</title><link href="${site.url}/"/><link rel="self" href="${site.url}/atom.xml"/><updated>${posts.map(stamp).sort().at(-1)}</updated><author><name>${site.author}</name></author>
${posts.map(p=>`<entry><id>${site.url}/${p.url}</id><title>${esc(p.title)}</title><link href="${site.url}/${p.url}"/><updated>${stamp(p)}</updated><summary>${esc(p.summary)}</summary></entry>`).join('\n')}</feed>`);
}
