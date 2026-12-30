import * as T from 'three'
import {toolkit,glowMap} from '../crosscut/kit.js'
import {makeIvy} from '../temple/ivy.js'
import {beams} from '../temple/sun.js'
import {palette} from '../temple/room.js'
import {batch} from '../temple/index.js'
import {canopy} from './canopy.js'
import {balconies} from './balconies.js'
import {commandPost} from './command.js'
import {projection} from './map.js'
import {architecture,shutters} from './architecture.js'
import {watchWall} from './watch.js'
import {trails} from './trails.js'
import {warCollision} from './collision.js'

// The upper landing overlooks the map and both galleries.
export const warEntry=[-6.99,19.56,-.17,-.057]

export function createWarTable(overworld){
 const scene=new T.Scene()
 scene.name='Crosscut · War Table'
 scene.background=new T.Color(0x231b23)
 scene.fog=new T.FogExp2(0x301d2e,.0095)
 const mat=palette(),arch=new T.Group()
 mat.copper.emissive.setHex(0x251612)
 mat.bronze.emissive.setHex(0x643220)
 mat.floor.shininess=12
 scene.add(arch)
 const ivy=makeIvy(scene)
 const kit=toolkit(arch,mat),shade=glowMap()
 function slab(pts,y0,y1,m='floor',r=.035){
   const o=kit.poly(pts.map(([x,z])=>[x,-z]),y0,y1,m,r)
   o.rotation.x=-Math.PI/2;return o
 }
 function line(points,y,w,m='bronze'){
  for(let i=1;i<points.length;i++){
   const [x,z]=points[i-1],[a,b]=points[i]
   const q=kit.mesh(new T.BoxGeometry(w,.012,Math.hypot(a-x,b-z)+.002),m)
   q.position.set((x+a)/2,y,(z+b)/2);q.rotation.y=Math.atan2(a-x,b-z)
  }
 }
 function shadow(x,y,z,w,h,rot=0,alpha=.86){
  const m=new T.MeshBasicMaterial({map:shade,color:0x0c0715,opacity:alpha,depthWrite:false,transparent:true})
  const o=kit.mesh(new T.PlaneGeometry(w,h),m)
  o.position.set(x,y+.012,z);o.rotation.x=-Math.PI/2;o.rotateZ(rot);o.renderOrder=3;o.castShadow=false
 }
 const tableZ=2.45
 const ctx={T,arch,scene,mat,kit,ivy,slab,line,shadow,tableZ}
 architecture(ctx)
 commandPost(ctx)
 const watch=watchWall(ctx)
 balconies(ctx);canopy(ctx);trails(ctx)
 ivy.finish()
 const table=new T.Group()
 table.name='Crosscut · holographic map'
 arch.add(table)
 const {normalPass,drift}=projection({...ctx,scene:table,overworld})
 batch(arch)
 const ambient=new T.HemisphereLight(0xe3d6ff,0xc79f9b,1.04)
 const rim=new T.DirectionalLight(0xffd3b9,.84)
 rim.position.set(-5.5,6,2.75)
 // Keep the diffuse light and suspended dust at the shutters, without
 // projecting hard-edged stripes across the floor and table.
 scene.add(ambient,rim)
 const point=(c,s,r,x,y,z)=>{
   const l=new T.PointLight(c,s,r,1.68)
   l.position.set(x,y,z);scene.add(l)
 }
 point(0xff8d36,4,7,0,2.1,-21.3)
 point(0xffab63,31,14,-14.5,5.65,-8)
 point(0xffba80,23,15,-10.6,5.55,4.1)
 point(0xffaa54,9,7.4,2.45,2.33,tableZ-.69)
 point(0xff9746,6,6,-2.9,2,tableZ+.64)
 point(0xffc991,15,8.3,-5,10.2,tableZ+4)
 point(0xff8e33,11,7.3,-1.9,2.75,tableZ+4.7)
 point(0xffb978,39,11,-6.9,5.8,15.68)
 point(0xffb475,51,12,-13.63,3.92,-1.77)
 point(0xffbb85,42,13,13.81,3.79,-2.3)
 point(0xffb575,24,11,-11.32,5.03,-18.32)
 point(0xffac61,21,10,11.32,4.83,-17.91)
 scene.updateMatrixWorld(true)

 let drawScene
 function render(renderer,cam,draw){
   drawScene??=beams(renderer,scene,0,shutters)
   const {shadowMap,info}=renderer
   const {enabled,needsUpdate}=shadowMap
   const {autoReset}=info
   shadowMap.enabled=false
   if(autoReset){info.reset();info.autoReset=false}
   try{
     normalPass(renderer,cam)
     drawScene(cam,draw)
   }finally{
     shadowMap.enabled=enabled
     shadowMap.needsUpdate=needsUpdate
     info.autoReset=autoReset
   }
 }
 return {scene,render,drift,...warCollision(tableZ,watch)}
}
