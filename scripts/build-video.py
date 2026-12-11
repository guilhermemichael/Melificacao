"""Build silent 15s desktop master and padded mobile fallback; never modifies source clips."""
import subprocess as sp
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
clips=sorted((ROOT/'assets/clips-flow/desktop-16x9').glob('VideoMel*.mp4'))
assert len(clips)==8
out=ROOT/'dist'; out.mkdir(exist_ok=True)
cmd=['ffmpeg','-y','-v','warning','-filter_complex_threads','2']
for p in clips: cmd+=['-threads','2','-i',str(p)]
filters=[]
for i in range(8):
    start=0 if i==0 else 1
    # Ease-out: output time grows slightly faster near the end, reducing apparent velocity.
    u=f'N/{239-start}'
    expr=f'1.875*({u})'
    if i in (0,2,5): expr=f'1.875*(0.85*({u})+0.15*({u})*({u}))'
    filters.append(f'[{i}:v]trim=start_frame={start},setpts=({expr})/TB,fps=60,setsar=1[v{i}]')
filters.append(''.join(f'[v{i}]' for i in range(8))+'concat=n=8:v=1:a=0[out]')
enc=['-an','-c:v','libx264','-threads','4','-preset','fast','-profile:v','high','-pix_fmt','yuv420p','-crf','20','-g','15','-keyint_min','15','-sc_threshold','0','-movflags','+faststart']
desktop=out/'melificacao-desktop-1080p.mp4'
sp.run(cmd+['-filter_complex',';'.join(filters),'-map','[out]','-t','15']+enc+[str(desktop)],check=True)
sp.run(['ffmpeg','-y','-v','warning','-threads','2','-i',str(desktop),'-vf','scale=1080:-2,pad=1080:1920:(ow-iw)/2:(oh-ih)/2:black']+enc+[str(out/'melificacao-mobile-1080p.mp4')],check=True)
