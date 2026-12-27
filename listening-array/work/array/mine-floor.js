import * as T from 'three'
import {random} from './highland-stone.js'

const {sin,cos,PI}=Math
const coal=0x282a29,iron=0x4b5251,rust=0xab542c,tin=0x999788,ochre=0xe6a13b
const loose={step:true,loose:true,cameraPass:true}
// Ore shaken off the conveyor, grit in the wall bays, and the stock of
// freshly drilled stone at the cutter. The crosscut stays open.
const spills=[
 [-11.18,-1.64,1.12,1.28],[-18.93,-.55,1.41,1.77],[-10.89,4.31,.67,1.65],
 [-18.87,6.36,1.49,1.68],[-11.14,9.03,.88,1.36],[-18.95,15.42,.87,2.13],
 [-10.98,19.81,.75,1.15],[-18.92,21.97,1.66,2.34],[-18.49,24.5,1.18,1.44],
 [-11.06,26.13,.84,1.63],[-18.99,34.51,.69,1.74],[-11.41,39.43,1.08,1.31],
 [-18.82,43.38,1.23,1.95],[-11.12,48.18,.78,1.77],[-18.08,53.39,1.27,1.81],
 [-12.72,56.68,1.48,1.91],[-17.03,57.77,2.12,1.46],[-15.07,57.87,1.16,1.82]
]

// A single non-repeating layer of fines, oil and tyre prints. Put it
// below the painted lines so the route to the cutter remains legible.
function tracks(k,pt){
 const r=random(52317),canvas=document.createElement('canvas')
 canvas.width=600;canvas.height=3200
 const c=canvas.getContext('2d')
 c.setTransform(50,0,0,50,1100,150)
 function stain(x,z,w,d,color,alpha,turn=0){
   c.save()
   c.translate(x,z);c.rotate(turn);c.scale(w,d)
   const fade=c.createRadialGradient(0,0,0,0,0,1)
   fade.addColorStop(0,color);fade.addColorStop(1,color+'00')
   c.fillStyle=fade;c.globalAlpha=alpha;c.fillRect(-1,-1,2,2);c.restore()
 }
 const sand='#d4a66d',dust='#a87945',grease='#1d1917'
 for(let i=0;i<130;i++){
   const x=r(-21.9,-10.2),z=r(-3,61)
   stain(x,z,r(.47,2.65),r(.4,3.45),i%3?dust:grease,r(.13,.36),r(-.8,.8))
 }
 for(let n=0;n<75;n++){
   stain(r(-21.9,-10.2),r(-3.2,.81),r(.43,1.84),r(.35,2.86),n%3?sand:dust,r(.12,.53))
 }
 for(const [x,z,w,d] of spills){
   stain(x,z,w*1.58,d*1.41,dust,.85)
   for(let j=0;j<25;j++){
     const s=r(.16,.77)
     stain(x+w*r(-.92,.92),z+d*r(-1,1),w*s,d*s,j%4?sand:grease,r(.13,.52))
   }
 }
 for(const z of [0,5,12,19,26,35,42,49,52]){
   stain(-19.8,z,1.84,1.62,grease,.86)
   for(let j=0;j<11;j++)stain(r(-19.7,-18.27),z+r(-.67,.53),r(.09,.52),r(.12,.71),grease,r(.15,.73))
 }
 // A loaded cart drifts towards the open service bay. Its prints fade
 // where repeated trips have swept the middle of the floor clean.
 for(let z=-3;z<57.4;z+=.155){
   const x=-15.26+.41*sin(.18*z)+.23*cos(.39*z)
   const load=.52+.24*cos(.64*z)+.21*sin(.32*z)
   for(const sign of [-1,1]){
     const u=x+sign*.97
     c.fillStyle=grease;c.globalAlpha=.23*load
     c.fillRect(u-.19,z,.38,.158)
     if(r()<.14)continue
     c.globalAlpha=r(.13,.69)*load
     for(const side of [-1,1]){
       c.save();c.translate(u+.093*side,z);c.rotate(-side*.34)
       c.fillRect(-.082,0,.164,.055);c.restore()
     }
   }
 }
 for(let j=0;j<22500;j++){
   const [x,z,w,d]=spills[j%spills.length],s=r(.013,.06)
   c.fillStyle=j%3?grease:sand;c.globalAlpha=r(.17,.79)
   if(j%4)c.fillRect(x+w*r(-1.36,1.36),z+d*r(-1.15,1.15),s,s*.76)
   else c.fillRect(r(-22,-10),r(-3,61),s,s*.86)
 }
 // Break up the soft margins of the dust and let the original tile
 // grain show through, even at the mouth of the tunnel.
 const pixels=c.getImageData(0,0,canvas.width,canvas.height),data=pixels.data
 for(let i=3;i<data.length;i+=4)data[i]*=r(.43,1.36)
 c.putImageData(pixels,0,0)
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const mat=new T.MeshLambertMaterial({map,transparent:true,depthWrite:false,
   polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1})
 const layer=new T.Mesh(new T.PlaneGeometry(11.65,63.98),mat)
 layer.name='Ore Works · gallery dust'
 layer.rotation.x=-PI/2
 layer.position.set(...pt([-16,.062,29]))
 layer.receiveShadow=true
 k.scene.add(layer)
}

export function galleryDebris({k,pt,solid,bounds,frame,line,pipe}){
 const r=random(3127)
 if(k?.scene)tracks(k,pt)
 const chips=[0x6e5135,0xb08255,0x8c6446,0x574535,0xbda079,0x51463d]
 for(const [x,z,w,d] of spills){
   const count=Math.round(13*w*d)+6
   for(let i=0;i<count;i++){
     const f=(i/count)**.57,t=i*2.4+z
     const u=x+w*f*cos(t),v=z+d*f*sin(t)
     const size=(.024+.2*(1-f)**2)*r(.65,1.38),h=size*r(.53,1.04)
     if(h>.096)solid?.(...bounds(u-size*.8,u+size*.8,.055,.06+h,v-size*.68,v+size*.68),loose)
     if(!k)continue
     const color=chips[(i+count)%chips.length]
     const ring=[],cap=[]
     for(let j=0;j<5;j++){
       const a=t+j*PI*.4,rad=size*(.89+.16*sin(j*4.7+t))
       const dx=rad*cos(a),dz=rad*.83*sin(a)
       ring.push(pt([u+dx,.048,v+dz]))
       cap.push(pt([u+dx*.5+size*.22*sin(t),.06+h*(.88+.12*cos(a)),v+dz*.5+size*.24*cos(t)]))
     }
     for(let j=0;j<5;j++){
       const n=(j+1)%5
       k.face([ring[j],cap[j],cap[n],ring[n]],k.mul(color,.96+.22*sin(t+j)),'iron')
     }
     k.face(cap.reverse(),k.mul(color,1.17),'iron')
   }
 }
 // Discarded idlers, a few shims and the bent edge of a belt guard.
 for(const [x,z,angle] of [[-11.1,2.64,.31],[-18.77,23.8,-.92],[-11.23,41.52,-.24]]){
   const p=d=>[x+sin(angle)*d,.204,z+cos(angle)*d]
   pipe(p(-.78),p(.78),.061,iron,7)
   pipe(p(-.56),p(.56),.139,rust,10)
   for(const s of [-1,1]){
     pipe(p(s*.5),p(s*.59),.155,coal,10)
     pipe(p(s*.59),p(s*.67),.1,tin,8)
   }
   if(solid)for(const t of [-.43,-.215,0,.215,.43]){
     const [u,,v]=p(t)
     solid(...bounds(u-.148,u+.148,.06,.352,v-.148,v+.148),loose)
   }
 }
 if(!k)return
 for(const [x,z,angle] of [[-18.42,2.39,.68],[-11.19,14.1,-.29],[-11.55,44.32,.13],[-18.81,45.12,.72]]){
   const {part}=frame(x,z,angle)
   part(0,0,.058,.26,.05,1.46,iron)
   part(0,.51,.109,.26,.012,.15,ochre)
   for(const u of [-.084,.084])part(u,-.59,.109,.043,.026,.044,tin)
   frame(x+.24,z+.31,angle+.71).part(0,0,.13,.13,.057,.83,rust)
 }
 for(const [x,z] of [[-18.79,8.32],[-10.94,21.45],[-18.95,38.16],[-12.01,55.16]]){
   const hose=[[x,.103,z],[x+.53,.11,z+.11],[x+.74,.15,z+.48],
     [x+.53,.11,z+.79],[x-.05,.106,z+.73],[x-.34,.118,z+.35],[x-.28,.1,z-.51]]
   line(hose,.056,coal,6)
   pipe(hose[6],[x-.24,.11,z-.71],.083,ochre,7)
   pipe(hose[0],[x-.16,.1,z-.04],.072,tin,7)
 }
}
