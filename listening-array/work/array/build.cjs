// Build the coast as a separate offline target. Import the same player,
// traversal, weapons, animation, audio and control routines as Relay 07.
// The Basin scene, navigation, other rigs and wave tables never initialize.
const fs=require('node:fs'),path=require('node:path'),es=require('esbuild')
const here=__dirname,root=path.dirname(here)
const read=n=>fs.readFileSync(path.join(here,n),'utf8')
const game=read('../game.js')
function part(from,to){
 const a=game.indexOf(from),b=game.indexOf(to,a+from.length)
 if(a<0||b<a)throw Error('Relay 07 player interface changed at '+from)
 return game.slice(a,b)
}
const shared=[
 part('const obstacles=','function addGroundActor(')
   .replace('X-r);pos.z','coastEdge(pos.z,pos.y)-r);pos.z')
   .replace('const box=shapes[item.id]',`if(item.safety || (padded ? item.cameraPass : item.glass))continue
   const box=shapes[item.id]`)
   .replace('return groundRange(p,dir,len,','if(!padded)len=glassRange(ray,len)\n return groundRange(p,dir,len,')
   // On an incline the upper AABB face is only a broad-phase bound.
   // Resolve the character's side contact at the same height as its feet.
   .replace(/function collide\([\s\S]*?\n}/,body=>body.replace(/\bb\.h\b/g,'topY')
     .replace('if(height>=topY','const topY=b.incline?b.incline(pos.x,pos.z):b.h\n  if(b.skyGuard||height>=topY'))
   .replace(/\r?\n}\r?\nconst glowTex=/,'\n constrainSeats(pos,oldX,oldZ,height)\n slideOnBridge(pos,oldX,oldZ,height,r)\n}\nconst glowTex=')
   // Small splashes at the edge of the pools and in shallow puddles.
   .replace('const level=waterAt(p.x,p.z)', 'const level=waterAt(p.x,p.z)\n if(level-p.y>2)return\n if(level>0&&level-p.y<.06)amount*=.42'),
 part('function shade(actor)','function resize()'),
 part('function cancelCharge()','function screen(next)'),
 part('function interruptGuard()','function camera()'),
 part('function shoot(power','function bolt(e,')
   .replace(' const previousRoll=g.roll', ' if(g.ladder){ladderFrame(dt);return}\n const previousRoll=g.roll')
].join('\n').replace('function movePlayer(dt)','function stepPlayer(dt)')
const keydown=part('   e.preventDefault();keys[e.code]=true','   if(e.code===\'KeyP\')').replace(/.*KeyQ.*\n|.*Tab.*\n/g,'')
const mouse=part(' canvas.onauxclick','\n}\nasync function init()')
 .replace('if(!document.pointerLockElement)', 'if(g.ladder)return\n   if(!document.pointerLockElement)')
const state=part(' g={hp:100',' player.root.position.set(0,0,14)')
const entry=read('play.js').replace('/*PLAYER*/',()=>shared)
 .replace('/*STATE*/',()=>state).replace('/*ACTIONS*/',()=>keydown).replace('/*POINTER*/',()=>mouse)
const alias={
  './ground.js':'terrain.js','./world.js':'layout.js'
}
const plugin={name:'headland',setup(b){
 b.onResolve({filter:/^\.\/(world|ground)\.js$/},args=>({path:path.join(here,alias[args.path])}))
 b.onLoad({filter:/[\\/]model\.js$/},()=>({loader:'js',resolveDir:root,contents:read('../model.js')
    .replace("const files=['cat','jackal','brute']","const files=['cat']")
    .replace("import {prepareFighter} from './parked.js'","const prepareFighter=()=>{}")}))
 b.onLoad({filter:/[\\/]canal-bank\.js$/},()=>({contents:'export const canalBank=()=>false'}))
}}
async function build(debug){
 const result=await es.build({absWorkingDir:path.dirname(root),stdin:{contents:entry,resolveDir:here,sourcefile:'play.js'},plugins:[plugin],bundle:true,minify:!debug,write:false,define:{TEST:String(debug)},legalComments:'inline',metafile:true})
 const payload=fs.readFileSync(path.join(root,'cat-rig.glb')).toString('base64')
 const js=result.outputFiles[0].text.replace(/<\/script/gi,'<\\/script')
 const html=read('index.html').replace('<!--LICENSE-->',()=>('<!--\n'+read('../node_modules/three/LICENSE')+'\n-->'))
 .replace('<!--GAME-->',()=>'<script>window.payload=["'+payload+'"]</script><script>'+js+'</script>')
 const out=path.resolve(here,debug?'test.html':'../../outputs/Star Cats - The Listening Array.html')
 fs.mkdirSync(path.dirname(out),{recursive:true})
 fs.writeFileSync(out,html)
 if(debug)fs.writeFileSync(path.join(here,'modules.json'),JSON.stringify(Object.keys(result.metafile.inputs),null,1))
 console.log(out,fs.statSync(out).size)
}
;(async()=>{await build(true);if(!process.argv.includes('--test'))await build(false)})().catch(e=>{console.error(e.message.slice(0,500));process.exitCode=1})
