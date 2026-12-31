// Small loopback-only preview server, shared with the browser checks.
const http=require('node:http');
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'../docs');
const types={html:'text/html; charset=utf-8',css:'text/css; charset=utf-8',js:'text/javascript; charset=utf-8',svg:'image/svg+xml',png:'image/png',woff2:'font/woff2',mp4:'video/mp4',pdf:'application/pdf',xml:'application/xml',txt:'text/plain; charset=utf-8'};

function handle(req,res){
  if(!['GET','HEAD'].includes(req.method)){res.writeHead(405);return res.end();}
  let name;
  try{name=decodeURIComponent(new URL(req.url,'http://localhost').pathname);}
  catch{res.writeHead(400);return res.end();}
  if(name.endsWith('/'))name+='index.html';
  let file=path.resolve(root,'.'+name);
  if(!file.startsWith(root+path.sep)||file.includes('\0')){res.writeHead(400);return res.end();}
  let code=200;
  if(!fs.statSync(file,{throwIfNoEntry:false})?.isFile()){
    file=path.join(root,'404.html');code=404;
    if(!fs.existsSync(file)){res.writeHead(404);return res.end('404');}
  }
  const size=fs.statSync(file).size;
  const headers={'Content-Type':types[path.extname(file).slice(1)]||'application/octet-stream','Accept-Ranges':'bytes','X-Content-Type-Options':'nosniff'};
  let start=0,end=size-1;
  const range=/^bytes=(\d+)-(\d*)$/.exec(req.headers.range||'');
  if(range&&code===200){
    start=Number(range[1]);end=range[2]?Math.min(end,Number(range[2])):end;
    if(start>end){res.writeHead(416,{'Content-Range':'bytes */'+size});return res.end();}
    code=206;headers['Content-Range']='bytes '+start+'-'+end+'/'+size;
  }
  headers['Content-Length']=end-start+1;
  res.writeHead(code,headers);
  if(req.method==='HEAD'||!size)return res.end();
  const stream=fs.createReadStream(file,{start,end});
  res.on('close',()=>stream.destroy());
  stream.on('error',()=>res.destroy());
  stream.pipe(res);
}
async function start(port=0) {
  const server=http.createServer(handle);
  await new Promise((ok,bad)=>server.once('error',bad).listen(port,'127.0.0.1',ok));
  return {url:'http://127.0.0.1:'+server.address().port+'/',close:()=>{server.close();server.closeAllConnections();}};
}
module.exports={start};
if(require.main===module)start(Number(process.env.PORT||4178)).then(s=>console.log(s.url));
