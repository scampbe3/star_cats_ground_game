import * as T from 'three'

// A single cutout is the leaded window and the gobo on the room surfaces.
// The missing panes let the actual sky through. No extra light or shadow pass.
function amber(){
 const c=document.createElement('canvas')
 const w=c.width=1536,h=c.height=256,ctx=c.getContext('2d')
 let seed=47479
 const rnd=()=>((seed=seed*16807%2147483647)/2147483647)
 const path=(pts,paint,width=0)=>{
   ctx.beginPath()
   for(const [x,y] of pts)ctx.lineTo(x,y)
   if(width){ctx.strokeStyle=paint;ctx.lineWidth=width;ctx.stroke()}
   else{ctx.fillStyle=paint;ctx.closePath();ctx.fill()}
 }
 const pane=w/20
 for(let i=0;i<20;i++){
   const x=pane*i
   const grad=ctx.createLinearGradient(0,0,0,h)
   grad.addColorStop(0,'#a4521a')
   grad.addColorStop(.48,['#e6851a','#f8ac25','#eda437','#ffbc38'][i%4])
   grad.addColorStop(1,'#ffdb6d')
   ctx.fillStyle=grad;ctx.fillRect(x,0,pane+1,h)
   for(let k=0;k<9;k++){
     const y=rnd()*h
     path([[x,y],[x+pane*rnd(),y-80*rnd()],[x+pane,y+42*rnd()]],k%2?'#fff6ae34':'#64260a25')
   }
   const split=[[x+pane*rnd(),0]]
   for(let j=1;j<8;j++)split.push([x+pane*(.31+.62*rnd()),j*h/7])
   path(split,'#ffec88',3);path(split,'#53230e',1.65)
   for(const j of [2,4,6])path([split[j],[x+pane*.15,split[j][1]+9*rnd()],[x,split[j][1]+41*rnd()-20]],'#76381f',1.54)
   ctx.fillStyle='#392719'
   ctx.fillRect(x,0,5,h);ctx.fillRect(x,117,pane,3)
 }
 for(let i=0;i<5500;i++){
   ctx.fillStyle=i%3?'#7a420e66':'#ffffbd77'
   ctx.fillRect(rnd()*w,rnd()*h,2.7*rnd(),2.5*rnd())
 }
 const broken=[[696,259],[725,222],[751,226],[783,165],[824,151],[833,101],[887,65],[885,43],[936,56],[976,26],[1002,-2],[1074,-3],[1079,57],[1110,95],[1101,129],[1160,93],[1163,172],[1193,211],[1261,259]]
 for(const hole of [broken,[[354,258],[398,115],[417,134],[444,76],[434,220],[462,258]],[[1370,-1],[1386,36],[1403,42],[1411,100],[1443,3]]]){
   path(hole,'#fff7c2',10);path(hole,'#39291d',5)
   ctx.globalCompositeOperation='destination-out'
   path(hole,'#fff')
   ctx.globalCompositeOperation='source-over'
 }
 const texture=new T.CanvasTexture(c)
 texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4
 return texture
}

export function clerestory(scene){
 const map=amber()
 const glass=new T.Mesh(new T.PlaneGeometry(17.61,2.78),new T.MeshBasicMaterial({map,alphaTest:.42,side:T.DoubleSide}))
 glass.rotation.y=-Math.PI/2;glass.position.set(10.16,8.86,-57)
 glass.name='Witness Chamber · fractured amber glass'
 scene.add(glass)
 const pos=[],colors=[]
 function pt(x,z,y,k){
   const d=10.1-x
   pos.push(x,y-d*.648,z-d*.32)
   colors.push(.105*k,.046*k,.008*k)
 }
 // Feathered shafts falling through the broken center panes.
 for(let j=0;j<31;j++){
   const z=-60.3+j*.31,y=8.64+.85*Math.sin(1.31*j)
   const f=(.7+.3*Math.cos(j*2.91))*(j%3===0?1:.36)
   for(const sign of [-1,1]){
     for(const [x,w] of [[10,0],[-4,0],[10,1],[10,1],[-4,0],[-4,1]]){
       pt(x,z+.55*w*sign,y+w*.25*sign,w||x<0?0:f*(j%5===0?1:.53))
     }
   }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 const shafts=new T.Mesh(geo,new T.MeshBasicMaterial({transparent:true,blending:T.AdditiveBlending,side:T.DoubleSide,vertexColors:true,depthWrite:false,fog:false}))
 shafts.material.forceSinglePass=true;shafts.name='Witness Chamber · evening light'
 scene.add(shafts)
 const patched=new Map()
 function light(mesh,direct){
   const material=mesh.material
   if(!material.isMeshLambertMaterial)return
   if(!patched.has(material)){
     const m=material.clone()
     m.onBeforeCompile=shader=>{
       shader.uniforms.panes={value:map}
       shader.uniforms.directSun=direct
       shader.vertexShader='varying vec3 room;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nroom=position;')
       shader.fragmentShader='uniform float directSun; varying vec3 room; uniform sampler2D panes;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
         float d=10.16-room.x;
         vec2 uv=vec2((room.z+.32*d+65.8)/17.6,(room.y+.648*d-7.48)/2.76);
         vec4 pane=texture2D(panes,uv);
         vec2 edge=smoothstep(vec2(0.),vec2(.01,.023),min(uv,1.-uv));
         vec3 sun=mix(vec3(1.0,.65,.21),pane.rgb,pane.a);
         float aperture=smoothstep(0.,.28,d)*edge.x*edge.y;
         float facing=max(.0,dot(normal,normalize(mat3(viewMatrix)*vec3(1.,.648,.32))));
         float warm=exp(-.045*pow(abs(room.z+57.),2.))*.52*smoothstep(-7.,9.,room.x);
         outgoingLight+=directSun*diffuseColor.rgb*(vec3(1.,.49,.12)*warm+aperture*sun*(.56+3.92*facing));
         #include <opaque_fragment>
       `)
     }
     patched.set(material,m)
   }
   mesh.material=patched.get(material)
 }
 return {light,update(t,visible){shafts.visible=visible}}
}
