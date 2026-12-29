// The socket and the open nozzle share a rim. Only one carries the dock ram.
export function stern({T,armor,cyl,glow},strip,base,axis){
 const {plate,mantle,hull,iron,joint,seal,trim,bronze,wine,light,white}=armor
 const tau=2*Math.PI
 for(const side of [-1,1]){
   const v=(x,y,z)=>new T.Vector3(x,y,side*z)
   // Each blade pinches to a central point, leaving the engines visible
   // from below. Cross sections give X, lower and upper Y, and half-width.
   function blade(rows,metals=[joint,hull,trim,iron,bronze,plate,mantle]){
     const profile=([x,b,t,w])=>{
       const p=(y,z)=>v(x,b+(t-b)*y,w*z)
       return [p(0,0),p(.09,.73),p(.3,.98),p(.37,1),p(.53,1),
         p(.6,.98),p(.85,.64),p(1,0)]
     }
     const sections=rows.map(profile)
     for(let j=1;j<sections.length;j++){
       const a=sections[j-1],b=sections[j]
       metals.forEach((m,i)=>strip(a[i],b[i],b[i+1],a[i+1],m))
     }
     for(const s of [sections[0],sections.at(-1)]){
       for(let i=0;i<3;i++)strip(s[i],s[i+1],s[6-i],s[7-i],iron)
     }
   }
   blade([[-19.92,9.77,9.83,.09],[-15.16,9.53,10.62,2.87],
     [-12.1,9.07,10.91,3.18],[-9.38,8.76,10.39,2.26],[-7.55,8.81,10.14,1.68]])
   blade([[-19.42,5.145,5.21,.115],[-15,4.8,5.63,2.91],
     [-12.3,5.19,6.45,3.22],[-9.66,5.58,6.73,1.74]])
   blade([[-14.27,5.44,9.69,.13],[-13.25,4.92,9.87,.32],[-12.13,4.9,9.9,1.5]],
     [hull,seal,iron,joint,iron,seal,hull])

   // A continuous folded cowl carries the chines of the wings over and
   // under the exhausts. Each station goes from the roof to the keel.
   const aft=[[-18.81,9.63,0],[-15.86,9.8,3.45],[-13.52,8.69,4.48],
     [-12.87,7.82,4.69],[-13.64,6.27,4.43],[-14.95,5.22,3.42],[-17.24,5.12,0]]
   const heel=[[-14.6,10.68,0],[-13.05,10.24,3.36],[-11.24,8.76,4.22],
     [-10.31,7.84,4.16],[-11.19,6.07,4.21],[-12.3,5.10,3.4],[-14.72,4.83,0]]
   const rootEdge=[[-9,10.34,0],[-8.23,9.8,2.43],[-7.62,9.13,2.84],
     [-6.64,7.69,3.13],[-7.6,5.54,3.84],[-8.11,5.4,3.48],[-10.29,5.56,0]]
   const rimEdge=aft.map(p=>v(...p)),hip=heel.map(p=>v(...p)),end=rootEdge.map(p=>v(...p))
   const inner=rimEdge.map((p,i)=>v(p.x+.15,p.y+(7.59-p.y)*.042,aft[i][2]*.977))
   const recess=inner.map((p,i)=>p.clone().lerp(v(-10.32,7.59,aft[i][2]*.83),.12))
   const lining=recess.map((p,i)=>v(-11.4,p.y+(7.59-p.y)*.28,aft[i][2]*.76))
   for(let i=0;i<rimEdge.length-1;i++){
     const band=(a,b,m)=>strip(a[i],a[i+1],b[i+1],b[i],m)
     band(lining,recess,seal)
     band(recess,inner,joint)
     band(inner,rimEdge,i===0||i===5?iron:trim)
     band(rimEdge,hip,[plate,hull,wine,mantle,hull,plate][i])
     band(hip,end,[hull,mantle,joint,hull,mantle,joint][i])
   }

   // Rotate each exhaust face toward its own side of the ship. Behind the
   // flange the cowling runs forward parallel to the keel, into the wing root.
   const rim=(depth,r,a)=>{
     const u=Math.cos(a)*r
     return v(base.x+axis.x*depth+axis.z*u,base.y+Math.sin(a)*r,base.z+axis.z*depth-axis.x*u)
   }
   const circle=(d,r)=>a=>rim(d,r,a)
   const barrel=(x,h,z,ry,rz)=>a=>v(x,h+ry*Math.sin(a),z+rz*Math.cos(a))
   function belt(a,b,m,count=32){
     for(let i=0;i<count;i++){
       const lo=i*tau/count,hi=(i+1)*tau/count
       strip(a(lo),a(hi),b(hi),b(lo),m)
     }
   }
   const root=barrel(-12.24,7.55,2.12,2.18,2.08)
   const shoulder=barrel(-10.41,7.76,1.93,2.15,1.76)
   belt(root,shoulder,mantle,16)
   belt(shoulder,barrel(-7.42,7.82,1.02,1.73,.85),hull,16)
   belt(circle(-.28,1.96),root,hull,16)
   // Raised individual heat shields and a recessed dark joint between them.
   for(let i=0;i<16;i++){
     const lo=(i+.044)*tau/16,hi=(i+.956)*tau/16
     const shell=(a,r)=>v(-12.14,7.55+(2.18+r)*Math.sin(a),2.12+(2.08+r)*Math.cos(a))
     const shield=a=>[rim(-.12,1.94,a),rim(-.21,2.055,a),shell(a,.054),shell(a,-.04)]
     const p=shield(lo),q=shield(hi)
     for(let j=0;j<3;j++){
       strip(p[j],q[j],q[j+1],p[j+1],j===0?iron:j===2?bronze:i%4===0?plate:mantle)
     }
     strip(...p,joint);strip(...q,joint)
   }
   // A continuous annulus and inset fasteners surround the hot inner lip.
   const profile=[[-.3,1.96],[.08,1.96],[.08,1.83],[.18,1.72],[.25,1.61],
     [.25,1.48],[.3,1.48],[.3,1.39],[.32,1.39],[.32,1.32],[.34,1.32],[.34,1.225]]
   const metals=[joint,iron,mantle,iron,seal,bronze,trim,bronze,iron,light,light]
   metals.forEach((m,i)=>belt(circle(...profile[i]),circle(...profile[i+1]),m))
   for(let i=0;i<16;i++){
     const t=(i+.5)*tau/16,a=rim(.375,1.43,t)
     cyl(rim(.255,1.43,t).toArray(),a.toArray(),.097,i%4===0?white:bronze,6)
     if(i%4===0)glow(...a.toArray(),0xff8020,.72,.52)
   }
   if(side===1)continue
   // The unoccupied side shows the tapering throat, vanes and inner hub.
   belt(circle(.34,1.225),circle(-.38,.96),seal)
   belt(circle(-.38,.96),circle(-.44,.86),light)
   belt(circle(-.44,.86),circle(-.72,.6),bronze)
   const hub=(a,b,r,m)=>cyl(rim(a,0,0).toArray(),rim(b,0,0).toArray(),r,m,24)
   hub(-.84,-.69,.76,seal)
   hub(-.72,-.32,.455,iron)
   hub(-.34,-.27,.384,joint)
   hub(-.28,-.24,.245,bronze)
   hub(-.25,-.2,.17,seal)
   for(let i=0;i<16;i++){
     const t=i*tau/16
     strip(rim(-.52,.42,t),rim(-.32,.43,t+.23),rim(.10,1.17,t+.68),rim(-.46,.99,t+.33),hull)
     strip(rim(-.32,.43,t+.23),rim(.10,1.17,t+.68),rim(.11,1.17,t+.74),rim(-.35,.43,t+.30),iron)
   }
   glow(...rim(-.16,0,0).toArray(),0xff6820,1.56,.44)
 }
}
