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
const cache=new Map(),pending=new Set(),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const frames=1433; // 180 + 7*179; omit repeated boundary frames.
let target=0,shown=-1,active=-1,scheduled=false;
const pad=n=>String(n).padStart(2,'0');
function locate(n){if(n<180)return [0,n];const k=n-180;return [1+Math.floor(k/179),1+k%179]}
function url(n){const [c,f]=locate(n);return 'units/videomel'+pad(c+1)+'/quadros/'+String(f).padStart(3,'0')+'.jpg'}
function load(n){if(n<0||n>=frames||cache.has(n)||pending.has(n)||pending.size>=8)return;pending.add(n);const img=new Image();img.onload=()=>{pending.delete(n);cache.set(n,img);while(cache.size>28){const far=[...cache.keys()].sort((a,b)=>Math.abs(b-target)-Math.abs(a-target))[0];cache.delete(far)}schedule()};img.onerror=()=>{pending.delete(n)};img.src=url(n)}
function draw(){scheduled=false;const candidates=[...cache.keys()].sort((a,b)=>Math.abs(a-target)-Math.abs(b-target));if(candidates.length&&ctx){const n=candidates[0],img=cache.get(n);if(n!==shown){const w=canvas.width,h=canvas.height,scale=Math.min(w/img.naturalWidth,h/img.naturalHeight);ctx.fillStyle='#000';ctx.fillRect(0,0,w,h);ctx.drawImage(img,(w-img.naturalWidth*scale)/2,(h-img.naturalHeight*scale)/2,img.naturalWidth*scale,img.naturalHeight*scale);shown=n;stage.classList.add('ready')}}for(const d of [0,1,-1,2,-2,4,-4,8,-8])load(target+d)}
function schedule(){if(!scheduled){scheduled=true;requestAnimationFrame(draw)}}
function resize(){const d=Math.min(devicePixelRatio||1,1.5);canvas.width=Math.round(stage.clientWidth*d);canvas.height=Math.round(stage.clientHeight*d);shown=-1;schedule()}
function update(){const p=Math.max(0,Math.min(1,-journey.getBoundingClientRect().top/Math.max(1,journey.offsetHeight-stage.offsetHeight)));target=Math.round(p*(frames-1));const [c]=locate(target);range.value=Math.round(p*1000);$('#percent').textContent=Math.round(p*100)+'%';if(c!==active){active=c;$('#eyebrow').textContent=pad(c+1)+' / '+chapters[c][0].toUpperCase();$('#headline').textContent=chapters[c][1];$('#description').textContent=chapters[c][2];document.querySelectorAll('.chapters button').forEach((b,i)=>{b.classList.toggle('active',i===c);b.setAttribute('aria-current',i===c?'step':'false')});if(reduced)$('#poster').src='assets/keyframes/desktop-16x9/FotoMel'+pad(c+1)+'.png'}if(!reduced)schedule()}
function seek(p){window.scrollTo({top:journey.offsetTop+p*(journey.offsetHeight-stage.offsetHeight),behavior:'instant'})}
chapters.forEach((c,i)=>{const b=document.createElement('button');b.textContent=pad(i+1);b.title=c[0];b.setAttribute('aria-label',c[0]);b.onclick=()=>seek((i===0?0:180+(i-1)*179)/(frames-1));$('#chapters').append(b);const card=document.createElement('article');card.className='card';card.innerHTML='<img loading="lazy" src="assets/keyframes/desktop-16x9/FotoMel'+pad(i+1)+'.png" alt=""><strong>'+pad(i+1)+' — '+c[0]+'</strong><a href="units/videomel'+pad(i+1)+'/index.html">Experiência original ↗</a><a href="assets/clips-flow/desktop-16x9/VideoMel'+pad(i+1)+'.mp4">Vídeo original ↗</a><a href="assets/archives/videomel'+pad(i+1)+'.zip">ZIP original ↓</a>';$('#unit-grid').append(card)});
range.addEventListener('input',()=>seek(Number(range.value)/1000));addEventListener('scroll',update,{passive:true});addEventListener('resize',()=>{if(!reduced)resize();update()});if(!reduced)resize();update();
