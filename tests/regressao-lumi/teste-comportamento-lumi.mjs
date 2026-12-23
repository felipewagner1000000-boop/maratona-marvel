// Teste de comportamento da L.U.M.I. (Entrega 1.5A): 19 expressoes, 14 movimentos, regras de classe e poses das maos.
// Uso: node teste-comportamento-lumi.mjs <URL do index.html> <baseline.json> [--gravar | --mutacoes | --repetir [N]]
// --repetir compara N vezes seguidas (padrao 30), abrindo um navegador novo em cada vez.
// Codigos de saida: 0 = OK; 1 = DIFERENTES (comportamento mudou) ou mutacao NAO detectada;
//   2 = erro de JS, falha silenciosa do motor, ou algum cenario nao foi executado como esperado (inclusive dentro de uma mutacao); 3 = TIMEOUT (motor nao ficou pronto em 60 s);
//   4 = o motor nao e o mesmo do baseline (ao comparar) ou o servidor nao entrega o motor do repositorio (--gravar):
//       nada e comparado nem gravado. O baseline nunca e atualizado sozinho.
// Nada no site e modificado. O tempo do robo e avancado a mao (update) e o sorteio tem semente fixa.
// As mutacoes (--mutacoes) alteram o motor somente na resposta HTTP, em memoria, dentro do navegador de teste.
import {chromium} from 'playwright';
import fs from 'fs';
import crypto from 'crypto';

// so sao aceitos: ate 2 argumentos (URL e baseline) e as opcoes conhecidas; qualquer outra coisa nao executa nada
const recusar=msg=>{console.log(msg);process.exit(1);};
const ARGS=process.argv.slice(2),livres=[],opcoes=new Set();let valorN;
for(let i=0;i<ARGS.length;i++){const a=ARGS[i];
 if(a==='--gravar'||a==='--mutacoes')opcoes.add(a);
 else if(a==='--repetir'){opcoes.add(a);if(i+1<ARGS.length&&!ARGS[i+1].startsWith('-'))valorN=ARGS[++i];}
 else if(a.startsWith('-')||livres.length===2)recusar('Opcao ou argumento desconhecido: '+a+'\nNada foi executado.');
 else livres.push(a);}
const URL_=livres[0]||'http://localhost:8765/index.html';
const ALVO=livres[1]||'tests/regressao-lumi/baseline-comportamento-lumi.json';
const GRAVAR=opcoes.has('--gravar'),MUTACOES=opcoes.has('--mutacoes'),REPETIR=opcoes.has('--repetir');
if(opcoes.size>1)recusar('Use apenas um: --gravar, --mutacoes ou --repetir.');
const VEZES=REPETIR?(valorN===undefined?30:Number(valorN)):1;
if(!Number.isInteger(VEZES)||VEZES<1){console.log('--repetir precisa de um numero inteiro maior que zero.');process.exit(1);}
const MOTOR=new URL('../../js/robot3d.min.js',import.meta.url);
const sha256=x=>crypto.createHash('sha256').update(x).digest('hex');
// comparando: SHA-256 do baseline; com --gravar: SHA-256 do arquivo local. O servidor precisa entregar o mesmo.
let motorEsperado=null;
const motorDiferente=(onde,atual)=>new Falha(4,(GRAVAR?'MOTOR DIFERENTE DO ARQUIVO LOCAL':'MOTOR DIFERENTE DO BASELINE')+' ('+onde+')\n  '+(GRAVAR?'local:    ':'baseline: ')+motorEsperado+'\n  atual:    '+atual+'\n'+(GRAVAR?'Nada foi gravado.':'Nada foi comparado e o baseline NAO foi alterado.'));

const EMOCOES=['happy','neutral','joy','laugh','excited','surprised','angry','sad','sleepy','love','bliss','wink','dizzy','thinking','smug','scared','shy','yawn','worried'];
const MOVIMENTOS=['jump','spin','flip','dance','look','bow','curious','pulse','wave','yawn','peek','wiggle','startle','giggle'];
// [classe, movimento esperado, duracao em s, emocao esperada no inicio]
const REGRAS=[
 ['hop','jump',1.3,'surprised'],['r8-jump','jump',1.3,'joy'],['r8-spin','spin',1.5,'joy'],['r8-flip','flip',1.35,'excited'],
 ['r8-dance','dance',3.3,'excited'],['party','dance',3.3,'excited'],['rcel','dance',3.3,'excited'],['beat','dance',3.3,'excited'],
 ['pz-dan','dance',2.9,'excited'],['r8-look','look',2.6,'neutral'],['pz-look','look',3.2,'neutral'],['r8-bow','bow',1.8,'bliss'],
 ['r8-curious','curious',2.2,'thinking'],['r8-pulse','pulse',2.8,'surprised'],['wave','wave',2.6,'joy'],['wk','wave',2.6,'joy'],
 ['ryawn','yawn',2.2,'yawn'],['peek','peek',2,'thinking'],['pz-sur','startle',1,'surprised'],['pz-tick','giggle',2.5,'laugh'],
 ['r6-diz','dizzy',2.2,'dizzy'],['r6-shake','wiggle',1.2,'worried'],['r5-x','wiggle',1.2,'happy'],['r6-x','wiggle',1.2,'happy'],['r7-x','wiggle',1.2,'happy']];
// classes que so definem a emocao (sem movimento proprio)
const SO_EMOCAO=[['pz-shy','shy'],['pz-wink','wink'],['pz-love','love'],['pz-pet','bliss'],['pz-thk','thinking']];
// item de mao: esconde a mao? tem pose de braco? quantas partes e efeitos extras (ext) entram na cena,
// quantos desses efeitos ja estao visiveis antes do gatilho e quantos, escondidos, so o gatilho revela
const MAOS={
 escudo:{esconde:false,pose:false,partes:1,efeitos:0,efeitosVisiveis:0,revelados:0},
 martelo:{esconde:true,pose:true,partes:1,efeitos:3,efeitosVisiveis:3,revelados:0},
 espada:{esconde:true,pose:true,partes:1,efeitos:2,efeitosVisiveis:2,revelados:0},
 varinha:{esconde:true,pose:true,partes:1,efeitos:3,efeitosVisiveis:3,revelados:0},
 manopla:{esconde:true,pose:false,partes:2,efeitos:2,efeitosVisiveis:1,revelados:1}};

const CASOS=[
 ...EMOCOES.map(e=>({id:'emocao:'+e,tipo:'emocao',emo:e,quadros:45})),
 ...MOVIMENTOS.map(m=>({id:'movimento:'+m,tipo:'movimento',mov:m,dur:2,quadros:75})),
 ...REGRAS.map(([c,m,d,e])=>({id:'classe:'+c,tipo:'classe',cls:c,mov:m,emo:e,quadros:Math.ceil((d+0.5)*30)})),
 ...SO_EMOCAO.map(([c,e])=>({id:'classe-emocao:'+c,tipo:'so-emocao',cls:c,emo:e,quadros:30})),
 ...Object.keys(MAOS).flatMap(i=>[
  {id:'mao-repouso:'+i,tipo:'mao',item:i,quadros:60},
  {id:'mao-gatilho:'+i,tipo:'mao',item:i,gatilho:true,quadros:90},
  {id:'mao-remover:'+i,tipo:'mao',item:i,remover:true,quadros:90}]),
 // robos sem item, um para cada duracao: comparacoes so valem entre cenarios no mesmo instante
 ...[60,75,90].map(q=>({id:'controle:sem-nada-'+q,tipo:'controle',quadros:q}))];

// ---- roda dentro da pagina ----
const PREPARAR=()=>{
 window.__rodar=(c)=>{
  const r4=v=>{v=Math.round(v*1e4)/1e4;return v===0?0:v;};
  const h=document.createElement('div');h.className='dm';h.style.cssText='position:fixed;left:0;top:0;width:100px;height:128px';
  h.__ids=[];document.body.appendChild(h);
  window.__semente(1);const b=ROBO3D.mount(h);
  // valores que o construtor sorteia: fixados para o teste nao depender da ordem de criacao dos objetos
  b.idleT=999;b.blinkT=999;b.autoWave=999;
  // registro estrutural dos comandos de desenho do rosto (nao e comparacao de imagem)
  let ops=[];const arg=a=>typeof a==='number'?r4(a):(a&&typeof a==='object'?'obj':a);
  const ctxReal=b.face.ctx;
  // gradientes embrulhados precisam ser entregues ao contexto real sem o Proxy
  const reais=new WeakMap();
  b.face.ctx=new Proxy(ctxReal,{
   get(t,k){const v=t[k];if(typeof v!=='function')return v;return (...a)=>{ops.push(String(k)+'('+a.map(arg).join(',')+')');const ret=v.apply(t,a);
     if(ret&&typeof ret.addColorStop==='function'){const w={addColorStop:(...x)=>{ops.push('grad.addColorStop('+x.map(arg).join(',')+')');ret.addColorStop(...x);}};reais.set(w,ret);return w;}return ret;};},
   set(t,k,v){ops.push(String(k)+'='+(typeof v==='number'?r4(v):typeof v==='string'?v:'gradiente'));t[k]=(v&&reais.get(v))||v;return true;}});
  // presenca na cena: somente leitura, nao entra nos valores comparados com o baseline
  const naCena=()=>{const s=new Set();b.scene.traverse(o=>s.add(o));return s;};
  const visivel=o=>{for(;o;o=o.parent)if(!o.visible)return false;return true;};
  const desenha=o=>{let n=0;o.traverse(x=>{if((x.isMesh||x.isPoints||x.isSprite||x.isLine)&&visivel(x))n++;});return n>0;};
  const inicioAvisos=window.__avisos.length;
  const antes=c.item?naCena():null;let cena=null,partes=[],efeitos=[];
  // aceso: desenhavel e com material que nao esta totalmente transparente
  const aceso=o=>{let n=0;o.traverse(x=>{if((x.isMesh||x.isPoints||x.isSprite||x.isLine)&&visivel(x)&&[].concat(x.material).some(m=>m.visible&&(!m.transparent||m.opacity>0.01)))n++;});return n>0;};
  const diferenca=()=>{const agora=naCena();return {sobra:[...agora].filter(o=>!antes.has(o)).length,falta:[...antes].filter(o=>!agora.has(o)).length};};
  window.__semente(2);
  if(c.item){b.setItems([c.item]);
   partes=b.items.map(i=>i.o);efeitos=b.items.flatMap(i=>i.ext||[]);const agora=naCena();
   cena={equipou:{partes:partes.filter(o=>agora.has(o)&&desenha(o)).length,efeitos:efeitos.filter(o=>agora.has(o)).length,efeitosVisiveis:efeitos.filter(o=>agora.has(o)&&desenha(o)).length}};}
  if(c.emo&&c.tipo==='emocao')b.emote(c.emo,999);
  if(c.mov&&c.tipo==='movimento')b.play(c.mov,c.dur);
  if(c.cls){h.className='dm '+c.cls;b.syncCls();}
  const inicio={act:b.act?b.act.name:null,emocao:b.clsEmo||(b.emo&&b.emo.name)||'happy',itens:b.items.length};
  // mesma semente com ou sem gatilho: a unica diferenca entre os dois cenarios e a chamada do gatilho
  window.__semente(3);
  // retrato imediatamente antes do gatilho; depois dele, cada efeito e observado em TODOS os quadros
  let ocultos=[];const acendeu=new Set();
  if(cena){const agora=naCena(),presentes=efeitos.filter(o=>agora.has(o));ocultos=presentes.filter(o=>!desenha(o));
   cena.antesGatilho={efeitos:presentes.length,efeitosVisiveis:presentes.length-ocultos.length};}
  if(c.gatilho)b.items.forEach(i=>i.trig&&i.trig());
  const corpo=[],rosto=[],desenho=[],emocoes=[],acts=[];let quadros=0;
  for(let q=1;q<=c.quadros;q++){
   if(c.remover&&q===31){b.setItems([]);cena.removeu=diferenca();}
   ops=[];b.update(1/30);quadros++;
   if(cena){const agora=naCena();efeitos.forEach(o=>{if(agora.has(o)&&aceso(o))acendeu.add(o);});}
   const a=b.act?b.act.name:null;if(acts[acts.length-1]!==a)acts.push(a);
   if(emocoes[emocoes.length-1]!==b.curEmo)emocoes.push(b.curEmo);
   if(q%3===0){
    const p=[];Object.keys(b.n).sort().forEach(k=>{const n=b.n[k];p.push(k,n.quaternion.toArray().map(r4),n.position.toArray().map(r4),n.scale.toArray().map(r4));});
    p.push(b.pivot.position.toArray().map(r4),b.pivot.rotation.toArray().slice(0,3).map(r4),b.pivot.scale.toArray().map(r4));
    b.items.forEach(i=>i.o.traverse(o=>p.push(o.position.toArray().map(r4),o.quaternion.toArray().map(r4),o.scale.toArray().map(r4),o.visible)));
    p.push('mao',b.n.MaoE.material.visible,'brilho',b.glowMats.map(m=>[r4(m.emissive.r),r4(m.emissive.g),r4(m.emissive.b),r4(m.emissiveIntensity)]),'luz',r4(b.fxLight.intensity));
    corpo.push(JSON.stringify(p));
    rosto.push(JSON.stringify(Object.keys(b.face.p).sort().map(k=>[k,r4(b.face.p[k])])));
    desenho.push(ops.join(';'));
   }
  }
  const braco=['BracoE','AntebracoE','MaoE'].map(k=>b.n[k].quaternion.toArray().map(r4));
  const fim={act:b.act?b.act.name:null,maoVisivel:b.n.MaoE.material.visible,maoEhMalha:!!b.n.MaoE.isMesh,itens:b.items.length,braco:JSON.stringify(braco)};
  if(cena){cena.depois={acesos:acendeu.size,revelados:ocultos.filter(o=>acendeu.has(o)).length};}
  if(cena){const agora=naCena();cena.fim=c.remover?diferenca():{partes:partes.filter(o=>agora.has(o)).length,efeitos:efeitos.filter(o=>agora.has(o)).length};}
  b.face.ctx=ctxReal;h.remove();
  return {cena,falhas:window.__avisos.slice(inicioAvisos),inicio,fim,quadros,emocoes,acts,corpo:corpo.join('|'),rosto:rosto.join('|'),desenho:desenho.join('|'),operacoes:desenho.join(';').length};
 };
};
const SEMENTE=()=>{let s=1;window.__semente=n=>{s=1000+n;};Math.random=()=>{s=(s*1664525+1013904223)%4294967296;return s/4294967296;};};
// antes dos scripts da pagina: guarda os avisos "[robo 3D]" (o motor engole erros assim) e qual script instalou o motor
const INSTRUMENTAR=()=>{
 window.__avisos=[];
 for(const k of ['warn','error']){const original=console[k].bind(console);console[k]=(...a)=>{const t=a.map(String).join(' ');if(t.startsWith('[rob'))window.__avisos.push(t);original(...a);};}
 window.__motores=[];let motor;
 Object.defineProperty(window,'ROBO3D',{configurable:true,enumerable:true,get:()=>motor,set:v=>{window.__motores.push((document.currentScript&&document.currentScript.src)||'');motor=v;}});
};
const PRONTO=()=>{const o=window.ROBO3D&&ROBO3D.bots&&ROBO3D.bots[0];return !!(o&&typeof o.update==='function'&&typeof o.syncCls==='function'&&ROBO3D.ready()&&o.n&&o.n.Cabeca&&o.n.MaoE&&o.face&&Array.isArray(ROBO3D.emotions)&&Array.isArray(ROBO3D.itens)&&ROBO3D.itens.length===55);};

const H=x=>crypto.createHash('sha256').update(x).digest('hex').slice(0,16);
class Falha extends Error{constructor(codigo,msg){super(msg);this.codigo=codigo;}}

async function medir(b,mutacao){
 const ctx=await b.newContext({serviceWorkers:'block',reducedMotion:'no-preference',viewport:{width:412,height:915},deviceScaleFactor:2});
 try{
  const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e)));
  let aplicada=0;
  if(mutacao)await p.route('**/js/robot3d.min.js*',async r=>{const resp=await r.fetch();const t=await resp.text();
    aplicada=t.split(mutacao.de).length-1;await r.fulfill({response:resp,body:t.split(mutacao.de).join(mutacao.para)});});
  // confere o motor que a pagina realmente recebe (busca direta, sem a troca feita nas mutacoes)
  const servido=await ctx.request.get(new URL('js/robot3d.min.js',URL_).href);
  const hashServido=servido.ok()?sha256(await servido.body()):null;
  if(!hashServido)throw new Falha(4,'O servidor nao entregou js/robot3d.min.js (HTTP '+servido.status()+'). '+(GRAVAR?'Nada foi gravado.':'Nada foi comparado.'));
  if(hashServido!==motorEsperado)throw motorDiferente('arquivo entregue pelo servidor',hashServido);
  const corpos={};p.on('response',r=>{if(r.request().resourceType()==='script')(corpos[r.url()]??=[]).push(r.body().then(sha256,()=>null));});
  // o script que de fato instalou o motor precisa ser o esperado (nas mutacoes o conteudo e alterado de proposito)
  const conferirCarregado=async()=>{
   if(mutacao)return;
   const fontes=await p.evaluate(()=>window.__motores);
   if(!fontes.length||fontes.some(u=>!u||!corpos[u]))throw new Falha(4,'Nao foi possivel identificar o script que instalou o motor na pagina. '+(GRAVAR?'Nada foi gravado.':'Nada foi comparado.'));
   for(const u of fontes)for(const h of await Promise.all(corpos[u]))if(h!==motorEsperado)throw motorDiferente('script carregado pela pagina: '+new URL(u).pathname,h||'(conteudo indisponivel)');
  };
  await p.addInitScript(SEMENTE);await p.addInitScript(INSTRUMENTAR);await p.goto(URL_);
  try{await p.waitForFunction(PRONTO,null,{timeout:60000,polling:100});}
  catch(e){
    const avisos=await p.evaluate(()=>window.__avisos||[]);
    if(mutacao&&(errs.length||avisos.length))throw new Falha(2,'ERRO DE EXECUCAO na mutacao "'+mutacao.nome+'": o motor alterado nao iniciou. Erros JS: '+[...errs,...avisos].join(' | '));
    throw new Falha(3,'TIMEOUT: o motor 3D da L.U.M.I. nao ficou pronto em 60 s.'+(errs.length?' Erros JS: '+errs.join(' | '):''));}
  if(mutacao&&aplicada!==1)throw new Falha(2,'MUTACAO NAO APLICADA ('+aplicada+' ocorrencias): '+mutacao.nome);
  await conferirCarregado();
  const listas=await p.evaluate(()=>({emo:ROBO3D.emotions,itens:ROBO3D.itens}));
  const problemas=[];
  if(JSON.stringify(listas.emo)!==JSON.stringify(EMOCOES))problemas.push('lista de expressoes mudou: '+listas.emo.join(','));
  await p.evaluate(PREPARAR);
  const res={},brutos={},cenaProblemas=[];let avisosNosCenarios=0;
  for(const c of CASOS){
   let r;try{r=await p.evaluate(c=>window.__rodar(c),c);}catch(e){problemas.push(c.id+': nao executou ('+String(e).slice(0,120)+')');continue;}
   brutos[c.id]=r;
   const falta=m=>problemas.push(c.id+': '+m);
   avisosNosCenarios+=r.falhas.length;r.falhas.forEach(f=>falta('falha silenciosa do motor: '+f.slice(0,160)));
   if(c.tipo==='mao'){
    const E=MAOS[c.item],k=r.cena,cenaFalhou=m=>{cenaProblemas.push({id:c.id,msg:m});falta(m);};
    if(k.equipou.partes!==E.partes)cenaFalhou('o item nao apareceu na cena ao equipar ('+k.equipou.partes+' de '+E.partes+' partes)');
    if(k.equipou.efeitos!==E.efeitos)cenaFalhou('efeitos na cena ao equipar: '+k.equipou.efeitos+' de '+E.efeitos);
    if(k.equipou.efeitosVisiveis<E.efeitosVisiveis)cenaFalhou('efeitos visiveis ao equipar: '+k.equipou.efeitosVisiveis+' de '+E.efeitosVisiveis);
    if(k.antesGatilho.efeitos!==E.efeitos||k.antesGatilho.efeitosVisiveis!==E.efeitosVisiveis)cenaFalhou('antes do gatilho: '+k.antesGatilho.efeitos+' efeito(s) na cena e '+k.antesGatilho.efeitosVisiveis+' visivel(is); esperado '+E.efeitos+' e '+E.efeitosVisiveis);
    if(c.gatilho){
     if(k.depois.revelados!==E.revelados)cenaFalhou('depois do gatilho: '+k.depois.revelados+' efeito(s) escondido(s) apareceram; esperado '+E.revelados);
     if(k.depois.acesos!==E.efeitos)cenaFalhou('depois do gatilho: '+k.depois.acesos+' de '+E.efeitos+' efeito(s) ficaram visiveis');}
    else if(!c.remover&&k.depois.revelados)cenaFalhou('sem gatilho: '+k.depois.revelados+' efeito(s) escondido(s) apareceram sozinhos');
    if(c.remover)for(const [quando,d] of [['ao remover',k.removeu],['no fim',k.fim]]){
     if(d.sobra)cenaFalhou(quando+': sobraram '+d.sobra+' objeto(s) do item ou dos efeitos na cena');
     if(d.falta)cenaFalhou(quando+': a remocao apagou '+d.falta+' objeto(s) que nao eram do item');}
    else if(k.fim.partes<k.equipou.partes||k.fim.efeitos<k.equipou.efeitos)cenaFalhou('item ou efeito sumiu da cena durante o cenario');
   }
   if(r.quadros!==c.quadros)falta('executou '+r.quadros+' de '+c.quadros+' quadros');
   if(!r.operacoes)falta('o rosto nao desenhou nada');
   if(c.tipo==='emocao'&&r.emocoes.join()!==c.emo)falta('emocao obtida: '+r.emocoes.join('>'));
   if(c.tipo==='movimento'&&(r.inicio.act!==c.mov||r.acts[0]!==c.mov||r.fim.act!==null))falta('movimento nao rodou ate o fim: '+r.acts.join('>'));
   if(c.tipo==='classe'){
    if(r.inicio.act!==c.mov||r.acts[0]!==c.mov)falta('esperado movimento '+c.mov+', obtido '+r.inicio.act);
    if(r.emocoes[0]!==c.emo)falta('esperada emocao '+c.emo+', obtida '+r.emocoes[0]);
    if(r.fim.act!==null)falta('o movimento nao terminou');}
   if(c.tipo==='so-emocao'&&(r.inicio.act!==null||r.emocoes.join()!==c.emo))falta('esperada so a emocao '+c.emo+': '+r.emocoes.join('>')+' act='+r.inicio.act);
   res[c.id]={quadros:r.quadros,movimentos:r.acts,emocoes:r.emocoes,corpo:H(r.corpo),rosto:H(r.rosto),desenho:H(r.desenho)};
  }
  const ctl60=brutos['controle:sem-nada-60'],ctl=brutos['controle:sem-nada-75'],ctl90=brutos['controle:sem-nada-90'];
  if(ctl60&&ctl&&ctl90){
   if(!ctl.fim.maoEhMalha)problemas.push('MaoE deixou de ser malha');
   for(const m of MOVIMENTOS){const r=brutos['movimento:'+m];if(r&&r.corpo===ctl.corpo)problemas.push('movimento:'+m+': o corpo ficou igual ao de um robo parado');}
   for(const [i,esp] of Object.entries(MAOS)){
    const a=brutos['mao-repouso:'+i],g=brutos['mao-gatilho:'+i],x=brutos['mao-remover:'+i];if(!a||!g||!x)continue;
    if(a.inicio.itens<1)problemas.push(i+': item nao foi equipado');
    if(a.fim.maoVisivel!==!esp.esconde)problemas.push(i+': mao visivel='+a.fim.maoVisivel+', esperado '+(!esp.esconde));
    if(esp.pose&&a.fim.braco===ctl60.fim.braco)problemas.push(i+': o braco nao assumiu a pose do item');
    if(!esp.pose&&a.fim.braco!==ctl60.fim.braco)problemas.push(i+': item sem pose mudou o braco em repouso');
    if(a.corpo===ctl60.corpo)problemas.push(i+': corpo e item iguais ao robo sem item');
    if(x.fim.itens!==0||x.fim.maoVisivel!==true)problemas.push(i+': ao remover, o item ou a mao escondida permaneceu');
    if(x.fim.braco!==ctl90.fim.braco)problemas.push(i+': ao remover, o braco nao voltou ao normal');
   }
   for(const i of ['martelo','espada','varinha','manopla']){const g=brutos['mao-gatilho:'+i];
    // compara o gatilho com o mesmo item sem gatilho, quadro a quadro
    const a=brutos['mao-repouso:'+i];if(a&&g&&g.corpo.startsWith(a.corpo))problemas.push(i+': o gatilho nao mudou nada');}
  }else problemas.push('controle nao executou');
  const distintos=(prefixo,campo)=>new Set(Object.keys(res).filter(k=>k.startsWith(prefixo)).map(k=>res[k][campo])).size;
  if(distintos('emocao:','rosto')!==EMOCOES.length)problemas.push('ha expressoes com parametros de rosto identicos');
  if(distintos('movimento:','corpo')!==MOVIMENTOS.length)problemas.push('ha movimentos identicos entre si');
  const avisos=await p.evaluate(()=>window.__avisos.length);
  if(avisos>avisosNosCenarios)problemas.push('falha silenciosa do motor: '+(avisos-avisosNosCenarios)+' aviso(s) fora dos cenarios');
  await conferirCarregado();
  if(errs.length)problemas.push('erros de JS: '+errs.join(' | '));
  if(Object.keys(res).length!==CASOS.length)problemas.push('executados '+Object.keys(res).length+' de '+CASOS.length+' cenarios');
  // falhas de execucao (diferentes das verificacoes de comportamento): impedem contar uma mutacao como detectada
  const execucao=problemas.filter(x=>x.includes(': nao executou (')||x.includes('falha silenciosa do motor')||x.startsWith('erros de JS:')||x.startsWith('executados '));
  return {res,problemas,execucao,cena:cenaProblemas};
 }finally{await ctx.close();}
}

const CAMPOS=['quadros','movimentos','emocoes','corpo','rosto','desenho'];
const comparar=(ref,obtido)=>[...new Set([...Object.keys(ref),...Object.keys(obtido)])].flatMap(k=>{
 if(!ref[k]||!obtido[k])return [{id:k,campos:['ausente']}];
 const campos=CAMPOS.filter(c=>JSON.stringify(ref[k][c])!==JSON.stringify(obtido[k][c]));return campos.length?[{id:k,campos}]:[];});

// [nome, trecho original, trecho alterado, prefixo dos cenarios que DEVEM acusar]
const MUTANTES=[
 ['expressao feliz: olhos mais largos','joy:{smile:1,w:1.15','joy:{smile:1,w:1.25','emocao:joy'],
 ['desenho do rosto: brilho diferente','[[34,.07],[20,.13],[9,.3]]','[[34,.07],[20,.13],[9,.35]]','emocao:'],
 ['pulo mais lento','/^hop$/,"jump",1.3','/^hop$/,"jump",1.4','classe:hop'],
 ['espiar: giro menor','i=22*Fn(e,.25)','i=19*Fn(e,.25)','movimento:peek'],
 ['sacudida: menos amplitude','o=7*Math.sin(e*Math.PI*6)','o=6*Math.sin(e*Math.PI*6)','movimento:wiggle'],
 ['susto: pulo menor','n=.2*qt(tt(e/.5,0,1))','n=.17*qt(tt(e/.5,0,1))','movimento:startle'],
 ['risadinha: menos amplitude','o=4.5*Math.sin(t*34)','o=4*Math.sin(t*34)','movimento:giggle'],
 ['aceno: braco levantado menos','Lt(0,0,-95+4*Math.sin','Lt(0,0,-88+4*Math.sin','movimento:wave'],
 ['danca e comemoracao: braco diferente','l*(70+25*h','l*(64+25*h','movimento:dance'],
 ['pose do martelo','pose:id([-10,0,20],[-42,0,0])','pose:id([-10,0,26],[-42,0,0])','mao-repouso:martelo'],
 ['espada deixa de esconder a mao','hideHand:!0,pose:id([-26,0,30]','hideHand:!1,pose:id([-26,0,30]','mao-repouso:espada'],
 ['mao nao volta ao remover item','MaoE.material.visible=!0','MaoE.material.visible=!1','mao-remover:'],
 ['classe pz-wink troca de emocao','"pz-wink":"wink"','"pz-wink":"smug"','classe-emocao:pz-wink'],
 ['classe wk deixa de acenar','/^(wave|wk)$/','/^(wave)$/','classe:wk'],
 ['anel da manopla nao aparece no gatilho','y.visible=!0;let G=b/.6','y.visible=!1;let G=b/.6','mao-gatilho:manopla']];

const abrir=()=>chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
let saida=0,b=null;
try{
 if(!GRAVAR){
  motorEsperado=JSON.parse(fs.readFileSync(ALVO,'utf8')).motor_sha256;
  if(!motorEsperado)throw new Falha(4,'O baseline nao tem motor_sha256. Nada foi comparado.');
 }
 if(!fs.existsSync(MOTOR))throw new Falha(4,'js/robot3d.min.js nao foi encontrado. '+(GRAVAR?'Nada foi gravado.':'Nada foi comparado.'));
 const local=sha256(fs.readFileSync(MOTOR));
 if(GRAVAR)motorEsperado=local;
 else if(local!==motorEsperado)throw motorDiferente('js/robot3d.min.js',local);
 if(REPETIR){
  const ref=JSON.parse(fs.readFileSync(ALVO,'utf8')).cenarios;let ok=0;
  for(let i=1;i<=VEZES;i++){
   b=await abrir();
   const {res,problemas}=await medir(b);const d=comparar(ref,res);
   await b.close();b=null;
   if(problemas.length){saida=2;console.log('execucao '+i+'/'+VEZES+': CENARIOS COM PROBLEMA:\n '+problemas.join('\n '));}
   else if(d.length){saida=saida||1;console.log('execucao '+i+'/'+VEZES+': DIFERENTES ('+d.length+'): '+d.map(x=>x.id).join(', '));}
   else{ok++;console.log('execucao '+i+'/'+VEZES+': OK ('+Object.keys(res).length+' cenarios)');}
  }
  console.log('execucoes identicas ao baseline: '+ok+' de '+VEZES);
 }else{
  b=await abrir();
 if(MUTACOES){
  const ref=JSON.parse(fs.readFileSync(ALVO,'utf8')).cenarios;let ok=0;
  // controle: troca um trecho por ele mesmo; nao pode acusar nada
  const igual=await medir(b,{nome:'controle',de:'joy:{smile:1,w:1.15',para:'joy:{smile:1,w:1.15'});
  // erro de execucao = falha ao rodar, erro de JavaScript ou cenario ausente na comparacao
  const erroDe=(m,d)=>{const aus=d.filter(x=>x.campos.includes('ausente')).map(x=>x.id);
   return m.execucao.length||aus.length?[...m.execucao,...(aus.length?['cenarios ausentes: '+aus.join(', ')]:[])].join('\n   '):null;};
  let erros=0;
  const dIgual=comparar(ref,igual.res),erroIgual=erroDe(igual,dIgual);
  const falsos=dIgual.length+igual.problemas.length;
  if(erroIgual){saida=2;console.log('ERRO DE EXECUCAO no controle sem alteracao:\n   '+erroIgual);}
  else if(falsos){saida=1;console.log('FALHOU  controle sem alteracao acusou '+falsos+' diferenca(s)');}
  else console.log('OK      controle sem alteracao: nenhuma diferenca');
  for(const [nome,de,para,prefixo] of MUTANTES){
   const m=await medir(b,{nome,de,para});const d=comparar(ref,m.res);
   const erro=erroDe(m,d);
   if(erro){erros++;saida=2;console.log('ERRO DE EXECUCAO '+nome+' (nao conta como detectada):\n   '+erro);continue;}
   const alvo=d.filter(x=>x.id.startsWith(prefixo));
   const alvoCena=m.cena.filter(x=>x.id.startsWith(prefixo));
   if(alvo.length){ok++;console.log('DETECTADA     '+nome+' (aplicada 1x) -> '+d.length+' cenario(s), ex.: '+alvo[0].id+' ['+alvo[0].campos+']');}
   else if(alvoCena.length){ok++;console.log('DETECTADA     '+nome+' (aplicada 1x) -> verificacao de cena: '+alvoCena[0].id+': '+alvoCena[0].msg);}
   else{saida=saida||1;console.log('NAO DETECTADA '+nome+' (diferencas fora do alvo: '+d.length+')');}
  }
  console.log('mutacoes detectadas: '+ok+' de '+MUTANTES.length+'; com erro de execucao: '+erros);
 }else{
  const {res,problemas}=await medir(b);
  if(problemas.length){console.log('CENARIOS COM PROBLEMA:\n '+problemas.join('\n '));saida=2;}
  else if(GRAVAR){
   fs.writeFileSync(ALVO,JSON.stringify({motor_sha256:motorEsperado,navegador:b.version(),cenarios:res},null,1)+'\n');
   console.log('baseline gravado: '+ALVO+' ('+Object.keys(res).length+' cenarios)');
  }else{
   const ref=JSON.parse(fs.readFileSync(ALVO,'utf8')).cenarios;const d=comparar(ref,res);
   if(d.length){saida=1;console.log('DIFERENTES ('+d.length+'):\n '+d.map(x=>x.id+' ['+x.campos+']').join('\n '));}
   else console.log('OK: '+Object.keys(res).length+' cenarios executados e identicos ao baseline');
  }
 }
 }
}catch(e){if(!(e instanceof Falha)){if(b)await b.close();throw e;}console.log(e.message);saida=e.codigo;}
if(b)await b.close();process.exit(saida);
