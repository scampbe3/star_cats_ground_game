// Run after qa.cjs. Compare limb rotations across 169,884 distinct sampled states.
const js = require('esbuild').buildSync({
  bundle: true,
  write: false,
  stdin: {
    resolveDir: process.cwd(),
    contents: `
import * as T from 'three'
import {makeActor,assets} from './model.js'
window.sweep=async()=>{
 await assets()
 return [makeActor(true),makeActor(false)].map(actor=>{
  let {pose,root,cat,skin}=actor
  const bones=skin.skeleton.bones.filter(b=>/arm|shin|thigh/.test(b.name)),Q=bones.map(b=>new T.Quaternion()),L=bones.map(b=>new T.Quaternion())
  let worst={}
  for(let i=0;i<=8;i++) {
   let angle=2*Math.PI*i/8,side=i===8?0:Math.sin(angle),forward=i===8?1:Math.cos(angle),move=i===8?0:1,speed=cat?4.4:2.6
   for(let mode of ['normal','aim','reload','air','hurt']) {
    if(!worst[mode])worst[mode]={angle:0}
    for(let a=-.9;a<.95;a+=.15)for(let j=0;j<=120;j++){
     const phase=j/120, opts={phase,t:phase*.53,move,speed,side,forward,pitch:a,aim:mode==='aim'?1:0}
     if(mode==='reload')opts.reload=phase
     if(mode==='air'||mode==='hurt')opts[mode]=Math.sin(phase*Math.PI)
     pose(opts);root.updateMatrixWorld(true)
     for(let k=0;k<bones.length;k++){
       Q[k].setFromRotationMatrix(bones[k].matrixWorld)
       const delta=Q[k].angleTo(L[k])*180/Math.PI
       if(j&&delta>worst[mode].angle)worst[mode]={bone:bones[k].name,angle:delta,opts}
       L[k].copy(Q[k])
     }
    }
   }
  }
  return worst
 })
}
`,
  },
}).outputFiles[0].text
require('./test.cjs')(async (page) => {
  await page.addScriptTag({ content: js })
  console.log(
    JSON.stringify(await page.evaluate(() => window.sweep()), (_, v) =>
      typeof v === 'number' ? Math.round(v * 1000) / 1000 : v,
    ),
  )
}, 'qa')
