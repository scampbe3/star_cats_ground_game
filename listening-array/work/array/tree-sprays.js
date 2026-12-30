import * as T from 'three'

// Fixed to the twig, with a narrow base and independently rolled tips.
// Walking around a tree reveals different overlapping layers of foliage.
export function sprayQuad([x,y,z],a,reach,width,rise,roll){
 const c=Math.cos(a),s=Math.sin(a)
 const point=(d,w,h)=>[x+d*c-w*s,y+h,z+d*s+w*c]
 return [point(-.06*reach,-.5*width,-.15*roll),point(-.06*reach,.5*width,.15*roll),
   point(reach,width,rise+roll),point(reach,-width,rise-roll)]
}

// Paint one cutout per species. Neutral folds let the branch colours carry
// both the sun/shade variation and the change to dry foliage up the trail.
const materials=new Map()
export function sprayMaterial(kind){
 if(materials.has(kind))return materials.get(kind)
 const pine=kind==='pineSpray',gold=kind==='goldSpray'
 let seed=pine?273:gold?707:511
 const rnd=(lo,hi)=>lo+(hi-lo)*((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const el=document.createElement('canvas')
 el.width=el.height=512
 const c=el.getContext('2d')
 function leaf(x,y,angle,size){
   c.save()
   c.translate(x,y);c.rotate(angle);c.scale(size,size)
   const w=pine?10:gold?31:23
   const fold=c.createLinearGradient(-w,0,w,0)
   fold.addColorStop(0,'#a0b7ab')
   fold.addColorStop(.48,'#c1cca9')
   fold.addColorStop(.52,'#fffbd7')
   fold.addColorStop(1,'#eeefbe')
   c.globalAlpha=rnd(.87,1)
   c.fillStyle=fold
   c.beginPath();c.moveTo(0,0)
   if(gold){
     // Paired lobes of a golden fan leaf.
     c.bezierCurveTo(-3,-28,-26,-30,-34,-55)
     c.quadraticCurveTo(-26,-72,-14,-68)
     c.lineTo(-10,-73);c.lineTo(-4,-72);c.lineTo(0,-58)
     c.lineTo(5,-74);c.quadraticCurveTo(26,-73,33,-55)
     c.bezierCurveTo(22,-31,4,-29,0,0)
   }else{
     c.bezierCurveTo(-.68*w,-16,-1.45*w,-45,0,-79)
     c.bezierCurveTo(.52*w,-57,1.94*w,-42,0,0)
   }
   c.fill()
   c.strokeStyle='#fff6ba';c.lineWidth=pine?1:1.65
   c.beginPath();c.moveTo(0,2);c.lineTo(0,-53)
   if(gold)for(const d of [-1,1]){
     c.moveTo(0,-13);c.quadraticCurveTo(6*d,-42,21*d,-62)
   }
   c.stroke()
   c.restore()
 }
 const steps=pine?9:7
 for(const i of [-3,3,-2,2,-1,1,0]){
   const dx=61*i+rnd(-11,11),dy=-425+Math.abs(i)*43+rnd(-12,12),bend=rnd(-27,27)
   c.strokeStyle='#928263';c.lineWidth=4
   c.beginPath();c.moveTo(256,512)
   c.quadraticCurveTo(256+.5*dx+bend,512+.5*dy,256+dx,512+dy);c.stroke()
   for(let j=1;j<=steps;j++){
     const f=j/steps,x=256+f*dx+2*f*(1-f)*bend,y=512+f*dy
     const a=Math.atan2(dx+2*(1-2*f)*bend,-dy)
     const side=(j%2?1:-1)*rnd(.51,1.12)
     const size=rnd(.76,1.14)*(j===steps?.78:1)
     if(pine){
       leaf(x,y,a-side*.69,size*.92)
       leaf(x,y,a+side,size)
       leaf(x,y,a+side*.36,size*1.16)
     }else{
       leaf(x,y,a+side,size)
       if(j%2===0)leaf(x,y,a-side*.9,size*.78)
     }
   }
 }
 const map=new T.CanvasTexture(el)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=2
 const material=new T.MeshBasicMaterial({map,alphaTest:.33,side:T.DoubleSide,vertexColors:true})
 materials.set(kind,material)
 return material
}
