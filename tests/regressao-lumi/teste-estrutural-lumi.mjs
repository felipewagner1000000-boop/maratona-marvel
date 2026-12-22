// Uso: node teste-estrutural-lumi.mjs <URL do index.html> <baseline.json> [--gravar]
// Sem --gravar: compara com o baseline e sai com erro se algo mudou.
import {chromium} from 'playwright';
import fs from 'fs';
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e)));
const URL_=process.argv[2]||'http://localhost:8765/index.html';await p.goto(URL_);await p.waitForTimeout(5000);
const out=await p.evaluate(()=>{
 const bot=ROBO3D.bots[0];const ids=ROBO3D.itens;const res={};
 const fp=(root)=>{let mn=[1e9,1e9,1e9],mx=[-1e9,-1e9,-1e9],v=0,m=0,tri=0;
  root.updateMatrix&&root.updateMatrix();
  const walk=(o,M)=>{o.updateMatrix();const e=o.matrix.elements;
    const N=mul(M,e);
    if(o.isMesh&&o.geometry){m++;const g=o.geometry;if(!g.boundingBox)g.computeBoundingBox();const bb=g.boundingBox;v+=g.attributes.position.count;tri+=g.index?g.index.count/3:g.attributes.position.count/3;
      for(const x of [bb.min.x,bb.max.x])for(const y of [bb.min.y,bb.max.y])for(const z of [bb.min.z,bb.max.z]){const q=[N[0]*x+N[4]*y+N[8]*z+N[12],N[1]*x+N[5]*y+N[9]*z+N[13],N[2]*x+N[6]*y+N[10]*z+N[14]];for(let i=0;i<3;i++){mn[i]=Math.min(mn[i],q[i]);mx[i]=Math.max(mx[i],q[i]);}}}
    o.children.forEach(c=>walk(c,N));};
  function mul(a,b){const r=new Array(16).fill(0);for(let i=0;i<4;i++)for(let j=0;j<4;j++)for(let k=0;k<4;k++)r[j*4+i]+=a[k*4+i]*b[j*4+k];return r;}
  const I=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1];
  root.children.forEach(c=>walk(c,I));
  return {meshes:m,verts:v,tris:Math.round(tri),min:mn.map(x=>+x.toFixed(4)),max:mx.map(x=>+x.toFixed(4))};};
 for(const id of ids){bot.setItems([id]);const its=bot.items||[];res[id]=its.map(it=>({anchor:it.a&&it.a.name||it.a,own:!!it.updater||undefined,fp:fp(it.o||it)}));}
 bot.setItems([]);
 return {ids,res,sample:Object.keys(bot.items&&bot.items[0]||{})};
});
const gravar=process.argv.includes('--gravar');const alvo=process.argv[3]||'baseline-lumi-itens.json';
await b.close();
if(errs.length){console.log('ERROS JS:',errs);process.exit(2);}
if(Object.keys(out.res).length!==55){console.log('ESPERADO 55 itens, veio',Object.keys(out.res).length);process.exit(2);}
if(gravar){fs.writeFileSync(alvo,JSON.stringify(out.res,null,1));console.log('baseline gravado:',alvo);}
else{const ref=JSON.parse(fs.readFileSync(alvo,'utf8'));const dif=Object.keys(ref).filter(k=>JSON.stringify(ref[k])!==JSON.stringify(out.res[k]));
 console.log(dif.length?'DIFERENTES: '+dif.join(', '):'OK: 55 acessorios identicos ao baseline');process.exit(dif.length?1:0);}
