from pathlib import Path
import gzip,itertools
d=Path('/var/tmp/mbd-css-palette.zG2qVH')
pal=['#c084fc','#f472b6','#fb7185','#e879f9','#a78bfa','#818cf8','#60a5fa','#38bdf8','#22d3ee','#2dd4bf','#34d399','#4ade80','#a3e635','#facc15','#fb923c','#f87171']
roles=['bg','1','2','3','4','5','blog']
js="""(function(){
  var palette=['#c084fc','#f472b6','#fb7185','#e879f9','#a78bfa','#818cf8','#60a5fa','#38bdf8','#22d3ee','#2dd4bf','#34d399','#4ade80','#a3e635','#facc15','#fb923c','#f87171'];
  var used={};
  function draw(){
    for(var i=0;i<palette.length;i++){
      var c=palette[Math.floor(Math.random()*palette.length)];
      if(!used[c]){used[c]=1;return c;}
    }
    return palette[Math.floor(Math.random()*palette.length)];
  }
  var root=document.documentElement;
  root.style.setProperty('--mbd-bg',draw());
  for(var n=1;n<=5;n++){root.style.setProperty('--mbd-'+n,draw());}
  root.style.setProperty('--mbd-blog',draw());
})();"""
# Inverse tracking of partial Fisher-Yates (swap selected index with the current last index).
# The final draw's original value is obtained by undoing each previous swap, newest first.
css='\n'.join(f'@property --mbd-d{i} {{ syntax:"<integer>"; inherits:true; initial-value:{i}; }}' for i in range(7))+'\n'
css+='@function --mbd-swap(--i <integer>, --at <integer>, --tail <integer>) returns <integer> { result:calc(var(--i) + (var(--tail) - var(--i)) * (1 - abs(sign(var(--i) - var(--at))))); }\n'
css+='@function --mbd-pick(--i <integer>) returns <color> { result:if('+ ';'.join(f'style(--i: {i}): {c}' for i,c in enumerate(pal[:-1]))+';else: '+pal[-1]+'); }\n'
css+='@supports (order:random(0,15,1)) and (color:if(style(--i: 0): red; else: blue)) and (color:--mbd-pick(0)) {\n:root {\n'
for i,role in enumerate(roles):
 css+=f'--mbd-d{i}:random(0,{15-i},1);\n'
 expr=f'var(--mbd-d{i})'
 for j in reversed(range(i)):
  expr=f'--mbd-swap({expr},var(--mbd-d{j}),{15-j})'
 css+=f'--mbd-{role}:--mbd-pick({expr});\n'
css+='}\n}'
(d/'candidate.css').write_text(css)
(d/'baseline.js').write_text(js)
print('generator standalone bytes / gzip:',[(n,len(s.encode()),len(gzip.compress(s.encode(),mtime=0))) for n,s in [('JS',js),('CSS',css)]])
common=':root{'+''.join(f'--mbd-{r}:{pal[i]};' for i,r in enumerate(roles))+'}body{background:var(--mbd-bg);color:black;font:16px sans-serif;margin:0}article{margin:20px;border:3px solid black;padding:16px;box-shadow:7px 7px black;border-radius:8px}'+''.join(f'.c{i}{{background:var(--mbd-{r})}}' for i,r in enumerate(roles))+'p{margin:6px;border:2px solid black;background:white;padding:6px}'
# Fixed fixture: same nodes in both arms, not actual MbD production HTML.
body='<header>MbD</header>'+''.join(f'<article class="c{i}"><h2>Month {i}</h2>'+''.join(f'<p><a href="/">Artist – Album {j}</a> <span>Note</span></p>' for j in range(47))+'</article>' for i in range(1,7))+'<article class="c6"><h2>Years</h2>'+''.join('<a class="c6" href="/">2026</a> ' for i in range(10))+'</article>'
for mode,extra in [('js','<script>'+js+'</script>'),('css','<style>'+css+'</style>'),('static','')]:
 (d/(mode+'.html')).write_text('<!doctype html><meta charset=utf-8><style>'+common+'</style>'+extra+'<body>'+body+'</body>')
