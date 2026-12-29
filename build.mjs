import {build} from 'esbuild';
import {readFileSync,writeFileSync,readdirSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {spatialBytes,installBrain} from './spatial-data.js';
process.chdir(fileURLToPath(new URL('.',import.meta.url)));
const options={absWorkingDir:process.cwd(),bundle:true,minify:true,charset:'utf8'};
const brain=readFileSync('brain.bin'),packed=spatialBytes(brain,false);
if(!brain.equals(spatialBytes(packed,true)))throw new Error('Spatial data round trip failed');
// Classic script also loads from a directly opened file:// deployment.
writeFileSync('assets/spatial.js','('+installBrain+')("'+Buffer.from(packed).toString('base64')+'",'+spatialBytes+');');
await build({...options,entryPoints:['./main.js'],outfile:'app.js'});
const read=f=>readFileSync(f,'utf8').replace(/^\uFEFF/,'');
const b64=f=>readFileSync(f).toString('base64');
const data=(name,type)=>'data:'+type+';base64,'+b64('assets/'+name);
const inject=(html,key,value)=>{
 if(!html.includes(key))throw new Error('Missing template element '+key);
 return html.replaceAll(key,()=>value);
};
const script=s=>'<script>'+s.replace(/<\/script/gi,'<\\/script')+'</script>';
const style=s=>'<style>'+s+'</style>';
// File size is less important in the offline edition. Retain the source WebPs.
const poses=["chiru","panda","pangolin","macaque"].flatMap(id=>[id,id+'-night']);
const files=Object.fromEntries(poses.map(id=>[id,'data:image/webp;base64,'+b64('originals/field-'+id+'.webp')]));
const gallery=inject(read('gallery.js'),"const art = s => 'assets/field-'+s.key+'.webp';",'const artFiles='+JSON.stringify(files)+'; const art=s=>artFiles[s.key];');
let marine=read('marine.html');
for(const [key,value] of [
 ['assets/atlas.svg?v=bgi',data('atlas.svg','image/svg+xml')],
 ['<link rel="stylesheet" href="style.css">',style(inject(read('style.css'),'assets/martian-mono.woff2',data('martian-mono.woff2','font/woff2')))],

 ['<script src="gallery.js"></script>',script(gallery)]
])marine=inject(marine,key,value);
let html=read('index.html'),css=read('atlas.css');
for(const f of ['anybody.woff2','martian-mono.woff2'])css=inject(css,'assets/'+f,data(f,'font/woff2'));
html=inject(html,'assets/atlas.svg?v=bgi',data('atlas.svg','image/svg+xml'));
html=inject(html,'assets/bgi-research.png',data('bgi-research.png','image/png'));
html=inject(html,'assets/nav-cell.webp',data('nav-cell.webp','image/webp'));
html=inject(html,'assets/life-pulse.mp3',data('life-pulse.mp3','audio/mpeg'));
html=inject(html,'<link rel="stylesheet" href="atlas.css">',style(css));
const licenses=['assets/OFL.txt',...readdirSync('licenses').map(f=>'licenses/'+f)].map(read).join('\n');
html=inject(html,'</head>','<!--\n'+licenses.replaceAll('-->','-- >')+'\n--></head>');
html=inject(html,'<script defer fetchpriority="high" src="app.js"></script>','');
html=inject(html,'</body>','<script type="text/plain" id="marine-source">'+Buffer.from(marine).toString('base64')+'</script>'+script(read('assets/spatial.js'))+script(read('app.js'))+'</body>');
if(marine.includes('assets/')||html.includes('url(assets/'))throw new Error('Found external assets');
writeFileSync(process.argv[2]||'Life-Atlas.html',html);

