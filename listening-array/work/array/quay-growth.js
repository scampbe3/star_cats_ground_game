// Roots collect at seams in the concrete. Use independent ivy seeds so
// extending this quay never rearranges the gardens on the opposite bank.
export function quayGrowth(kit,ivy){
 const {face,mul}=kit,{cos,sin}=Math
 let site=337452,seed=14027
 const random=()=>((seed=Math.imul(seed,16807)>>>0)/4294967296)
 function fall(x,y,z,w,h,axis='x',facing=1,creep=false){
   site+=571
   ivy.push([x,y,z,w,h,axis,0,facing,{seed:site,creep,shade:.5+(site%23)/95+(y>12?.12:0)}])
 }
 // The split in the roof exposes the switchback to rain. Leave the
 // stair entrance and open gallery bays visible through the longer drops.
 for(const [x,y,w,h] of [
   [-184.78,13.6,3.59,5.08],[-182.26,13.6,1.14,2.23],[-187.74,8.8,1.37,3.36],
   [-162.49,18.4,3.28,6.62],[-160.64,18.4,.98,3.05],[-153.68,18.4,2.65,3.45],
   [-158.55,13.6,1.74,4.19],[-155.04,8.8,2.81,2.72],[-151.17,8.8,.95,1.4],
   [-146.37,13.6,3.55,7.69],[-144.13,13.6,1.27,3.74],[-141.98,8.8,1.45,3.36],
   [-138.44,18.4,2.74,5.64],[-134.95,8.8,2.13,2.46]
 ])fall(x,y-.03,-286.95,w,h)
 fall(-174.02,8.77,-284.2,2.86,3.8)
 fall(-166.23,8.77,-284.2,1.68,2.22)
 fall(-184.1,6.38,-283.32,1.72,2.19,'z',-1)
 fall(-165.04,13.57,-291.23,3.95,4.17,'z',-1)
 for(const [x,y,h] of [[-181,10.1,3.58],[-157,13.94,7.18],[-149,7.46,3.21],[-141,16.36,4.92]]){
   fall(x,y,-286.76,.93,h,'x',1,true)
 }
 // Shutter balcony and ruined frames. Keep the white entrance lamp
 // clear and break the silhouette at different heights above the water.
 fall(-139.85,9.17,-278.06,2.84,4.36,'z',-1)
 fall(-139.85,9.17,-266.29,3.78,4.8,'z',-1)
 fall(-139.85,9.17,-269.18,1.32,2.22,'z',-1)
 fall(-138.44,9.17,-262.98,2.39,3.88)
 fall(-132.68,14.81,-265.59,3.04,4.29,'z',-1)
 fall(-132.68,14.81,-277.64,2.49,5.76,'z',-1)
 fall(-186.08,20.1,-276.81,4.61,6.43,'z',1)
 fall(-188.32,20.1,-265.36,2.93,4.61,'z',-1)
 fall(-186.08,20.1,-262.97,2.48,3.35,'z',1)
 fall(-186.53,11.76,-280,.98,5.76,'z',1,true)
 fall(-187.2,8.56,-261.71,1.01,4.43,'x',-1,true)
 fall(-151.83,13.51,-257.18,4.47,5.88)
 fall(-149.19,13.51,-258.92,2.72,6.59,'x',-1)
 fall(-145.76,13.51,-258.92,1.49,3.29,'x',-1)
 fall(-136.82,13.51,-257.18,3.36,4.13)
 fall(-150,7.91,-258.81,.99,3.67,'x',-1,true)
 // Sea-facing ledges visible from Lantern Court and the hanging route.
 for(const [x,w,h] of [[-186.15,5.42,5.91],[-181.86,1.8,2.5],[-171.81,1.76,2.12],
   [-164.47,3.36,5.49],[-161.99,1.26,3.44],[-150.28,4.73,8.53],
   [-146.31,1.91,4.76],[-138.63,3.78,3.54],[-134.63,2.22,6.1]]){
   fall(x,3.98,-255.98,w,h)
 }
 for(const [z,w,h] of [[-279.18,4.8,6.33],[-270.46,2.72,5.03],[-261.89,3.6,3.47]])
   fall(-190.03,3.98,z,w,h,'z',-1)

 // Low mats cling to paving joints. Each tuft has an outer fan of
 // salt-browned blades around the new shoots. All use the deck batch.
 function moss(x,y,z,w,d){
   const n=7+Math.floor(random()*4),center=[x,y+.025,z]
   const ring=[]
   for(let j=0;j<n;j++){
     const angle=(j+random()*.42)*6.283/n,r=.53+.55*random()
     ring.push([x+w*cos(angle)*r,y+.012,z+d*sin(angle)*r])
   }
   for(let j=0;j<n;j++)
     face([center,ring[(j+1)%n],ring[j]],mul(0x687032,.42+random()*.35))
 }
 function fan(x,y,z,h){
   const phase=random()*6.283
   for(let i=0;i<7;i++){
     const a=phase+i*2.4,l=h*(.64+random()*.57)
     const lean=(i<3?.25:.56)+random()*.35,w=l*(.043+.062*random())
     const point=(u,v,b)=>[x+cos(a)*u-sin(a)*b,y+v,z+sin(a)*u+cos(a)*b]
     const root=point(0,-.026,0),m=l*lean*.31
     const left=point(m,l*.56,-w),right=point(m,l*.56,w)
     const tip=point(l*lean,l*(1.22-lean*.63),0)
     const c=[0x899537,0xafb64b,0x6d8832,0x869637,0x5a792c,0xbca449,0x72802d][i]
     face([root,left,right],mul(c,.62),'shell',[[0,1,2],[2,1,0]])
     face([left,tip,right],c,'shell',[[0,1,2],[2,1,0]])
   }
 }
 function patch(x,z,w,d,h,y=4){
   moss(x,y,z,w,d)
   const count=3+Math.floor(w+d)
   for(let i=0;i<count;i++){
     const u=random()*1.86-.93,v=(random()*2-1)*(1-u*u)
     const a=x+u*w,b=z+v*d
     if(i%2===0)moss(a,y+.006,b,w*.33,d*.5)
     fan(a,y,b,h*(.36+.65*random())*(1-.49*u*u))
   }
 }
 for(const p of [
   [-187.81,-282.94,1.38,.81,.97],[-186.51,-278.85,.95,.86,.86],
   [-189.12,-271.81,.62,2.53,.86],[-188.77,-263.03,.82,2.28,1.04],
   [-186.91,-259.61,1.62,.58,.66],[-181.69,-256.65,2.64,.42,.59],
   [-164.43,-256.83,2.22,.59,.74],[-150.64,-257.68,2.16,.83,.89],
   [-148.88,-258.8,1.08,.62,.68],[-138.06,-256.73,2.7,.46,.45],
   [-134.72,-258.32,1.37,.87,.89],[-138.67,-264.85,1.19,1.38,1.15],
   [-132.88,-271.69,.58,3.28,.78],[-139.48,-278.36,1.14,1.32,.92],
   [-144.92,-276.53,2.52,.53,.52],[-150.28,-271.48,1.78,.45,.62],
   [-135.37,-286.26,1.84,.74,.73],[-141.56,-286.14,2.15,.96,1.01],
   [-149.27,-286.14,1.45,.81,.65],[-156.48,-286.04,2.23,.94,1.11],
   [-164.62,-286.04,1.64,.83,.78],[-168.83,-297.29,2.42,.69,.68],
   [-178.87,-287.39,2.04,.51,.68],[-182.77,-282.53,.77,.58,.47,6.4],
   [-174.27,-284.97,1.04,.51,.5,8.8],[-155.7,-287.54,1.55,.43,.56,8.8],
   [-138.7,-266.32,.66,1.47,.51,9.2],[-136.19,-278.99,2.29,.48,.44,9.2]
 ])patch(...p)
}
