import {CanvasTexture,SRGBColorSpace} from 'three'

// Skin for the eight structural bays of a bascule leaf. In the raised
// position the free end is up, so the oxide bleeds toward the hinge.
// Bake the small hardware into the plate map to keep it in one draw.
export function freightDeck(seed){
 const sheet=document.createElement('canvas'),W=512,H=1344
 sheet.width=W;sheet.height=H
 const g=sheet.getContext('2d',{alpha:false})
 const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const dark='#261e1a',light='#eed3af',rust='#a45527'
 const plate=['#847569','#726861','#655f56','#726c62','#696865','#646568','#5e605d','#5b5956']
 function rect(x,y,w,h,c,a=1){
   g.fillStyle=c;g.globalAlpha=a;g.fillRect(x,y,w,h)
 }
 function round(x,y,r,c,a=1){
   g.fillStyle=c;g.globalAlpha=a;g.beginPath();g.arc(x,y,r,0,6.284);g.fill()
 }
 function rivet(x,y){
   round(x,y+1,4,dark,.38)
   if(r()<.29){
     for(let j=0;j<4;j++)rect(x-4+r()*7,y,1+r()*3,4+58*r()**2,rust,.28)
   }
   round(x,y,3.2,dark)
   if(r()>.09){
     round(x,y-.6,2,r()<.5?'#987559':'#676863')
     rect(x-1,y-2,2,1,light,.76)
   }
 }
 function skin(x,y,w,h,c,grip=false){
   const path=(d,color)=>{
     const a=x+d,b=y+d,X=x+w-d,Y=y+h-d
     g.fillStyle=color;g.globalAlpha=1;g.beginPath()
     g.moveTo(a+7,b);g.lineTo(X-7,b);g.lineTo(X,b+7);g.lineTo(X,Y-7)
     g.lineTo(X-7,Y);g.lineTo(a+7,Y);g.lineTo(a,Y-7);g.lineTo(a,b+7);g.fill()
   }
   path(0,dark);path(1,'#a59178');path(2,c)
   for(let i=0;i<6;i++){
     const v=2+2*i
     rect(x+v,y+v,w-2*v,2,dark,.15-.02*i)
     rect(x+v,y+h-v-2,w-2*v,2,dark,.2-.03*i)
     rect(x+v,y+v,2,h-2*v,rust,.3-.04*i)
     rect(x+w-v-2,y+v,2,h-2*v,dark,.2-.03*i)
   }
   if(grip){
     for(let i=0;i<(w-28)/10;i++)for(let j=0;j<(h-28)/9;j++){
       const u=x+14+i*10,v=y+14+j*9+(i%2)*4.5
       rect(u,v,4,1.6,light,.34);rect(u,v+1.5,4,1.6,dark,.61)
     }
   }
   // Powdered paint, pitted seam and a few long scrapes on each panel.
   for(let i=0;i<50;i++){
     const u=x+4+r()*(w-8),v=y+3+r()*(h-6)
     rect(u,v,.6+r()*2,Math.min(h+y-2-v,2+115*r()**4),i%2?light:dark,.17)
     rect(u,y+(i%2?2:h-4),r()*7,3,i%4?dark:light,.38)
   }
   for(const u of [x+9,x+w-9]){
     rivet(u,y+9);rivet(u,y+h-9)
     if(h>92)rivet(u,y+h*.5)
   }
 }
 rect(0,0,W,H,'#322c28')
 for(let i=0;i<8;i++){
   const y=i*168
   // Several full-width castings have been cut out and replaced with
   // whatever smaller pieces the crew could weld in at the time.
   const l=49+r()*15,b=W-111+r()*26
   skin(2,y+2,l-2,162,i%3?'#735347':'#815238',true)
   skin(b,y+2,W-b-2,162,i%2?'#6d6660':'#714d39',true)
   const w=b-l
   skin(l,y+2,w,162,plate[Math.floor(r()*plate.length)])
   if(i===0||i===4||i===7){
     skin(l+14,y+18,w*.56,132,i===4?'#70534a':'#595858',true)
     skin(l+w*.56+16,y+18,w*.44-30,132,i===0?'#855c44':'#585f5e')
   }else{
     const u=l+29+(w-150)*r()
     for(let j=0;j<5;j++){
       rect(u,y+57+j*12,94,8,dark)
       rect(u,y+56+j*12,94,4,light,.37)
     }
     if(i===2||i===5)skin(u<200?b-130:l+15,y+22,113,106,i===2?'#885538':'#4e6764',true)
   }
   for(let j=0;j<32;j++){
     const u=r()*W,v=y+(j%2?2:160)+4*r()
     for(let n=0;n<13;n++){
       const x=u+(r()-.5)*23,h=v+(r()-.4)*r()*32
       round(x,h,.45+5*r()**3,n%3?rust:dark,.42)
     }
   }
 }
 // Thin joint caps, splice plates and the comb at the free end share
 // the deck's mipmaps. Separate plates shimmer as the bridge recedes.
 const steel='#837c70',iron='#31383b'
 for(let i=1;i<8;i++){
   const y=H-i*168
   rect(4,y-3,W-8,7,dark,.76)
   rect(4,y-2,W-8,5,i===3?rust:iron)
   rect(4,y-3,W-8,1,light,.5)
   if(i===7)continue
   for(const side of [-1,1]){
     const x=W*(.5+side*(i%2?4.4:3.95)/11)
     rect(x-16,y-17,33,36,dark,.62)
     rect(x-16,y-17,32,34,i%3?steel:rust)
     rect(x-16,y-17,32,1,light,.55)
     for(const v of [y-11,y+11])round(x,v,4,iron)
   }
 }
 for(let i=0;i<11;i++){
   const x=(i+.5)*W/11
   rect(x-22,0,44,13,i===2||i===9?rust:steel)
   rect(x-17,3,34,6,iron)
   rect(x-22,12,44,1,dark,.7)
 }
 // Dried spills and abrasion also break up the outlines across seams.
 for(let i=0;i<160;i++){
   const u=r()*W,v=r()*H,q=r()*35,c=i%3?dark:rust
   for(let j=0;j<22;j++)round(u+q*(r()-.5),v+q*(r()-.5),r()*q*.66,c,.044)
 }
 const image=g.getImageData(0,0,W,H),data=image.data
 for(let i=0;i<data.length;i+=4){
   const k=(r()-.5)*28-(r()<.024?42:0)
   data[i]+=k;data[i+1]+=k;data[i+2]+=k
 }
 g.putImageData(image,0,0)
 const map=new CanvasTexture(sheet)
 map.colorSpace=SRGBColorSpace
 map.anisotropy=4
 return map
}
