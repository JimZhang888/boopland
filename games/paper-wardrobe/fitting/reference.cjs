// Offline production inputs. Run node fitting/reference.cjs outputDir itemId ...
const path=require('node:path'),fs=require('node:fs'),vm=require('node:vm'),sharp=require('sharp');
const [dir,...ids]=process.argv.slice(2);
if(!dir||!ids.length)throw Error('Example: node fitting/reference.cjs samples roseBlouse sagePleats maryJanes');
const context={window:{}};
vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../wardrobe-art.js'),'utf8'),context);
require('../../../scripts/wardrobe-packs.cjs').read(path.join(__dirname,'..'),vm.createContext(context),context.window.WardrobeCardFiles);
const master=fs.readFileSync(path.join(__dirname,'master.svg'),'utf8');
async function prepare(){
  const cards=await Promise.all(ids.map(async(id,index)=>{
    const sprite=context.window.WardrobeSprites[id];
    if(!Array.isArray(sprite))throw Error('No card: '+id);
    const input=await sharp(Buffer.from(sprite[2].split(',')[1],'base64'))
      .resize(284,340,{fit:'contain',background:'#fff'}).png().toBuffer();
    return {input,left:300*index,top:6};
  }));
  fs.mkdirSync(dir,{recursive:true});
  const write=(name,img)=>img.png().toFile(path.join(dir,name+'.png'));
  await write('master',sharp(Buffer.from(master)));
  const zoom=master.replace('0 0 1024 1536','185 0 636 834')
    .replace('width="1024" height="1536"','width="1018" height="1334"');
  await write('closeup',sharp(Buffer.from(zoom)));
  const torso=master.replace('0 0 1024 1536','247 200 512 384')
    .replace('width="1024" height="1536"','width="1280" height="960"');
  await write('torso',sharp(Buffer.from(torso)));
  for(const id of ids){
    if(!id.endsWith('Crop'))continue;
    const uri=context.window.WardrobeSprites[id][2];
    await write(id+'-card',sharp(Buffer.from(uri.split(',')[1],'base64'))
      .resize(316,320,{fit:'contain',background:'white'}).flatten({background:'white'}));
  }
  await write(ids.join('-'),sharp({create:{width:ids.length*300,height:352,channels:3,background:'white'}}).composite(cards));
}
prepare().catch(err=>{console.error(err);process.exitCode=1});

