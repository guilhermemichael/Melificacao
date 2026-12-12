'use strict';
const chapters=[
['A anatomia','A arquitetura líquida do mel.','A abelha coleta néctar e o transporta na vesícula melífera.'],
['A transição','Do néctar à colmeia.','O néctar segue para a colônia, onde começa o processamento.'],
['A colmeia','A arquitetura dourada.','Quadros de madeira e alvéolos organizam a produção.'],
['A maturação','O selo da natureza.','A ventilação reduz a umidade; a cera protege o mel maduro.'],
['A gota','A essência líquida.','Uma gota concentra a história de toda a colônia.'],
['A composição','O universo microscópico.','Açúcares dissolvidos, água, pólen e enzimas em representação artística.'],
['A colher','O sabor da natureza.','A jornada converge em uma colher de mel.'],
['O ciclo','Tudo começa outra vez.','O caminho retorna à abelha, em um ciclo reversível.']
];
const $=s=>document.querySelector(s), journey=$('.journey'),stage=$('.stage'), canvas=$('#visual'), ctx=canvas.getContext('2d'), range=$('#progress');
// Full-quality hybrid engine. Every original JPEG is resident before entry.
const frames = 1433;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const video = $('#hd-master'), loader = $('#hd-loader');
const pad = n => String(n).padStart(2,'0');
const decoded = new Map(), inFlight = new Map(), failed = new Set();
let manifest, media = [], masterReady = false, entered = false;
let desired = 0, displayed = 0, active = -1, lastDraw = -1, raf = 0, lastTick = 0;
let direction = 1, decodeQueue = [], videoUrl;
const MAX_DECODED = matchMedia('(max-width: 700px)').matches ? 10 : 18;
const MAX_INFLIGHT = 3;
function locate(n) {
  if(n<180)return [0,n];
  const k=n-180;return [1+Math.floor(k/179),1+k%179];
}
function setProgress(done,total) {
  const n=Math.min(100,Math.round(done/total*100));
  $('#load-progress').value=n;
  $('#load-count').textContent=n+'% · '+(done/1e6).toFixed(1)+' / '+(total/1e6).toFixed(1)+' MB';
}
function setBlocked(blocked) {
  document.body.classList.toggle('preloading',blocked);
  loader.hidden=!blocked;
  document.querySelector('header').inert=blocked;
  document.querySelector('main').inert=blocked;
  if(blocked)loader.setAttribute('aria-busy','true');
  else loader.removeAttribute('aria-busy');
}
async function fetchAsset(url, expected, cache) {
  for(let attempt=0;attempt<3;attempt++){
    try{
      if(cache){
        const cached=await cache.match(url);
        if(cached){const blob=await cached.blob();if(blob.size===expected)return blob;await cache.delete(url);}
      }
      const response=await fetch(url,{cache:'force-cache'});
      if(!response.ok)throw Error('HTTP '+response.status+' '+url);
      const blob=await response.blob();
      if(blob.size!==expected)throw Error('Arquivo incompleto: '+url);
      if(cache)try{await cache.put(url,new Response(blob,{headers:{'Content-Type':response.headers.get('Content-Type')||'application/octet-stream'}}))}catch(e){console.warn('Cache persistente indisponível; mídia carregada nesta sessão.',e)}
      return blob;
    }catch(e){if(attempt===2)throw e;await new Promise(r=>setTimeout(r,250*(attempt+1)));}
  }
}
async function decode(n) {
  if(n<0||n>=frames||decoded.has(n)||failed.has(n)||inFlight.has(n))return;
  const f=manifest.frames[n];
  const blob=media[f.pack].slice(f.offset,f.offset+f.length,'image/jpeg');
  const job=(async()=>{
    let image;
    try{
      if('createImageBitmap' in window)image=await createImageBitmap(blob);
      else{
        const url=URL.createObjectURL(blob);
        try{image=await new Promise((resolve,reject)=>{const i=new Image();i.onload=()=>resolve(i);i.onerror=reject;i.src=url})}
        finally{URL.revokeObjectURL(url)}
      }
      decoded.set(n,image);trimDecoded();
    }catch(e){failed.add(n);console.warn('Quadro indisponível:',n,e)}
  })();
  inFlight.set(n,job);
  await job;inFlight.delete(n);
  if(entered){requestDraw();pumpDecode();}
}
function trimDecoded(){
  while(decoded.size>MAX_DECODED){
    let far=-1,max=-1;
    for(const n of decoded.keys()){
      const d=Math.min(Math.abs(n-displayed),Math.abs(n-desired)+4);
      if(d>max){max=d;far=n;}
    }
    if(far<0)break;
    const im=decoded.get(far);if(typeof im.close==='function')im.close();decoded.delete(far);
  }
}
function queueDecode(){
  const a=Math.round(displayed),b=Math.round(desired),d=direction;
  decodeQueue=[a,b,a+d,a+2*d,a+3*d,a+4*d,a-d,a-2*d,b+d,b+2*d,b-d,b+3*d]
    .filter((n,i,arr)=>n>=0&&n<frames&&arr.indexOf(n)===i);
  pumpDecode();
}
function pumpDecode(){
  while(entered && inFlight.size<MAX_INFLIGHT && decodeQueue.length){
    const n=decodeQueue.shift();
    if(decoded.has(n)||inFlight.has(n)||failed.has(n))continue;
    void decode(n);
  }
}
function paint(n){
  const im=decoded.get(n);if(!im||!ctx)return false;
  if(lastDraw!==n){
    const w=canvas.width,h=canvas.height,iw=im.width||im.naturalWidth,ih=im.height||im.naturalHeight;
    const scale=Math.min(w/iw,h/ih);
    ctx.fillStyle='#000';ctx.fillRect(0,0,w,h);ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
    ctx.drawImage(im,(w-iw*scale)/2,(h-ih*scale)/2,iw*scale,ih*scale);
    lastDraw=n;
  }
  stage.classList.add('ready');stage.classList.remove('video-fallback');
  return true;
}
function fallbackVideo(n){
  if(!masterReady||!video.duration)return;
  const t=Math.min(video.duration-0.02,n/(frames-1)*video.duration);
  // Seek only one frame at a time; video is a locally preloaded Full HD Blob.
  if(video.seeking)return;
  if(Math.abs(video.currentTime-t)<0.14 && video.readyState>=2){
    stage.classList.add('video-fallback');return;
  }
  if(!video.seeking)try{video.currentTime=t}catch(e){}
}
video.addEventListener('seeked',()=>{
  if(!entered)return;
  const n=Math.round(displayed);
  if(!decoded.has(n)&&video.readyState>=2 && Math.abs(video.currentTime-(n/(frames-1)*video.duration))<0.18){
    stage.classList.add('video-fallback');
  }
  requestDraw();
});
function draw(now){
  raf=0;if(!entered||reduced)return;
  const dt=Math.min(50,Math.max(1,now-(lastTick||now-16)));lastTick=now;
  const delta=desired-displayed;
  if(Math.abs(delta)<0.45)displayed=desired;else displayed+=delta*(1-Math.exp(-dt/75));
  const n=Math.round(displayed),[c]=locate(n);
  if(!paint(n)){
    let near=-1,best=3;
    for(const k of decoded.keys()){const d=Math.abs(k-n);if(d<best){best=d;near=k;}}
    if(near>=0)paint(near);else fallbackVideo(n);
  }
  updateCopy(c);queueDecode();
  if(Math.abs(desired-displayed)>=0.45)requestDraw();
}
function requestDraw(){if(entered&&!reduced&&!raf)raf=requestAnimationFrame(draw)}
function resize(){
  if(reduced)return;
  const d=Math.min(devicePixelRatio||1,2);
  canvas.width=Math.round(stage.clientWidth*d);canvas.height=Math.round(stage.clientHeight*d);
  lastDraw=-1;requestDraw();
}
function updateCopy(c){
  if(c===active)return;active=c;
  $('#eyebrow').textContent=pad(c+1)+' / '+chapters[c][0].toUpperCase();
  $('#headline').textContent=chapters[c][1];$('#description').textContent=chapters[c][2];
  document.querySelectorAll('.chapters button').forEach((b,i)=>{
    b.classList.toggle('active',i===c);b.setAttribute('aria-current',i===c?'step':'false');
  });
  if(reduced)$('#poster').src='assets/keyframes/desktop-16x9/FotoMel'+pad(c+1)+'.png';
}
function update(){
  if(!entered)return;
  const p=Math.max(0,Math.min(1,-journey.getBoundingClientRect().top/Math.max(1,journey.offsetHeight-stage.offsetHeight)));
  const next=Math.round(p*(frames-1));if(next!==desired)direction=next>desired?1:-1;
  desired=next;range.value=Math.round(p*1000);$('#percent').textContent=Math.round(p*100)+'%';
  if(reduced){updateCopy(locate(desired)[0]);return;}
  requestDraw();
}
function seek(p){if(entered)window.scrollTo({top:journey.offsetTop+p*(journey.offsetHeight-stage.offsetHeight),behavior:'instant'})}
async function prepare(){
  setBlocked(true);$('#load-retry').hidden=true;$('#load-progress').value=0;
  $('#load-message').textContent='Carregando todos os quadros originais e o master Full HD antes de abrir a experiência.';
  try{
    const rsp=await fetch('assets/hd-sequence/manifest.json',{cache:'no-cache'});
    if(!rsp.ok)throw Error('Manifesto indisponível');
    manifest=await rsp.json();
    if(manifest.frames.length!==frames||manifest.width!==1600||manifest.height!==900)throw Error('Sequência incompleta');
    media=new Array(manifest.packs.length);
    let cache=null;try{if('caches' in window)cache=await caches.open('melificacao-hd-'+manifest.version)}catch(e){}
    const total=manifest.packs.reduce((n,p)=>n+p.bytes,0)+manifest.master.bytes;
    let done=0, cursor=0, masterBlob;
    const jobs=manifest.packs.map((p,i)=>({url:'assets/hd-sequence/'+p.file,bytes:p.bytes,index:i}));
    jobs.push({url:manifest.master.url,bytes:manifest.master.bytes,index:-1});
    const worker=async()=>{while(cursor<jobs.length){const j=jobs[cursor++];const blob=await fetchAsset(j.url,j.bytes,cache);if(j.index<0)masterBlob=blob;else media[j.index]=blob;done+=blob.size;setProgress(done,total);}};
    const results=await Promise.allSettled(Array.from({length:4},worker));
    if(results.some(x=>x.status==='rejected')||media.filter(Boolean).length!==manifest.packs.length||!masterBlob)throw Error('Mídia incompleta');
    $('#load-message').textContent='Preparando os primeiros quadros e o motor de rolagem.';
    await Promise.all([decode(0),decode(1),decode(2),decode(3)]);
    if(!decoded.has(0))throw Error('Não foi possível decodificar o primeiro quadro');
    if(videoUrl)URL.revokeObjectURL(videoUrl);
    videoUrl=URL.createObjectURL(masterBlob);video.preload='auto';
    const ready=new Promise(resolve=>{
      const timeout=setTimeout(()=>resolve(false),12000);
      video.addEventListener('loadeddata',()=>{clearTimeout(timeout);resolve(true)},{once:true});
      video.addEventListener('error',()=>{clearTimeout(timeout);resolve(false)},{once:true});
    });video.src=videoUrl;masterReady=await ready;
    entered=true;resize();paint(0);updateCopy(0);setProgress(total,total);
    setBlocked(false);update();queueDecode();
  }catch(e){
    console.error(e);$('#load-message').textContent='Não conseguimos carregar todo o acervo. Tente novamente para entrar com a qualidade completa.';
    $('#load-retry').hidden=false;loader.removeAttribute('aria-busy');
  }
}
chapters.forEach((c,i)=>{const b=document.createElement('button');b.textContent=pad(i+1);b.title=c[0];b.setAttribute('aria-label',c[0]);b.onclick=()=>seek((i===0?0:180+(i-1)*179)/(frames-1));$('#chapters').append(b);const card=document.createElement('article');card.className='card';card.innerHTML='<img loading="lazy" src="assets/keyframes/desktop-16x9/FotoMel'+pad(i+1)+'.png" alt=""><strong>'+pad(i+1)+' — '+c[0]+'</strong><a href="units/videomel'+pad(i+1)+'/index.html">Experiência original ↗</a><a href="assets/clips-flow/desktop-16x9/VideoMel'+pad(i+1)+'.mp4">Vídeo original ↗</a><a href="assets/archives/videomel'+pad(i+1)+'.zip">ZIP original ↓</a>';$('#unit-grid').append(card)});
range.addEventListener('input',()=>seek(Number(range.value)/1000));addEventListener('scroll',update,{passive:true});addEventListener('resize',()=>{resize();update()});$('#load-retry').addEventListener('click',()=>{failed.clear();void prepare()});if(reduced){entered=true;setBlocked(false);update()}else{void prepare()}
