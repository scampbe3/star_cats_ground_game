import {incline} from './incline.js'
import {arenaStairDetails} from './arena-stair-details.js'
import {stationBench} from './station-bench.js'
import {stencil} from './clock-hall/signs.js'

const ivory=0xf5e7ce,sand=0xd3c2aa,ash=0x918d80,ink=0x19232c
const iron=0x35414b,teal=0x224b53,red=0xab3828,gold=0xe7ab43
const step={step:true}
const bays=[-11.79,-7.73,-3.67,.39,4.45]
// Keep the tangent boarding edge fixed. Recess the seats to the back of
// the deck and let the raking ribs meet the soffit behind the clear aisle.
const backZ=130.93,seatZ=backZ-.97,toeZ=129.78,portalZ=128.14

// Along the main causeway +Z leads into the bowl. The track is tangent to
// the drum, while the fascia above follows the original curved bays.
export function arenaStation(solid,k,survey){
 k?.group('lensStation')
 stairs(solid,k)
 const block=(l,r,b,t,n,s,c,m,flags)=>{
   solid?.(l,r,b,t,n,s,flags)
   k?.slab(l,r,b,t,n,s,c,m)
 }
 block(-14.85,20.5,12,12.6,122.98,131,ivory,'floor',step)
 block(-14.85,-14.18,11.96,17.66,122.98,131,sand)
 block(-14.18,6.87,12.6,17.72,backZ,131.35,teal,'wall')
 block(6.87,7.18,12.6,17.72,portalZ,130.62,sand)
 block(11.88,12.85,12.6,17.72,portalZ,130.62,sand)
 block(7.18,11.88,15.96,17.72,portalZ,131,sand)
 solid?.(12.48,20.5,12.6,17.66,123.98,130.62)
 solid?.(-14.85,20.5,17.56,22,122.98,131)
 for(const [i,x] of bays.entries()){
   const r=x+2.03
   // Allow for the overhang at shoulder height as well as the base.
   solid?.(r-.52,r+.52,12.6,17.6,toeZ-1,backZ)
   solid?.(r-.52,r+.52,15.36,17.6,toeZ-2.35,backZ)
   stationBench(solid,k,[x,12.6,seatZ],[0,-1],2.72,[2,1,0,1,0][i])
 }
 if(!k)return
 let state=9241
 const rnd=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296)
 fascia(k,survey,rnd)
 platform(k,survey,rnd)
}

// Two parallel flights and one common turn. The hall cuts through the
// north entrance cheek just below the arrival deck.
function stairs(solid,k){
 const box=(l,r,b,t,n,s,c=sand,m='shell',flags)=>{
   solid?.(l,r,b,t,n,s,flags)
   k?.slab(l,r,b,t,n,s,c,m)
 }
 box(7.18,11.88,7.25,7.6,143.6,146.2,sand,'floor',step)
 box(5.03,11.88,2.24,2.6,132,135.6,sand,'floor',step)
 box(5.03,11.88,2.54,12.2,131.3,132)
 box(5.03,7.18,2.54,12.2,135.6,135.92)
 box(9.53,11.88,2.54,12.2,135.6,135.67)
 box(6.87,7.18,12.2,16.9,130.62,135.92)
 box(11.88,12.2,2.54,16.9,130.62,135.92)
 for(const [n,s,h] of [[135.92,140.03,16.85],[140.03,142.07,14.93],[142.07,143.61,13.92],[143.61,146.46,12.8]]){
   box(6.87,7.18,2.54,h,n,s)
   box(11.88,12.2,2.54,h,n,s)
 }
 box(7.18,11.88,2.54,12.74,146.2,146.46)
 box(6.48,11.88,12.2,12.6,131,135.6,sand,'floor',step)
 box(7.18,9.53,12.6,13.84,135.43,135.6,teal)
 box(7.18,9.53,13.84,13.95,135.43,135.6,gold,'iron')
 box(7.18,11.88,16.6,17.09,130.62,140.03)
 box(7.18,11.88,14.68,16.91,140.03,142.07)
 box(7.18,11.88,13.68,14.87,142.07,143.61)
 box(7.18,11.88,12.57,13.81,143.61,146.24)
 // Aligned foot and camera ramps, including a thin sloped central guard.
 for(const upper of [true,false]){
   const x=upper?9.53:7.18,y=upper?12.6:2.6
   solid?.(x,x+2.35,2,Math.max(y,7.6),135.6,143.6,incline('z',135.6,143.6,y,7.6))
   for(let n=0;n<25;n++){
     const z=135.6+.32*n,h=y+(upper?-.2*(n+1):.2*n)
     k?.slab(x,x+2.35,2,h,z+(upper&&n===0?.01:0),z+.32,sand,'floor')
   }
 }
 solid?.(9.46,9.6,2.6,13.6,135.56,143.6,incline('z',135.6,143.6,13.6,8.6,{cameraPass:'open'}))
 if(k){
   arenaStairDetails(k)
   // The tram mark sits above the teal band, centred on the entrance.
   stencil(k,11.88,5.04,(132+135.6)/2,.61,-1,false)
 }
}

function platform(k,{patina},rnd){
 const {slab,profile,spur,face,mul}=k
 // Recessed bearings fill the joint between the two entrance cheeks
 // and the angled supporting ring below the track.
 for(const x of [-14.5,8.92]){
   slab(x,x+5.58,7.3,10.9,124.1,126.4,iron,'wall')
   slab(x,x+5.58,8.26,8.62,123.83,124.18,ash)
 }
 // Each red reveal is recessed between two narrow, raking concrete cheeks.
 for(const [j,x] of bays.entries()){
   const r=x+2.03
   const toe=224-toeZ,rear=224-backZ-.07
   const brace=[[toe-.06,12.58],[toe+3.01,17.68],[rear,17.68],[rear,12.58]]
   spur(0,1.04,brace,sand,'shell',.95,r)
   spur(0,.82,[[toe,12.6],[toe+3.07,17.68],[toe+2.81,17.68],[toe-.26,12.6]],red,'shell',.88,r)
   patina(k,(u,v)=>[r-.41+.82*u,17.64-5*v,toeZ-3.08+3.025*v],rnd,j===1||j===3)
   slab(x-1.12,x+1.12,17.408,17.59,127.05,128.18,ink,'iron')
   slab(x-.99,x+.99,17.391,17.415,127.16,128.06,j===1?0x212121:0x55605e,'iron')
   slab(x-1.49,x+1.49,12.6,12.78,backZ-.1,backZ+.02,iron)
   for(const t of [-1,1])slab(x+t*1.44-.033,x+t*1.44+.033,12.75,17.57,backZ-.06,backZ+.05,ink,'iron')
 }
 slab(-14.18,6.87,16.96,17.62,backZ-.13,backZ+.02,0x233635,'wall')
 // The only symbol on the way down is an old painted arrow.
 slab(7.04,12.02,15.94,16.02,portalZ-.14,portalZ+.02,iron,'iron')
 slab(8.85,10.21,16.06,17.27,portalZ-.11,portalZ+.01,teal,'wall')
 profile([[9.46,17.13],[9.6,17.13],[9.6,16.47],[9.87,16.76],[9.98,16.65],
   [9.53,16.18],[9.08,16.65],[9.18,16.76],[9.46,16.47]],portalZ-.14,portalZ-.09,ivory,'shell')
 for(const x of [7.02,12.04]){
   const z=portalZ-.26
   slab(x-.18,x+.18,13.83,15.07,z,z+.31,ink,'iron')
   slab(x-.118,x+.118,13.92,14.98,z-.03,z+.02,0x565454,'iron')
 }
 // Platform edge paint, interrupted by chips and worn slab joints.
 for(let i=0;i<33;i++){
   const a=i-14.14
   slab(a,a+.99,12.601,12.613,123.19+rnd()*.026,123.48,mul(gold,.73+.29*rnd()),'wall')
   for(let j=0;j<5;j++){
     const x=a+.9*rnd(),z=123.2+.21*rnd()
     face([[x,12.617,z],[x+.014,12.617,z+.064],[x+.04+.07*rnd(),12.617,z]],ash,'wall')
   }
 }
 for(let i=0;i<15;i++){
   const x=-13.98+i*2.21
   slab(x,x+.013,12.601,12.606,123.51,130.62,0x776c57,'iron')
 }
 for(const z of [125.65,128.21])slab(-14.18,19.55,12.601,12.606,z,z+.016,0x776c57,'iron')
 // Sea grass catches in shelter at the heel of each brace and the edge.
 for(let i=0;i<47;i++){
   const x=i<20?bays[i%5]+1.44+rnd():-14+31*rnd()
   const z=i<20?toeZ-.15+rnd()*.55:i<35?123.55:128.2
   tuft(k,x,12.62,z,.13+.31*rnd(),rnd)
 }
 for(let i=0;i<18;i++){
   const x=-7-rnd()*5,z=127.68+rnd()*1.89,s=.03+rnd()**2*.22
   profile([[x-s,12.6],[x-.85*s,12.6+.69*s],[x+.21*s,12.6+1.09*s],[x+s,12.6+.32*s],[x+s,12.6]],
     z,z+s*1.52,i%2?ash:sand,'wall')
 }
 for(const i of [5,10,11,22,28,34,36]){
   for(const sign of [-1,1])tuft(k,sign*(4.1+rnd()*.37),-5.2+.2*i,112.19+.5*i,.31,rnd)
   if(i%2)tuft(k,-1+rnd()*4,-5.2+.2*i,112.42+.5*i,.13,rnd)
 }
}

function tuft(k,x,y,z,h,rnd){
 for(let j=0;j<9;j++){
   const a=6.28*rnd(),u=.27*h*Math.sin(a),v=.27*h*Math.cos(a)
   const p=[x+u,y,z+v]
   k.face([p,[x+u-v*.51,y,z+v+u*.51],[x+3*u,y+h*(.4+.74*rnd()),z+3*v]],
     [0x828332,0xad9746,0x7c7922][j%3],'iron',[[0,1,2],[2,1,0]])
 }
}

function fascia(k,{arc,pt,radial,patina},rnd){
 const {face,spur,mul,beam,line}=k
 // The concrete teeth line up with the feet of the five raking frames.
 // Sample their arrises as well as the ends of the existing ring facets.
 const cuts=[-3,-2,-1,0,1,2,2.53]
 const ribs=bays.map(x=>x+2.03)
 for(const r of ribs)for(const dx of [-1.01,-.47,.47,1.01])cuts.push(Math.asin((r+dx)/101.35)/arc)
 const notch=[[-9.76,0],[-9.43,.22],[-9.12,.08],[-8.91,.58],[-8.57,.69],[-8.24,1.23],[-7.91,1.07],[-7.62,.59],[-7.35,.63],[-7.08,.2],[-6.8,0]]
 for(const [x] of notch)cuts.push(Math.asin(x/99)/arc)
 function section(t){
   const a=t*arc,x=Math.sin(a)*101.35,u=Math.sin(a)*99
   const d=Math.min(...ribs.map(r=>Math.abs(x-r)))
   const y=17.56-.41*Math.max(0,Math.min(1,(1.01-d)/.54))
   let chip=0
   for(let j=1;j<notch.length;j++){
     const [l,h]=notch[j-1],[r,H]=notch[j]
     if(u>=l&&u<=r)chip=h+(H-h)*(u-l)/(r-l)
   }
   const radius=104-(y-12.55)*5/9.45
   return {a,foot:radial(a,radius,y),sill:radial(a,100.45,y),bottom:pt(a,99.87,17.56),
     back:pt(a,89,17.56),lip:pt(a,99+chip*.5,22-chip),
     top:pt(a,96.11,22),rear:pt(a,86,22),chip}
 }
 const rows=cuts.sort((a,b)=>a-b).map(section)
 for(let i=1;i<rows.length;i++){
   const p=rows[i-1],q=rows[i]
   face([p.foot,p.lip,q.lip,q.foot],ivory)
   face([p.lip,p.top,q.top,q.lip],p.chip+q.chip>.01?ash:ivory,'floor')
   face([p.top,p.rear,q.rear,q.top],sand,'floor')
   for(const [a,b] of [['foot','sill'],['sill','bottom'],['bottom','back']])
     face([p[a],q[a],q[b],p[b]],a==='sill'?ash:sand)
 }
 // End returns close the skin down to the tangent deck, with stripes
 // running up the broad left cheek into the existing stadium livery.
 spur(-3*arc,.77,[[102.4,10.48],[102.52,11.96],[104,11.96],[104,12.55],[101.26,17.72],[90,17.72],[90,11.96],[102.1,11.96]],sand)
 for(let i=-3;i<2;i++){
   if(i===-2)continue
   patina(k,(u,v)=>pt(arc*(i+u),99.06+2.32*v,21.97-4.33*v),rnd,i%3===0)
 }
 // Over the outside rail the battered skirt draws in to meet the
 // tangent platform, then eases back to the original annulus. Paint
 // lives on that same sweep, so there is no vertical patch seam.
 const lip=(17.56-12.55)/9.45
 function returnPoint(t,v,d=0){
   const p=pt(t*arc,104-5*v,12.55+9.45*v)
   p[2]-=d
   return p
 }
 const start=2.53
 const corner=returnPoint(start,0),edge=returnPoint(start,lip)
 face([corner,[corner[0],12.55,131],[edge[0],17.56,131],edge],sand)
 k.slab(11.52,12.87,17.55,17.73,123.52,131,sand)
 for(let i=0;i<18;i++){
   const a=start+(5-start)*i/18,b=start+(5-start)*(i+1)/18
   const p=returnPoint(a,0),q=returnPoint(b,0),h=returnPoint(a,lip),H=returnPoint(b,lip)
   face([p,h,H,q],ivory)
   face([h,returnPoint(a,1),returnPoint(b,1),H],ivory)
   face([returnPoint(a,1),pt(a*arc,86,22),pt(b*arc,86,22),returnPoint(b,1)],sand,'floor')
   face([p,q,pt(b*arc,92,12.55),pt(a*arc,92,12.55)],0x756956)
 }
 for(const start of [2.66,3.35,4.04]){
   const p=(u,v)=>returnPoint(start+u*.56+v*.36,v,.055)
   for(let j=0;j<9;j++){
     const a=j/9,b=(j+1)/9,h=1-rnd()**5*.038
     const c=mul(0xd23e2a,.87+rnd()*.19)
     for(let i=0;i<5;i++){
       const low=lip*i/5,high=lip*(i+1)/5
       face([p(a,low),p(a,high),p(b,high),p(b,low)],c)
     }
     face([p(a,lip),p(a,h),p(b,h),p(b,lip)],c)
   }
   k.rim((start+.36)*arc,(start+.92)*arc,99,22.03,96.22,22.03,red)
 }
 // A single diagonal impact. The lip is actually missing above the
 // bent rods. Faceted spalls and fine cracks trail down to the soffit.
 const scar=[[ -5.83,17.32,.06],[-6.13,17.72,.25],[-6.56,17.92,.11],[-6.71,18.43,.39],
   [-7.22,18.87,.56],[-7.25,19.21,.39],[-7.8,19.69,.8],[-7.94,20.21,.98],[-8.17,20.54,1.19],[-8.32,20.84,1.03]]
 const surface=(x,y,d=.05)=>[x,y,224-Math.sqrt((104-(y-12.55)*5/9.45)**2-x*x)-d]
 const points=scar.map(([x,y,r])=>[-1,-.63,.5,1].map((t,i)=>surface(x+r*t,y,i===0||i===3?.064:.12+.12*rnd())))
 for(let j=1;j<points.length;j++)for(let i=0;i<3;i++){
   const a=points[j-1],b=points[j],c=i===1?0x574942:i?0x92796b:0xd0b899
   face([a[i],b[i],b[i+1]],mul(c,.62+rnd()*.44),'wall')
   face([a[i],b[i+1],a[i+1]],mul(c,.61+rnd()*.67),'wall')
 }
 for(const [x,y,dx] of [[-9.1,20.35,-1.63],[-7.92,19.36,-1.84],[-6.68,18.98,1.35],[-6.12,17.76,1.67],[-6.98,20.27,2.95]]){
   const p=[]
   for(let i=0;i<7;i++)p.push(surface(x+dx*i/6,y+.19*i+.29*rnd(),.086))
   line(p,.029,0x503f35,'iron')
 }
 for(const [x,y,h,shift] of [[-8.95,20.74,2.57,-.75],[-8.29,20.11,3.7,-.42],[-7.61,19.87,2.53,.59]]){
   const a=surface(x,y,.14)
   const pts=[a,[x-.14,y+.76,a[2]+.38],[x+shift*.17,y+h*.78,a[2]+.63],
     [x+shift*.56,y+h*.94,a[2]+.61],[x+shift,y+h,a[2]+.52]]
   line(pts,.067,0x81452a,'iron',6)
   for(let i=0;i<8;i++){
     const p=pts[1].map((t,j)=>t+(pts[2][j]-t)*i/8)
     beam(p,[p[0],p[1]+.037,p[2]],.076,0x5e331f,'iron',6)
   }
 }
}
