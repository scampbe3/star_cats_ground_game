// Surface wear only. Keep the broad paving slabs as the walking surface.
export function dockWear({face,mul},ivy){
 const y=-12.8,{sin,cos}=Math
 let seed=46133
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)

 // Taper each split into the joint. A sliver of freshly exposed aggregate
 // along just one lip breaks up the dark line on the older paving.
 function split(x,z,dx,dz,width,branch=true){
   const n=branch?9:4
   let p
   for(let i=0;i<=n;i++){
     const t=i/n,k=i===0||i===n?0:(rnd()-.5)*.19
     const u=x+t*dx-k*dz,v=z+t*dz+k*dx
     const w=width*(.018+.28*rnd())*(1-t)**.5
     const pt=(m,h)=>[u-m*dz*w,y+h,v+m*dx*w]
     const h=branch?.013:.016
     const q=[pt(-.42,h),pt(.62,h),pt(1.45,h-.004)]
     if(p){
       face(i===n?[p[0],p[1],q[1]]:[p[0],p[1],q[1],q[0]],0x4c4140,'wall')
       if(i!==n&&rnd()<.64)face([p[1],p[2],q[2],q[1]],0xa49688,'wall')
     }
     if(branch&&i===3)split(u,v,dx*.23+dz*.32,dz*.23-dx*.32,width*.8,false)
     p=q
   }
 }
 // Chipped concrete at the starts of cracks, scattered toward the seam.
 function spall(x,z,s){
   for(let i=0;i<8;i++){
     const a=rnd()*6.28,r=i?s*(.02+.12*rnd()):s*.27
     const u=i?x+s*(rnd()-.5)*1.4:x,v=i?z+s*(rnd()-.5)*.8:z
     const tip=[u,y+.02+r*.24,v]
     const pt=t=>[u+r*cos(t),y-.012,v+r*.68*sin(t)]
     for(let j=0;j<5;j++){
       const d=2*Math.PI/5
       face([tip,pt(a+d*(j+1)),pt(a+d*j)],mul(0xa39c95,.52+.61*rnd()),'wall')
     }
   }
 }
 // Boat Lift. Work around the recessed grates and leave the stair nosing clear.
 for(const [x,z,dx,dz,s] of [
   [-206,-297.9,2.18,1.61,.92],[-214,-286.35,-1.34,-2.48,1.1],
   [-198,-270,2.72,-1.43,.79],[-194,-282,-1.43,2.06,.85],
   [-224,-260,-1.46,2.29,.8],[-211,-263.59,.96,3.35,.91],
   [-204,-256.55,1.85,-1.44,.59]
 ]){
   split(x,z,dx,dz,.107)
   spall(x,z,s)
 }
 // Lighter wear on the court side, leaving the centre of each finger open.
 for(const [x,z,dx,dz] of [
   [-220,-234.92,1.42,1.25],[-206,-212.49,1.34,-1.87],
   [-214,-194,-1.72,-.91],[-198,-206,.82,1.52]
 ]){
   split(x,z,dx,dz,.08)
   spall(x,z,.52)
 }

 // A few small fans of salt grass at the water's edge.
 const both=[[0,1,2],[2,1,0]]
 for(const [x,z,h] of [[-220,-234.91,.39],[-206,-212.4,.55],[-214,-192.28,.43],
   [-199.72,-208,.45],[-210.29,-228.75,.5]]){
   for(let i=0;i<21;i++){
     const a=i*2.4,l=h*(.45+rnd()*.78),w=l*.087
     const u=x+(rnd()-.5)*h,v=z+(rnd()-.5)*h*.7
     const pt=(r,t,d)=>[u+l*r*cos(a)-d*sin(a),y+t*l,v+l*r*sin(a)+d*cos(a)]
     const a1=pt(.23,.52,-w),a2=pt(.23,.52,w)
     const tint=[0x829639,0xb1a451,0x729034,0x96a43d][i%4]
     face([pt(0,-.08,0),a1,a2],mul(tint,.55),'shell',both)
     face([a1,pt(.32+rnd()*.62,.68+rnd()*.46,0),a2],tint,'shell',both)
   }
 }
 // One colony wraps the cap of the channel-side gantry post, with a
 // shorter trail on its inward face visible from the middle pier.
 ivy?.push([-212.4,-1.91,-228.91,1.46,4.36,'z',0,-1,{seed:79460,shade:.77}],
   [-212.12,-1.91,-228.03,.57,3.48,'x',0,1,{seed:79461,shade:.74}],
   [-206.1,y,-211.99,1.28,1.04,'x',0,1,{seed:79462,shade:.72}],
   [-200.01,y,-208.14,.93,.83,'z',0,-1,{seed:79463,shade:.71}])
}
