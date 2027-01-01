// Bake the cooler recess below the landing into the station vertex colours,
// preserving the ordinary material, shadows and day/night response.
export function shadeArenaStairs(mesh){
 const {position:p,color:c,normal:n}=mesh.geometry.attributes
 if(!n||!c)return
 const unit=t=>Math.min(1,Math.max(0,t))
 for(let i=0;i<p.count;i++){
   const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
   if(x<5.02||x>11.91||z<130.63||z>146.23||y>16.64)continue
   const hall=unit((x-5.03)/2.1)*unit((z-130.62)/1.34)
   const high=unit((y-3.2)/9.2),open=unit((x-7.2)/3.4)
   const light=.32+.56*high+.23*open*high
   const occlusion=hall*(1-light)
   const riser=y<12.6&&z>135.6&&z<143.6&&(x>=9.53?n.getZ(i)>.95:n.getZ(i)<-.95)
   const shadow=riser?.73:1
   c.setXYZ(i,c.getX(i)*(1-occlusion)*shadow,c.getY(i)*(1-.88*occlusion)*shadow,
     c.getZ(i)*(1-.72*occlusion)*shadow)
 }
}

// Finishes for the two flights over the Arena entrance. All surfaces are
// static, lit by the world and batched with the stair shell.
export function arenaStairDetails(k){
 const {face,slab,beam,line,mul}=k
 const {sin,cos,PI,hypot}=Math
 const left=7.18,mid=9.53,right=11.88,start=135.6,end=143.6
 const teal=0x206173,red=0xb4412e,iron=0x23333a,rust=0x934624,gold=0xeaa43b
 const stone=0xcabda8,shadow=0x443b32
 let seed=5271
 function random(){seed=seed*16807%2147483647;return seed/2147483647}
 const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
 const sides=[[0,1,2],[2,1,0]]
 const tri=(a,b,c,col)=>face([a,b,c],col,'iron',sides)
 // Each wall plane has local horizontal, vertical and relief coordinates.
 const back=(u,y,d=0)=>[u,y,146.2-d]
 const footWall=(u,y,d=0)=>[u,y,start-d]
 const hall=(u,y,d=0)=>[u,y,132+d]
 const wallL=(u,y,d=0)=>[left+d,y,u]
 const wallR=(u,y,d=0)=>[right-d,y,u]
 function patch(w,points,c,d,mat='shell'){
   const q=points.map(([u,y])=>w(u,y,d))
   let area=0
   for(let i=0;i<points.length;i++){
     const [u,y]=points[i],[v,h]=points[(i+1)%points.length]
     area+=u*h-v*y
   }
   if((area>0)===(w===wallL||w===back||w===footWall))q.reverse()
   face(q,c,mat)
 }
 // Carry the two bands around the turn, with small spalls where the
 // concrete meets the paint.
 function bands(w,a,b,h,H){
   const at=u=>h+(u-a)*(H-h)/(b-a)
   for(const [lo,hi,col] of [[1.47,2.19,teal],[1.22,1.36,red]]){
     patch(w,[[a,h+lo],[b,H+lo],[b,H+hi],[a,h+hi]],col,.009)
     for(let i=0;i<(b-a)*3.6;i++){
       const u=a+.2+random()*(b-a-.4),v=at(u)+(random()<.5?lo:hi),r=.011+(.065+.047*(hi>2))*random()**3
       patch(w,[[u-r,v],[u-r*.35,v+r*.86],[u+r*.48,v+r*.61],
         [u+r*1.23,v-r*.13],[u+r*.33,v-r*.64],[u-r*.63,v-r*.45]],mul(stone,.68+random()*.34),.014)
       if(r>.053)for(let j=0;j<4;j++){
         const x=u+r*(random()-.5)*2.48,y=v+r*(random()-.5)*2.87
         patch(w,[[x-r*.27,y],[x,y+r*.5],[x+r*.21,y-.13*r],[x+r*.06,y-.33*r]],stone,.016)
       }
     }
   }
 }
 bands(wallL,start,end,2.6,7.6)
 bands(wallR,start,end,12.6,7.6)
 bands(wallL,end,146.2,7.6,7.6)
 bands(wallR,end,146.2,7.6,7.6)
 bands(back,left,right,7.6,7.6)
 bands(wallR,132,start,2.6,2.6)
 bands(wallR,130.62,start,12.6,12.6)
 bands(hall,5.03,right,2.6,2.6)
 bands(footWall,mid,right,2.6,2.6)
 bands(footWall,5.03,left,2.6,2.6)
 bands(wallL,130.62,start,12.6,12.6)

 function fissure(w,path,r=.018,col=shadow){
   for(let i=1;i<path.length;i++){
     const [u,y]=path[i-1],[v,h]=path[i]
     const m=r*(1-(i-1)/path.length)/hypot(v-u,h-y)
     patch(w,[[u-(h-y)*m,y+(v-u)*m],[u+(h-y)*m,y-(v-u)*m],[v+.35*(h-y)*m,h-.35*(v-u)*m],[v-.35*(h-y)*m,h+.35*(v-u)*m]],col,.019,'iron')
   }
 }
 // Spalled left wall. Faceted lips meet the dark bed behind the bent steel.
 const scar=[[141.19,11.38],[141.53,11.18],[141.72,11.22],[142.07,11.03],[142.61,10.86],
   [142.57,10.61],[142.87,10.26],[142.43,10.39],[142.21,10.53],[141.94,10.55],[141.64,10.79],[141.37,10.98]]
 const core=[142.02,10.82]
 const rim=scar.map(p=>mix(core,p,.63+random()*.22))
 for(let i=0;i<scar.length;i++){
   const j=(i+1)%scar.length
   face([wallL(...rim[i],.024),wallL(...rim[j],.024),wallL(...core,.024)],mul(0x443b35,.56+random()*.74),'shell',sides)
   tri(wallL(...scar[i],.02),wallL(...scar[j],.02),wallL(...rim[i],.046),mul(stone,.38+random()*.55))
   tri(wallL(...rim[i],.046),wallL(...rim[j],.046),wallL(...scar[j],.02),mul(0x817668,.48+random()*.7))
   for(let t=0;t<4;t++){
     const [u,y]=mix(rim[i],rim[j],random()),r=.025+.062*random()
     const tip=wallL(u+.27*r,y-.4*r,.065+.028*random())
     const lip=[wallL(u-r,y+.28*r,.048),wallL(u+.28*r,y+r,.048),wallL(u+r,y-.1*r,.048),wallL(u,y-r,.048)]
     for(let j=0;j<4;j++)tri(lip[j],lip[(j+1)%4],tip,mul(stone,.17+.44*random()))
   }
 }
 fissure(wallL,[[141.25,11.31],[141.08,11.51],[141.12,11.61],[140.75,11.87],[140.59,11.84],[140.46,12.21]])
 fissure(wallL,[[142.68,10.38],[142.82,10.16],[142.72,9.94],[142.92,9.7],[142.93,9.42],[143.17,9.26],[143.18,9.04]])
 fissure(wallL,[[142.72,9.94],[142.56,9.88],[142.4,9.97],[142.34,9.93]],.011)
 fissure(wallR,[[144.69,11.63],[144.34,11.56],[144.11,11.21],[144.16,11.08],[143.95,10.82],[143.99,10.73],[143.71,10.47]],.012)
 fissure(back,[[10.85,8.97],[10.61,8.75],[10.68,8.64],[10.42,8.59],[10.36,8.27],[10.17,8.09],[10.18,7.94]])
 for(let i=0;i<3;i++){
   const u=141.59+.42*i,y=10.95-.18*i
   const rod=[[0,y,u],[.064,y+.18,u+.015],[.17,y+.33,u+.041],[.24+.04*i,y+.37+.04*i,u+.083]].map(([x,h,z])=>wallL(z,h,x))
   line(rod,.023,rust,'iron',6)
   for(let j=1;j<rod.length;j++){
     const a=rod[j-1],b=rod[j]
     for(const t of [.16,.5,.84])beam(mix(a,b,t),mix(a,b,t+.08),.026,0x5e301e,'iron',6)
   }
   patch(wallL,[[u-.037,y-.09],[u+.021,y-.1],[u+.01,y-.39-.43*random()]],0x95613f,.025)
 }

 // Continuous enamel handrails with returned ends and intermittent chips.
 // Sweep through the bends so the elbows don't show open cylinder ends.
 function rail(path){
   const rings=path.map((p,i)=>{
     const a=path[Math.max(i-1,0)],b=path[Math.min(i+1,path.length-1)]
     const [x,y,z]=b.map((v,j)=>v-a[j]),m=hypot(x,z),n=hypot(m,y)
     return Array.from({length:8},(_,j)=>{
       const t=PI*j/4,U=.055*cos(t),V=.055*sin(t)
       return [p[0]+(U*z-V*x*y/n)/m,p[1]+V*m/n,p[2]-(U*x+V*z*y/n)/m]
     })
   })
   for(let i=1;i<rings.length;i++){
     const p=rings[i-1],q=rings[i]
     for(let j=0;j<8;j++){
       const h=(j+1)%8
       face([p[j],p[h],q[h],q[j]],gold,'iron')
       const v=path[i].map((a,b)=>a-path[i-1][b]),length=hypot(...v)
       if(length<.3&&random()>.2)continue
       for(let l=0;l<length*.72;l++){
         const t=.05+.88*random(),s=Math.min(.16,(.009+.055*random())/length)
         const chip=(u,f)=>mix(mix(path[i-1],path[i],u),mix(mix(p[j],q[j],u),mix(p[h],q[h],u),f),1.052)
         face([chip(t-s,.42),chip(t,.1),chip(t+s,.34),chip(t+s*.35,.89)].reverse(),random()<.65?rust:0x8d7962,'iron')
       }
     }
   }
 }
 for(let side=0;side<2;side++){
   const sign=side?-1:1,x=side?right:left,foot=side?12.6:2.6
   const grade=z=>foot+sign*.625*(z-start)
   const toWall=(z,d)=>{
     const h=grade(z)+1
     beam([x,h,z],[x+sign*.056,h,z],.118,rust,'iron',10,true)
     beam([x+sign*.054,h,z],[x+sign*.074,h,z],.093,0xa5793f,'iron',10,true)
     return [[x,h,z],[x+sign*.115,h,z],[x+sign*.174,h,z+.034*d],[x+sign*.2,h,z+.096*d]]
   }
   rail([...toWall(start,1),...toWall(end,-1).reverse()])
   for(let n=0;n<25;n++){
     const z=start+n*.32,h=foot+(side?-n-1:n)*.2
     const outer=(side?z+.32:z),u=side?mid:left
     const p=outer+sign*.024
     const strip=(a,b,d,c)=>face([[a,h+d,p+.026],[b,h+d,p+.026],[b,h+d,p-.026],[a,h+d,p-.026]],c,'iron')
     const edge=mul(gold,.69+.29*random())
     strip(u+.047,u+2.303,.007,edge)
     if(n>0){
       const zEdge=outer-sign*.008
       const a=u+.047,b=u+2.303
       const lip=[[a,h-.023,zEdge],[b,h-.023,zEdge],[b,h+.007,zEdge],[a,h+.007,zEdge]]
       face(side?lip:lip.reverse(),mul(edge,.83),'iron')
     }
     for(let j=0;j<2;j++){
       const a=u+.06+random()*2.16
       strip(a,a+.013+random()**4*.06,.01,0x99816b)
     }
     if(n%6===2){
       const y=grade(z+.16)+.89
       line([[x,y,z+.16],[x+sign*.2,y,z+.16],[x+sign*.2,y+.12,z+.16]],.027,iron)
     }
   }
 }
 for(let i=0;i<=25;i++){
   const z=start+.32*i
   beam([mid,2.58+.2*i,z],[mid,13.59-.2*i,z],.052,0x164457,'iron',5)
   if(i%3===0)beam([mid,2.59+.2*i,z],[mid,2.69+.2*i,z],.058,rust,'iron',5)
 }
 rail([[mid,3.6,start],[mid-.114,3.6,start+.012],[mid-.15,3.64,start+.082],
   [mid-.15,8.52,end-.13],[mid-.13,8.57,end-.036],[mid-.07,8.6,end+.008],[mid,8.6,end+.024],
   [mid+.07,8.6,end+.008],[mid+.13,8.63,end-.036],[mid+.15,8.68,end-.13],
   [mid+.15,13.56,start+.082],[mid+.114,13.6,start+.012],[mid,13.6,start]])
 for(let i=1;i<=4;i++){
   const z=start+1.6*i
   for(const s of [-1,1]){
     const y=8.51+s*(5-i)
     line([[mid,y,z],[mid+s*.15,y,z],[mid+s*.15,y+.08,z]],.023,iron)
   }
 }
 // Shattered light in the shaft and dead recessed luminaires.
 function fixture(x,y,z,w,broken=false){
   const a=x-w*.5,b=x+w*.5
   slab(a,b,y-.15,y+.15,z,z+.076,iron,'iron')
   slab(a+.043,b-.043,y-.107,y+.107,z+.076,z+.091,broken?0x131920:0x70716a,'iron')
   if(broken){
     for(let j=0;j<12;j++){
       const u=a+.05+j*(w-.1)/12,h=y+(j%3?.102:-.102)
       tri([u,h,z+.099],[u+.106,h,z+.099],[u+.055,h+(y-h)*random()*1.48,z+.104],0x8a877d)
     }
     line([[x+.24,y+.086,z+.1],[x+.19,y-.041,z+.112],[x+.21,y-.07,z+.113]],.012,rust)
   }
 }
 fixture(8.39,11.99,start-.32,1.72)
 slab(7.49,9.29,11.83,12.21,start-.37,start-.32,0x887967)
 fixture(8.39,8.94,132,1.65,true)
 fixture(8.73,4.2,132,1.22)
 for(const [y,z] of [[12.57,145.05],[16.6,133.67]]){
   slab(8.32,10.74,y-.084,y,z,z+.29,iron,'iron')
   slab(8.38,10.68,y-.09,y-.084,z+.049,z+.241,0x515655,'iron')
 }

 // Folded leaf pairs on tapering, wandering stems. The upper parapet
 // and the damp corner collect the longest trails.
 const parapet=(u,y,d=0)=>[u,y,start+d]
 function vine(w,u,h,length,size=1){
   const count=Math.ceil(length/(.115*size))
   let p=w(u,h,.038)
   const phase=random()*6
   for(let i=1;i<=count;i++){
     const t=i/count,r=size*(.125-.035*t)*(.75+random()*.55)
     const x=u+.06*sin(i*.69+phase),y=h-t*length
     const q=w(x,y,.047+.026*sin(phase+i*.46))
     beam(p,q,.009-.005*t,0x626027,'iron',3)
     for(const side of [-1,1]){
       if(random()<.19&&i<count)continue
       const base=mix(p,q,random()*.66)
       const shoulder=w(x+side*r*.16,y-r*.48,.105),tip=w(x+side*r*(.5+random()*.4),y-r*1.43,.12)
       const outer=w(x+side*r*1.06,y-r*.05,.096),crest=w(x+side*r*.8,y+r*.39,.087)
       const joint=w(x+side*r*.54,y-r*.23,.154)
       const c=mul(random()<.33?0xa9ae32:0x7c8b26,.67+.64*random())
       tri(base,crest,joint,c)
       tri(crest,outer,joint,c)
       tri(outer,tip,joint,mul(c,.77))
       tri(base,joint,shoulder,mul(c,.63))
       tri(shoulder,joint,tip,mul(c,.72))
     }
     p=q
   }
 }
 for(let i=0;i<14;i++)vine(parapet,7.29+i*.154,13.98,.23+random()**2*1.31)
 for(const [u,h,d] of [[137.02,16.61,7.54],[137.26,16.6,5.9],[136.84,16.59,4.22],[141.18,14.7,2.15],[141.3,14.7,1.3]])vine(wallL,u,h,d)
 for(const [u,h,d] of [[139.66,16.59,4.43],[143.5,13.69,5.58],[143.24,13.7,3.53],[143.8,12.59,1.4],[142.43,13.7,2.18]])vine(wallR,u,h,d,.96)
 vine(back,7.56,12.61,2.12)
 vine(back,7.81,12.61,1.07)
 vine(back,11.01,12.6,.86)
 function grass(x,y,z,s){
   for(let j=0;j<11;j++){
     const t=random()*6.28,h=s*(.36+random()*.82),w=.052*s
     const a=x+sin(t)*s*.18,b=z+cos(t)*s*.18
     tri([a+w*cos(t),y,b-w*sin(t)],[a-w*cos(t),y,b+w*sin(t)],
       [a+sin(t)*h*.53,y+h,b+cos(t)*h*.53],mul(j%4?0x8e922d:0xc1983a,.67+.66*random()))
   }
 }
 for(let i=0;i<25;i++){
   if(random()<.6)grass(right-.091,12.4-i*.2,start+(i+.34)*.32,.09+random()*.13)
   if(random()<.35)grass(left+.088,2.6+i*.2,start+(i+.66)*.32,.08+random()*.118)
 }
 for(let i=0;i<12;i++){
   const t=random()*2.41
   grass(i%3?right-.1:left+.11,7.6,end+.07+t,.12+random()*.16)
 }
 grass(8.64,7.6,145.07,.103)
 for(let j=0;j<25;j++){
   const x=(j<14?right-.11-random()*.35:left+.13+random()*.45),z=end+.09+random()**2*1.02
   const r=.026+random()**2*.094
   const edge=Array.from({length:6},(_,i)=>[x+r*sin(i*PI/3),7.599,z+r*cos(i*PI/3)])
   for(let i=0;i<6;i++)face([edge[i],edge[(i+1)%6],[x+.17*r,7.6+r*(j%3?.65:1.11),z-.23*r]],mul(stone,.43+.54*random()),'shell')
 }
 // A few fallen leaves blown down from the court.
 for(const [x,y,z] of [[8.1,7.6,143.91],[10.78,7.6,144.41],[11.21,7.6,144.8],[10.27,7.6,143.52],[9.23,7.6,145.84],[10.14,12.6,134.89],[11.43,12.4,135.77]]){
   const angle=random()*PI*2,r=.072+random()*.054
   const pt=(a,s)=>[x+sin(a+angle)*r*s,y+.012,z+cos(a+angle)*r*s]
   for(let i=-2;i<=2;i++){
     const t=.86*i
     face([[x,y+.024,z],pt(t-.43,.31),pt(t,1-.09*Math.abs(i)),pt(t+.43,.31)],i%2?0xcb3820:0xe25026,'iron')
   }
   beam([x,y+.021,z],pt(PI,.76),.004,0x904129)
 }
}
