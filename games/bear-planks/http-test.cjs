const http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const server=http.createServer((req,res)=>{
 let p=new URL(req.url,'http://localhost').pathname;
 if(!/^\/(i18n\.js|analytics\.js|game-loader\.js|games\/bear-planks\/[\w.-]+)$/.test(p)){res.writeHead(404);return res.end()}
 res.setHeader('Content-Type',({'.css':'text/css','.html':'text/html','.js':'text/javascript','.webp':'image/webp'})[path.extname(p)]);
 res.end(fs.readFileSync(path.join(__dirname,'../..',p)));
});
server.listen(0,'127.0.0.1',()=>{process.env.BEAR_URL='http://127.0.0.1:'+server.address().port+'/games/bear-planks/index.html';server.unref();require('./qa-browser.cjs')});
