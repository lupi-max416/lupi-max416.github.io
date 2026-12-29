import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {site} from './site.mjs';
process.chdir(fileURLToPath(new URL('..',import.meta.url)));
const read=file=>fs.readFileSync(file,'utf8');
const routes=[...read('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>new URL(m[1]).pathname+'index.html');
const posts=JSON.parse(read('content.json')).posts;
assert.equal(new Set(routes).size,routes.length);
for(const p of posts)assert(routes.includes('/'+p.url+'index.html'),p.url);
let links=0;
for (const file of [...routes,'/404.html']){
 const html=read('.'+file);
 assert(!/example\.com|请设置文章作者|since 2017 XXX|katex-error|<title>undefined/.test(html),file);
 if(file!='/404.html')assert(html.includes('rel="canonical" href="'+site.url+file.slice(0,-10)+'"'),file);
 assert(html.includes('<meta name="author" content="'+site.author+'">'),file);
 assert(html.includes(site.name+'</title>')||html.includes('<title>'+site.name+' · '),file);
 const ids=[...html.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1]);
 assert.equal(ids.length,new Set(ids).size,file);
 for(const [,value] of html.matchAll(/(?:href|src)="([^"]+)"/g)){
  const u=new URL(value,site.url+file);
  if(u.origin!==site.url) continue;
  const target='.'+decodeURIComponent(u.pathname)+(u.pathname.endsWith('/')?'index.html':'');
  assert(fs.existsSync(target),file+' 找不到 '+value);
  if(u.hash&&target.endsWith('.html'))assert(read(target).includes('id="'+decodeURIComponent(u.hash.slice(1))+'"'),file+' 锚点不存在 '+value);
  links++;
 }
}
for(const css of ['assets/site.css','assets/katex.css']){
 for(const [,file]of read(css).matchAll(/url\(["']?([^\)"']+)["']?\)/g))assert(fs.existsSync('assets/'+file),file);
}
assert(read('atom.xml').includes('<title>'+site.name+'</title>'));
assert(read('atom.xml').includes('<name>'+site.author+'</name>'));
assert(read('index.html').includes('assets/breeze.js'));
assert.equal((read('atom.xml').match(/<entry>/g)||[]).length,posts.length);
console.log('检查通过，'+(routes.length+1)+' 个页面，'+links+' 个站内引用，'+posts.length+' 个订阅条目。');
