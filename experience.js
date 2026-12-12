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
// The continuous timeline is rendered from 8 small, preloaded WebP sprite sheets.
// Full-resolution originals are requested only after the user stops scrolling.
const frames = 1433;
const SAMPLE_COUNT = 45, TILE_W = 320, TILE_H = 180, COLS = 5;
const previews = new Map(), loadingPreview = new Set();
const full = new Map(), loadingFull = new Set();
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const pad = n => String(n).padStart(2, '0');
let desired = 0, displayed = 0, active = -1, lastDraw = '', raf = 0;
let lastTick = 0, lastInput = performance.now(), initialized = false;
let settleTimer = 0, previewQueue = [], failedPreviews = new Set();
function locate(n) {
  if (n < 180) return [0, n];
  const k = n - 180;
  return [1 + Math.floor(k / 179), 1 + k % 179];
}
function frameUrl(n) {
  const [c, f] = locate(n);
  return 'units/videomel' + pad(c + 1) + '/quadros/' + String(f).padStart(3, '0') + '.jpg';
}
function queuePreviews() {
  const [c] = locate(Math.round(desired));
  previewQueue = [c, c+1, c-1, ...chapters.map((_,i)=>i)]
    .filter((n,i,a)=>n>=0 && n<8 && a.indexOf(n)===i);
  pumpPreviews();
}
function pumpPreviews() {
  while (loadingPreview.size < 2 && previewQueue.length) {
    const c = previewQueue.shift();
    if (previews.has(c) || loadingPreview.has(c) || failedPreviews.has(c)) continue;
    loadingPreview.add(c);
    const img = new Image();
    img.onload = () => { loadingPreview.delete(c); previews.set(c,img); requestDraw(); pumpPreviews(); };
    img.onerror = () => { loadingPreview.delete(c); failedPreviews.add(c); pumpPreviews(); };
    img.src = 'assets/scroll-preview/chapter-' + pad(c+1) + '.webp';
  }
}
function loadFull(n) {
  if (full.has(n) || loadingFull.has(n) || loadingFull.size >= 2) return;
  loadingFull.add(n);
  const img = new Image();
  img.onload = () => {
    loadingFull.delete(n); full.set(n,img);
    while (full.size > 3) full.delete(full.keys().next().value);
    requestDraw();
  };
  img.onerror = () => loadingFull.delete(n);
  img.src = frameUrl(n);
}
function paint(img,sx,sy,sw,sh,key) {
  if (lastDraw === key || !ctx) return;
  const w=canvas.width,h=canvas.height,scale=Math.min(w/sw,h/sh);
  ctx.fillStyle='#000'; ctx.fillRect(0,0,w,h);
  ctx.imageSmoothingEnabled=true; ctx.imageSmoothingQuality='high';
  ctx.drawImage(img,sx,sy,sw,sh,(w-sw*scale)/2,(h-sh*scale)/2,sw*scale,sh*scale);
  lastDraw=key; stage.classList.add('ready');
}
function draw(now) {
  raf=0;
  const dt = Math.min(50, Math.max(1, now - (lastTick || now-16)));
  lastTick=now;
  // Smooth large wheel/touch deltas instead of jumping straight across frames.
  const delta=desired-displayed;
  if(Math.abs(delta)<0.45) displayed=desired;
  else displayed += delta*(1-Math.exp(-dt/85));
  const n=Math.round(displayed), [c,f]=locate(n);
  const resting=Math.abs(desired-displayed)<0.5 && now-lastInput>160;
  if(resting && full.has(n)) {
    const img=full.get(n);paint(img,0,0,img.naturalWidth,img.naturalHeight,'full:'+n);
  } else if(previews.has(c)) {
    const sample=Math.round(f*(SAMPLE_COUNT-1)/179);
    paint(previews.get(c),(sample%COLS)*TILE_W,Math.floor(sample/COLS)*TILE_H,TILE_W,TILE_H,'preview:'+c+':'+sample);
  } else {
    // Never display an unrelated old scene when a preview has not arrived.
    stage.classList.remove('ready');
    const src='assets/keyframes/desktop-16x9/FotoMel'+pad(c+1)+'.png';
    if($('#poster').getAttribute('src')!==src) $('#poster').src=src;
    lastDraw='';
  }
  updateCopy(c);
  if(resting) loadFull(n);
  if(Math.abs(desired-displayed)>=0.45) requestDraw();
}
function requestDraw(){if(!raf && !reduced)raf=requestAnimationFrame(draw)}
function resize(){
  if(reduced)return;
  const d=Math.min(devicePixelRatio||1,1.5);
  canvas.width=Math.round(stage.clientWidth*d);canvas.height=Math.round(stage.clientHeight*d);
  lastDraw='';requestDraw();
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
  const p=Math.max(0,Math.min(1,-journey.getBoundingClientRect().top/Math.max(1,journey.offsetHeight-stage.offsetHeight)));
  desired=Math.round(p*(frames-1));
  range.value=Math.round(p*1000);$('#percent').textContent=Math.round(p*100)+'%';
  if(!initialized){displayed=desired;initialized=true;}
  if(reduced){updateCopy(locate(desired)[0]);return;}
  lastInput=performance.now();queuePreviews();requestDraw();
  clearTimeout(settleTimer);
  settleTimer=setTimeout(()=>{loadFull(desired);requestDraw();},180);
}
function seek(p){window.scrollTo({top:journey.offsetTop+p*(journey.offsetHeight-stage.offsetHeight),behavior:'instant'})}
chapters.forEach((c,i)=>{const b=document.createElement('button');b.textContent=pad(i+1);b.title=c[0];b.setAttribute('aria-label',c[0]);b.onclick=()=>seek((i===0?0:180+(i-1)*179)/(frames-1));$('#chapters').append(b);const card=document.createElement('article');card.className='card';card.innerHTML='<img loading="lazy" src="assets/keyframes/desktop-16x9/FotoMel'+pad(i+1)+'.png" alt=""><strong>'+pad(i+1)+' — '+c[0]+'</strong><a href="units/videomel'+pad(i+1)+'/index.html">Experiência original ↗</a><a href="assets/clips-flow/desktop-16x9/VideoMel'+pad(i+1)+'.mp4">Vídeo original ↗</a><a href="assets/archives/videomel'+pad(i+1)+'.zip">ZIP original ↓</a>';$('#unit-grid').append(card)});
range.addEventListener('input',()=>seek(Number(range.value)/1000));addEventListener('scroll',update,{passive:true});addEventListener('resize',()=>{if(!reduced)resize();update()});if(!reduced)resize();update();
