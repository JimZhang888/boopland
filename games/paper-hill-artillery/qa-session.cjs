const {Browser,url,sleep}=require('./qa-browser.cjs');
const readline=require('node:readline');
(async()=>{const b=new Browser();console.log(JSON.stringify(await b.init()));await b.size(1280,720);await b.nav(url+'?lang=zh-CN');const rl=readline.createInterface({input:process.stdin});for await(const code of rl){try{if(code==='exit'){await b.close();break;}const result=await eval('(async()=>{'+code+'})()');console.log(JSON.stringify(result??'done'));}catch(e){console.log('ERROR '+e.stack);}}})().catch(console.error);
