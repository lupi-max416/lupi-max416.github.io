// 本地预览只暴露生成的站点文件，默认仅监听回环地址。
import http from 'node:http';
import path from 'node:path';
import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('..',import.meta.url));
const types={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.json':'application/json','.xml':'application/xml','.txt':'text/plain; charset=utf-8','.webp':'image/webp','.svg':'image/svg+xml','.woff2':'font/woff2','.jpg':'image/jpeg','.png':'image/png','.pdf':'application/pdf'};
const port=Number(process.env.PORT||4173);
http.createServer(async(req,res)=>{
 try{
  let url=decodeURIComponent(new URL(req.url,'http://localhost/').pathname);
  if(!url.startsWith('/')||/[\\:\x00]/.test(url)||url.split('/').some(s=>s.startsWith('.')))throw Error();
  if(!url.endsWith('/')&&!path.extname(url)){res.writeHead(302,{Location:encodeURI(url+'/')});return res.end()}
  if(url.endsWith('/'))url+='index.html';
  if(!/^\/(index\.html|404\.html|atom\.xml|content\.json|sitemap\.xml|robots\.txt|(?:2025|assets|notes|about|archives|courses)\/.+)$/.test(url))throw Error();
  const data=await readFile(path.join(root,url));
  res.writeHead(200,{'Content-Type':types[path.extname(url)]||'application/octet-stream','Cache-Control':'no-cache'});
  res.end(req.method==='HEAD'?undefined:data);
 }catch{
  res.writeHead(404,{'Content-Type':types['.html']});res.end(await readFile(path.join(root,'404.html')));
 }
}).listen(port,'127.0.0.1',()=>console.log('Lupi space  http://127.0.0.1:'+port+'/'));
