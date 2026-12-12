import { mkdirSync, readFileSync, writeFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { createHash } from 'node:crypto';

// Concatenate the exact JPEG bytes. No resize, recompression or quality loss.
export function buildHdPacks(root, output) {
  const dir = join(output, 'assets', 'hd-sequence');
  mkdirSync(dir, { recursive: true });
  const frames = [], packs = [], PACK = 30;
  let buffers = [], size = 0;
  const flush = () => {
    if (!buffers.length) return;
    const payload = Buffer.concat(buffers, size);
    const hash = createHash('sha256').update(payload).digest('hex');
    const file = 'pack-' + String(packs.length).padStart(3,'0') + '-' + hash.slice(0,12) + '.bin';
    writeFileSync(join(dir,file),payload);
    packs.push({ file, bytes:size, sha256:hash });
    buffers=[];size=0;
  };
  for(let chapter=1;chapter<=8;chapter++){
    const unit='videomel'+String(chapter).padStart(2,'0');
    for(let n=chapter===1?0:1;n<180;n++){
      if(buffers.length===PACK)flush();
      const source=join(root,'units',unit,'quadros',String(n).padStart(3,'0')+'.jpg');
      const bytes=readFileSync(source);
      frames.push({pack:packs.length,offset:size,length:bytes.length,chapter:chapter-1,sourceFrame:n});
      buffers.push(bytes);size+=bytes.length;
    }
  }
  flush();
  const master='dist/melificacao-desktop-1080p.mp4';
  const masterBytes=readFileSync(join(root,master));
  const masterHash=createHash('sha256').update(masterBytes).digest('hex');
  const version=createHash('sha256').update(packs.map(p=>p.sha256).join('')+masterHash).digest('hex').slice(0,16);
  const manifest={version,width:1600,height:900,frames,packs,master:{url:master+'?v='+masterHash.slice(0,16),bytes:masterBytes.length}};
  writeFileSync(join(dir,'manifest.json'),JSON.stringify(manifest));
  console.log('HD: '+frames.length+' original frames, '+packs.length+' packs, '+((packs.reduce((n,p)=>n+p.bytes,0)+masterBytes.length)/1e6).toFixed(1)+' MB incl. Full HD master.');
}
