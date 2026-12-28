// Loose concrete gathers at the broken lip and in the lee of the walls.
// Keep these shallow fragments out of the collision mesh and use a local
// seed so the salt grass never moves the existing hardware or cracks.
export function dockDebris({face,mul,line},ivy){
 const y=-12.8,{sin,cos}=Math
 let seed=741913
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 function fragment(x,z,r){
   const large=r>.31,n=large?6:4,phase=rnd()*6.28
   const aspect=.46+rnd()*.41,h=r*(.26+rnd()*.19)
   const top=[],base=[]
   const c=mul(large?0xb6aea5:0x918889,.63+rnd()*.53)
   for(let i=0;i<n;i++){
     const a=phase+(i+rnd()*.39)*6.283/n
     const u=r*cos(a)*(.72+.34*rnd()),v=r*sin(a)*aspect
     base.push([x+u,y-.045,z+v])
     top.push([x+u*.81,y+h+u*.13,z+v*.86])
   }
   for(let i=0;i<n;i++){
     const j=(i+1)%n
     face([top[i],top[j],base[j],base[i]],mul(c,.41+.22*rnd()),'wall')
   }
   face(top.reverse(),c,large?'floor':'wall')
 }
 // Each cluster has one slab and a spray of smaller chips. The long
 // axis follows the joint, leaving the paths on either side clear.
 for(const [x,z,r,a,count] of [
   [-227.47,-290.8,.67,-.28,11],[-222.74,-294.66,.58,-.83,9],
   [-220.25,-296.37,.79,-.26,12],[-219.34,-290.48,.32,-.44,6],
   [-213.34,-299.08,.47,.11,8],[-201.25,-299.23,.36,-.1,6],
   [-200.91,-288.85,.4,1.26,7],[-191.58,-298.94,.48,.19,7],
   [-191.13,-280.39,.73,1.65,12],[-190.82,-275.46,.38,1.49,6],
   [-191.17,-260.82,.66,1.46,9],[-194.34,-256.75,.36,-.08,4],
   [-201.11,-262.98,.43,.12,6],[-208.91,-256.9,.29,.24,4],
   [-222.38,-257.32,.5,-.42,8],[-224.04,-263.06,.34,.13,4]
 ]){
   fragment(x,z,r)
   for(let j=0;j<count;j++){
     const u=(j%2?1:-1)*r*(.68+2.34*rnd()),v=r*(rnd()*1.68-.84)
     fragment(x+u*cos(a)-v*sin(a),z+u*sin(a)+v*cos(a),r*(.08+.44*rnd()**2))
   }
 }
 // Short, splayed fans with a few straw-coloured outer leaves.
 const both=[[0,1,2],[2,1,0]]
 for(const [x,z,size] of [
   [-227.98,-290.26,.65],[-221.63,-294.95,.88],[-219.32,-296.04,.52],
   [-214.02,-299.1,.73],[-202.01,-299.61,.46],[-201.46,-289.01,.55],
   [-191.52,-279.73,.76],[-190.84,-257.59,.94],[-200.4,-263.31,.56],
   [-210.04,-256.52,.61],[-222.77,-257.24,.67]
 ]){
   for(let j=0;j<3;j++){
     const s=size*(j===0?1:.34+.34*rnd())
     const u=x+(j===0?0:j===1?-.46:.58),v=z+.42*(rnd()-.5)
     for(let i=0;i<8;i++){
       const a=i*2.4+rnd()*.55,l=s*(.68+rnd()*.54),w=l*(.058+.048*rnd())
       const reach=(.23+i*.097)*l
       const pt=(t,h,b=0)=>[u+t*reach*cos(a)-b*sin(a),y+h,v+t*reach*sin(a)+b*cos(a)]
       const left=pt(.29,l*.55,-w),right=pt(.29,l*.55,w)
       const leaf=[0x819a38,0x739430,0x92a73d,0xb0ba47,0x8b9732,0xb2a149,0x637e2e,0x9e9b3a][i]
       face([pt(0,-.027),left,right],mul(leaf,.52),'shell',both)
       face([left,pt(1,l*(1.12-i*.097)),right],leaf,'shell',both)
     }
   }
 }
 // Heavier remnants of the coping collect at the torn corner and
 // beneath the wall. Their broken faces lean toward the smaller chips.
 for(const [x,z,a,r] of [[-222.68,-293.5,-.43,1.24],[-221.51,-294.93,.24,.71],
   [-191.93,-281.55,.31,1.17],[-191.32,-298.07,-1.26,.64],[-199.83,-257.32,.18,.84]]){
   const pt=(u,h,v)=>[x+r*(u*cos(a)-v*sin(a)),y+r*h,z+r*(v*cos(a)+u*sin(a))]
   const edge=[[-1,.08,-.21],[-.59,.22,-.53],[.43,.33,-.41],[.91,.26,.02],
     [.62,.34,.36],[-.19,.22,.48],[-.41,.14,.29],[-.74,.14,.31]]
   const centre=pt(.02,.31,-.05)
   for(let j=0;j<edge.length;j++){
     const [u,h,t]=edge[j],[U,H,T]=edge[(j+1)%edge.length]
     const b=pt(u,h,t),c=pt(U,H,T)
     face([centre,c,b],mul(0xbab3a8,.87+rnd()*.12),'floor')
     face([b,c,pt(U*.97,-.04,T*.88),pt(u*.97,-.04,t*.88)],mul(0x958886,.62+rnd()*.3),'wall')
   }
   if(r>1)line([pt(-.73,.07,-.05),pt(-1.23,.14,-.16),pt(-1.43,.07,-.02)],.033,0x753623,'iron')
   for(let j=0;j<14;j++)fragment(x+r*(rnd()*2.75-1.37),z+r*(rnd()*1.52-.76),r*(.076+rnd()*.168))
 }
 ivy?.push([-201.23,y-.02,-300.04,1.21,.91,'x',0,-1,{seed:47097,shade:.77}],
   [-210.07,y-.02,-255.96,1.75,1.09,'x',0,1,{seed:47098,shade:.72}],
   [-190.1,2.61,-260.79,1.39,2.37,'z',0,-1,{seed:47099,shade:.71}])
}
