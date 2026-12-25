// The half shutters mate at x = -1.5. Everything on one shutter moves in
// a single mesh, including both faces, the iris and its exposed cut edge.
export function gatePanels(kit,z,halfWidth,height,id){
 const {group,face,slab,mul}=kit
 const ink=0x10181f,body=0x2d363d,steel=0x53616a,red=0xd74e2c
 const brass=0xd69548,shine=0xffcf77
 const {PI,sin,cos}=Math
 for(const side of [-1,1]){
   group(id+(side===-1?'L':'R'))
   const x=u=>-1.5+side*u*halfWidth
   slab(Math.min(x(0),x(1)),Math.max(x(0),x(1)),1.4,1.4+height,z-.17,z+.17,body,'iron')
   for(const front of [-1,1]){
     const exposed=id==='court'&&front<0
     const p=(u,v,d)=>[x(u),1.4+v*height,z+front*d]
     const skin=(q,c)=>face(side*front>0?q:q.reverse(),c,'iron')
     const flat=(q,d,c)=>skin(q.map(([u,v])=>p(u,v,d)),c)
     const rect=(l,r,b,t,d,c)=>flat([[l,b],[r,b],[r,t],[l,t]],d,c)
     let seed=(side+7)*1043+front*87+Math.round(height*100)
     const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
     // Parallel returns around the throat, including a fine line along
     // the inside edge of each leaf that stays visible as the doors part.
     rect(0,.058,0,1,.171,ink)
     rect(.013,.024,.031,.969,.173,brass)
     rect(.831,.974,.013,.987,.171,ink)
     rect(.86,.95,.03,.97,.173,steel)
     rect(.86,.877,.03,.97,.175,0x938574)
     rect(.888,.927,.044,.956,.175,body)
     for(let i=0;i<12;i++){
       const y=.416+i*.014
       rect(.862,.946,y,y+.006,.178,i%4===1?brass:ink)
     }
     flat([[.49,.424],[.8,.369],[.8,.631],[.49,.576]],.172,ink)
     for(let i=0;i<5;i++){
       const u=.52+i*.056,v=.071+.009*i
       rect(u,u+.027,.5-v,.5+v,.174,steel)
       rect(u,u+.027,.495,.505,.176,brass)
     }
     for(const top of [-1,1]){
       // Align the lower and upper enamel bands on a long sloped reveal.
       const paint=(q,d,c)=>{
         const pts=q.map(([u,v])=>[u,.5+top*(v-.5)])
         flat(top>0?pts:pts.reverse(),d,c)
       }
       const plate=[[.05,.653],[.705,.815],[.832,.882],[.832,.987],[.05,.987]]
       const centre=[.43,.898]
       const bevel=plate.map(([u,v])=>[u+(centre[0]-u)*.052,v+(centre[1]-v)*.062])
       for(let j=0;j<plate.length;j++){
         const k=(j+1)%plate.length
         const pt=([u,v],d)=>p(u,.5+top*(v-.5),d)
         const q=[pt(plate[j],.171),pt(plate[k],.171),pt(bevel[k],.193),pt(bevel[j],.193)]
         skin(top>0?q:q.reverse(),[ink,0x252930,0x817263,0xadb0a2,ink][j])
       }
       paint(bevel,.193,steel)
       paint([[.075,.684],[.694,.837],[.804,.896],[.804,.951],[.073,.771]],.195,exposed?0xb04e33:red)
       paint([[.075,.684],[.694,.837],[.688,.845],[.075,.693]],.197,0x8c3627)
       paint([[.694,.837],[.804,.896],[.804,.907],[.688,.845]],.197,0x8c3627)
       paint([[.079,.795],[.71,.951],[.542,.951],[.079,.836]],.195,body)
       paint([[.078,.814],[.63,.95],[.595,.95],[.078,.822]],.197,brass)
       paint([[.078,.856],[.449,.949],[.078,.949]],.195,0x22292e)
       for(let i=0;i<5;i++){
         const a=.101+i*.047
         paint([[a,.875+.012*i],[a+.019,.88+.012*i],[a+.044,.939],[a+.023,.939]],.197,0x636a6a)
       }
       for(let i=0;i<26;i++){
         const u=.09+rnd()*.58,v=.684+(u-.075)*.247+(i%3?rnd()**3*.023:rnd()*.075)
         const w=.004+rnd()**3*.024
         paint([[u-w,v-w*.38],[u+w,v+w*.22],[u,v+w*.57]],.199,i%3?0x964430:0xc9a476)
       }
       // Salt has lifted the lower bands where the doors retract through
       // the wet threshold. The abraded edge moves with its own shutter.
       if(exposed){
         for(let i=0;i<(top<0?34:12);i++){
           const u=.09+rnd()*.67,v=.77+.25*(u-.075)-rnd()*.025
           const w=.008+.045*rnd()**2,h=.002+w*.41
           paint([[u-w,v-h*.38],[u-w*.21,v-h],[u+w*.33,v-h*.05],
             [u+w,v+h],[u,v+h*.42]],.201+i*.00029,i%3?0x595549:0x282e30)
         }
         if(top<0)for(let j=0;j<8;j++){
           const u=.147+j*.082
           paint([[u,.95],[u+.012,.875+.064*rnd()],[u+.028,.969],[u+.045,.979]],.211,0x70432e)
         }
       }
       paint([[.072,.624],[.706,.78],[.704,.804],[.072,.648]],.174,ink)
       paint([[.706,.78],[.814,.84],[.814,.866],[.704,.804]],.174,ink)
       paint([[.072,.633],[.708,.79],[.708,.796],[.072,.639]],.176,brass)
       paint([[.708,.79],[.814,.849],[.814,.855],[.708,.796]],.176,brass)
       // Sunken hexagonal bolts on the side rail and toe plate.
       for(const [u,v] of [[.904,.921],[.904,.641],[.779,.965],[.104,.965]]){
         for(const [r,d,c] of [[.018,.201,ink],[.012,.203,0xad9982]]){
           paint(Array.from({length:6},(_,k)=>[u+r*cos(k*PI/3),v+r*sin(k*PI/3)*halfWidth/height]),d,c)
         }
       }
     }
     // The collar is a turned section. Its internal lip slopes away
     // from the light, with the iris sitting below the raised gold rim.
     const point=(i,r,d)=>{
       const a=PI*(i/16-.5)
       return p(.007+.448*r*cos(a),.5+.448*r*sin(a)*halfWidth/height,d)
     }
     const rings=[[1,.17],[.953,.195,ink],[.90,.207,brass],[.833,.206,0x795332],
       [.775,.205,ink],[.749,.214,shine],[.699,.214,brass],[.645,.185,0x3e332b],
       [.565,.185,ink],[.32,.187,steel],[.262,.202,brass],[.188,.207,0x593f29]]
     for(let i=0;i<16;i++){
       const a=PI*(i+.5)/16
       const light=.87-.38*cos(a*2)+.22*sin(3*a+.45*side)
       for(let j=1;j<rings.length;j++){
         const [outer,d0]=rings[j-1],[r,d,c]=rings[j]
         const q=[point(i,outer,d0),point(i+1,outer,d0),point(i+1,r,d),point(i,r,d)]
         const oxide=exposed&&j<8&&(i===3||i===4&&side<0||i===10&&j%3===1)
         skin(q,mul(oxide?0x47635b:c,j===9?(i%2?.51:1.04):light))
       }
       if(i%2===0){
         skin([point(i+.36,.94,.21),point(i+.64,.94,.21),point(i+.64,.835,.21),point(i+.36,.835,.21)],ink)
         skin([point(i,.57,.191),point(i+.23,.57,.191),point(i+1.34,.314,.192)],ink)
       }
       skin([point(i,.188,.207),point(i+1,.188,.207),point(0,0,.219)],mul(0xffb247,light))
     }
     for(const i of [0,16]){
       for(let j=1;j<rings.length;j++){
         const [a,u]=rings[j-1],[b,v]=rings[j]
         const q=[point(i,a,u),point(i,b,v),point(i,b,.17),point(i,a,.17)]
         if(j===1)q.pop()
         skin(i===0?q:q.reverse(),ink)
       }
       const end=[point(i,.188,.207),point(i,0,.219),point(i,0,.17),point(i,.188,.17)]
       skin(i===0?end:end.reverse(),ink)
     }
   }
 }
}
