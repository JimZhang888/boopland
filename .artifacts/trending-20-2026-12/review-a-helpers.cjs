const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const base=__dirname,root=path.resolve(base,'../..');
const sha=data=>crypto.createHash('sha256').update(data).digest('hex');
function finalSnapshot(slug){
 const source=path.join(root,'games',slug),deliveryFile=path.join(source,'delivery.json');
 if(!fs.existsSync(deliveryFile))throw Error(`${slug}: author has not delivered`);
 const delivery=JSON.parse(fs.readFileSync(deliveryFile,'utf8'));
 if(delivery.status!=='complete')throw Error(`${slug}: delivery status is ${delivery.status}, not complete`);
 const files=fs.readdirSync(source).filter(name=>/\.(?:c?js|json|html|css)$/.test(name)&&fs.statSync(path.join(source,name)).isFile());
 const manifest=files.map(name=>({name,sha256:sha(fs.readFileSync(path.join(source,name)))}));
 const revision=sha(JSON.stringify(manifest)).slice(0,12),snapshot=path.join(base,'rule-review-a-snapshots',slug,revision);
 fs.mkdirSync(snapshot,{recursive:true});
 for(const entry of manifest){const content=fs.readFileSync(path.join(source,entry.name));if(sha(content)!==entry.sha256)throw Error(`${slug}: source changed while snapshotting`);fs.writeFileSync(path.join(snapshot,entry.name),content);}
 const metadata={slug,revision,capturedAt:new Date().toISOString(),delivery,manifest};
 fs.writeFileSync(path.join(snapshot,'review-snapshot.json'),JSON.stringify(metadata,null,2));
 return {...metadata,source,snapshot,engine:fs.existsSync(path.join(snapshot,'engine.js'))?require(path.join(snapshot,'engine.js')):null,
  unchanged(){return manifest.every(file=>fs.existsSync(path.join(source,file.name))&&sha(fs.readFileSync(path.join(source,file.name)))===file.sha256);}};
}
function saveEvidence(name,result){const file=path.join(base,name);fs.writeFileSync(file,JSON.stringify(result,null,2));return file;}
function annotate(slug,review){const file=path.join(base,'rule-review-a.json'),report=JSON.parse(fs.readFileSync(file,'utf8'));report.reviews[slug]=review;report.updatedAt=new Date().toISOString();report.status='in-progress';fs.writeFileSync(file,JSON.stringify(report,null,2));}
module.exports={base,root,sha,finalSnapshot,saveEvidence,annotate};
