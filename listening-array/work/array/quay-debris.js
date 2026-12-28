// The broken roof has landed in the rear bays. Smaller, flatter chips
// have washed out past the columns and caught against the outside rails.
const {sin,cos,abs,PI,max,min}=Math
const cast=[0xc0b7ac,0x998c83,0x8d8688,0xb5a494,0x817b79,0xaca4a0]
const oxide=0x783e2b

export function quayDebris(solid,kit){
 // Each mound has one principal fragment. Its footprint also locates
 // the hull, so small changes in the scatter never move the collision.
 // x, z, floor, width, depth, rise, yaw, exposed reinforcing bars
 const slabs=[
   [-186.9,-289.4,4,3.53,2.12,1.14,-.49],
   [-180.4,-295.8,4,3.86,2.68,1.74,.58,1],
   [-177.86,-294.42,4,2.57,2.2,.85,-.78],
   [-174.23,-295.8,4,5.75,2.71,2.28,-.41,1],
   [-173.68,-293.5,4,2.67,1.94,.64,.25],
   [-168.4,-297,4,3.04,1.87,1.28,.18],
   [-169.28,-289.47,4,3.2,2.4,1.23,1.21,1],
   [-165.17,-285.86,4,2.85,1.59,.69,-.59],
   [-160.87,-284.44,4,3.58,2.2,.99,-.26,1],
   [-157.23,-286.17,4,1.71,1.18,.56,.2],
   [-153.46,-296.62,4,3.9,2.15,1.46,.24],
   [-149.67,-286.18,4,2.82,1.38,.8,.47],
   [-142.38,-293.09,4,3.84,2.41,1.12,-.82,1],
   [-135.56,-296.4,4,2.96,1.9,1.46,-.09],
   [-134.3,-285.46,4,2.08,2.96,.75,-.17],

   // Stair apron, shutter supports and the seaward edges.
   [-148.5,-277.14,4,2.43,1.28,.48,.25],
   [-146.32,-272.06,4,2.7,1.79,.82,-.2],
   [-140.05,-278.49,4,1.95,1.26,.45,.79],
   [-133.9,-275.76,4,1.93,3.04,1.05,.36,1],
   [-140.1,-264.37,4,2.1,1.77,.68,-.2],
   [-133.63,-263.15,4,1.87,1.58,.56,-.84],
   [-151.23,-257.57,4,2.32,1.26,.59,.24],
   [-170.29,-257.5,4,2.81,1.24,.53,-.19],
   [-188.23,-271.45,4,1.81,2.07,.71,-.51],
   [-188.56,-274.27,4,1.51,3.55,1.13,.13,1],
   [-187.46,-281.63,4,1.43,1.94,.63,.57],

   // Torn-off ledges, well back from the surviving gallery walk.
   [-185.33,-288.65,8.8,3.92,2.32,.95,-.3],
   [-183.6,-288.22,13.6,2.59,1.87,.74,-.1],
   [-155.81,-296.5,8.8,3.72,2.36,1.09,.19],
   [-147.85,-287.9,8.8,2.26,1.11,.6,-.16],
   [-142.03,-296.57,8.8,2.46,1.85,.58,-.39],
   [-162.32,-288.52,13.6,3.36,1.8,.94,.32,1],
   [-151.36,-288.68,13.6,2.84,1.49,.65,-.44],
   [-144.35,-289,13.6,3.7,2.62,1.39,.42],
   [-152.71,-288.73,18.4,4.02,2.51,1.12,-.2,1],
   [-139.64,-288.45,18.4,2.12,1.29,.55,.46],
   [-134.18,-277.98,9.2,1.72,1.74,.54,-.36],
   [-134.74,-264.23,9.2,2.66,1.33,.64,-.18]
 ]
 if(solid)for(const [x,z,y,w,d,h,a] of slabs){
   if(y>10)continue
   const c=abs(cos(a)),s=abs(sin(a))
   const dx=(c*w+s*d)*.365,dz=(s*w+c*d)*.365
   solid(x-dx,x+dx,y,y+.9*h,z-dz,z+dz,{step:true})
 }
 if(!kit)return
 const {face,mul,line}=kit
 let seed=824572
 const r=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 const choose=()=>cast[Math.floor(r()*cast.length)]

 // A split casting has a tilted, chipped top and darker broken core.
 // Its long end loses a corner, with bent rusted rods in a few pieces.
 function fragment(x,z,y,w,d,h,angle,bars=false){
   const c=cos(angle),s=sin(angle),tone=choose()
   const at=(u,v,t)=>[x+u*w*c-v*d*s,y+t*h,z+u*w*s+v*d*c]
   const outline=[[-.49,-.15-r()*.26],[-.23+r()*.32,-.5],[.49,-.44+r()*.17],
     [.43+r()*.1,.15+r()*.21],[.07+r()*.16,.49],[-.46,.3+r()*.17]]
   const pitch=.56+r()*.61,roll=r()*.25-.12
   const toe=[],core=[],top=[]
   for(const [u,v] of outline){
     toe.push(at(u,v,-.08))
     const m=.76+r()*.23
     core.push(at(u*m,v*m,.56+pitch*u*.72+r()*.1))
     top.push(at(u*m*.92,v*m*.88,.84+pitch*u*m+roll*v*m))
   }
   for(let j=0;j<6;j++){
     const l=(j+1)%6
     face([toe[j],core[j],core[l],toe[l]],mul(tone,.42+r()*.24),'wall')
     face([core[j],top[j],top[l],core[l]],mul(tone,.65+r()*.22),'shell')
   }
   face(top.reverse(),tone,'floor')
   if(bars)for(let j=0;j<3;j++){
     const v=-.24+j*.15
     line([at(.34,v,.7),at(.53,v,.95),at(.56+r()*.04,v+.04,1.06+r()*.16),
       at(.62+r()*.06,v+r()*.14,1.12+r()*.27)],.026,oxide)
   }
 }

 // Loose scree consists of asymmetric wedge-shaped fragments. Vary the
 // proportions so the splinters are finer away from the parent slab.
 function chip(x,z,y,w){
   const a=r()*2*PI,c=cos(a),s=sin(a),d=w*(.36+.44*r()),h=min(.195,w*(.18+.44*r()))
   const p=(u,v,b=0)=>[x+u*w*c-v*d*s,y+b,z+u*w*s+v*d*c]
   const edge=[p(-.55,-.19),p(.11,-.63),p(.52,.09),p(-.16,.56)]
   const tip=p(r()*.42-.19,r()*.2-.17,h),tone=choose()
   for(let i=0;i<4;i++)face([edge[i],tip,edge[(i+1)%4]],mul(tone,i===1?.83:.37+.47*r()),'wall')
 }
 function scatter(x,z,y,w,d,n){
   for(let j=0;j<n;j++){
     const a=r()*2*PI,t=.13+r()*.87
     const l=x+w*t*cos(a),v=z+d*t*sin(a)
     if(l< -189.44||l> -132.55||v< -297.89||v> -256.61)continue
     if(l> -185&&l< -153&&v> -281&&v< -259)continue
     if(y>4&&(v> (y===9.2?-263.45:-287.22)||v< (y===9.2?-279.35:-298)))continue
     chip(l,v,y,.06+(.92-.63*t)*r()*.84)
   }
 }
 for(const [x,z,y,w,d,h,a,bars] of slabs){
   fragment(x,z,y,w,d,h,a,bars)
   const c=cos(a),s=sin(a)
   for(let i=0;i<3;i++){
     const u=r()-.5,v=(i===0?-1:1)*(.39+r()*.19)
     const l=x+c*w*u-s*d*v,b=z+s*w*u+c*d*v
     if(b> -256.76||l< -189.38||l> -132.7||b< -297.64)continue
     if(y>4&&b>(y===9.2?-263.52:-287.5))continue
     fragment(l,b,y,.36+r()*.77,.28+r()*.52,.13+r()*.13,a+r()*3)
   }
   scatter(x,z,y,abs(c)*w+abs(s)*d,abs(s)*w+abs(c)*d,y>4?12:25)
 }
 // Fans of much finer aggregate below the actual missing roof panels.
 for(const [x,z,w,d] of [[-178,-289,4.6,2.2],[-169,-283.6,4,1.3],[-149.8,-283.2,4.7,2.2],
   [-140.2,-275.26,3.1,5.2],[-148.6,-267.13,4,3.1],[-187.6,-269,1.94,4.62],
   [-163,-257.7,5.96,1.13],[-139,-258.4,4,1.9]])scatter(x,z,4,w,d,32)
}
