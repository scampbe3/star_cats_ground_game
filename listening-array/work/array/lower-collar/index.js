import * as T from 'three'
import {batch,daylitRoom} from '../temple/index.js'
import {room,mid} from './room.js'
import {pointY} from './hammer.js'
import {collarCollision} from './collision.js'

// Both menu starts and fall recoveries share these safe spots.
// [x, z, yaw, pitch, floor]
export const rimEntry=[-6.99,14.72,-Math.PI/8,-.595,0]
export const ringEntry=[-4.95,5.37,-.2,-.21,mid]
const well={
  x:-9.1,y:9.8,z:-10.66,azimuth:-.57,spacing:1.79,width:.80,length:3.86,
  slopeX:-.55,slopeZ:.43,shaft:true
}

export function createLowerCollar(getY){
 const scene=new T.Scene()
 scene.name='Crosscut · Lower Collar'
 scene.background=new T.Color(0x110e16)
 scene.fog=new T.FogExp2(0x342334,.0101)
 const {arch,drift}=room(scene,well)
 batch(arch,true)
 const ambient=new T.HemisphereLight(0xe6d4ff,0xb08692,.57)
 const rim=new T.DirectionalLight(0xffd8ac,.53)
 rim.position.set(-3,4,4)
 const sun=new T.DirectionalLight(0xffce8a,10.55)
 sun.position.set(well.slopeX*45,45,well.slopeZ*45)
 sun.castShadow=true
 sun.shadow.autoUpdate=false
 sun.shadow.needsUpdate=true
 sun.shadow.mapSize.set(2048,2048)
 sun.shadow.bias=-.00003
 sun.shadow.normalBias=.018
 Object.assign(sun.shadow.camera,{near:1,far:120,top:25,bottom:-25,left:-25,right:25})
 sun.shadow.camera.updateProjectionMatrix()
 sun.shadow.radius=2.65
 const halo=new T.SpotLight(0xffd9ae,165,33,.64,.88,1.52)
 halo.position.set(9.08,5,6.64)
 halo.target.position.set(0,-5.1,0)
 scene.add(halo,halo.target,ambient,sun,sun.target,rim)
 function point(tint,power,range,x,y,z){
   const lamp=new T.PointLight(tint,power,range,1.6)
   lamp.position.set(x,y,z)
   scene.add(lamp)
 }
 point(0xffbd77,10,10,-8.5,-5,-5.6)
 point(0xffbc75,99,14,-6.11,3.24,-13.53)
 point(0xffbb76,13,6,10.46,-8.5,8.4)
 point(0xffa674,22,10.8,-1.4,-8.46,6.51)
 point(0xffa365,13,8.25,0,pointY-.32,1.39)
 point(0xffbd6b,4.7,7.45,-6.28,3.35,14.65)
 point(0xffab61,15,7,6.7,-9.1,4.85)
 point(0xffbb6d,48,11,-10.3,1.65,-6.5)
 point(0xffb789,24,8,6,3,14)
 point(0xff9047,32,9,6,-9,-3)
 point(0xff8c45,14,7,-5.56,-8.89,-3.63)
 point(0xffcb9c,14,6,4,-2.1,2.4)
 point(0xffc48e,27,8.6,4.23,-9,-5.68)
 point(0xffbf86,16,7.8,-1.35,-8.56,-12.53)
 scene.updateMatrixWorld(true)
 const render=daylitRoom(scene,sun,-5,well)
 return {scene,arch,render,drift,...collarCollision(arch,getY)}
}
