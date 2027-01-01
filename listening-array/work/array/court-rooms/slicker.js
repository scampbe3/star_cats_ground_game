// Local to the peg, with positive Z facing out into the passage.
export function slicker({face,rod,line,mul}){
 const ochre=0xd99122,sun=0xf7b632,shade=0x95511e,lining=0x473126
 const tape=0xf0daa2,stud=0x332e28,indigo=0x31515b
 const {cos,sin,PI}=Math
 function join(a,b,c){
   for(let i=0;i<a.length;i++){
     const j=(i+1)%a.length
     face([a[i],a[j],b[j],b[i]],typeof c==='function'?c(i):c)
   }
 }
 // The pleats gather at the hanging loop. Carry the same ridges all
 // the way through the belt stripe and around the heavy rolled hem.
 const folds=[[-1,0],[-.89,.63],[-.69,.91],[-.56,.64],[-.39,.94],[-.11,1],
   [-.075,1.08],[.075,1.09],[.115,.98],[.46,.85],[.61,1],[.78,.76],
   [1,.04],[.81,-.73],[.14,-1],[-.29,-.88],[-.8,-.71]]
 const rows=[
   [.77,.285,.119,-.038,.19,.046],[.795,.29,.124,-.037,.19,.046],
   [1.073,.254,.126,.002,.199,.025],[1.157,.263,.125,.009,.19,.023],
   [1.219,.261,.125,.006,.191,.023],[1.286,.232,.116,-.007,.186,.034],
   [1.395,.254,.125,-.011,.196,.012],[1.62,.237,.134,-.012,.202,.018],
   [1.766,.246,.126,-.019,.205,.014],[1.922,.104,.076,0,.211,.008]
 ].map(([y,w,d,c,z,wave])=>folds.map(([u,v],i)=>[
   c+w*u,y+wave*(.65*sin(i*1.42)+.6*u)-(y>1.7?.072*u*u:0),z+v*d
 ]))
 for(let j=1;j<rows.length;j++)join(rows[j-1],rows[j],i=>{
   const c=i===6?shade:i===5?sun:i===7?lining:j===4?tape:j===1?shade:ochre
   return mul(c,.93+.09*sin(i*7.71+j*.67))
 })
 // Tuck the lining up inside the hem so it reads hollow from below.
 const hem=rows[0].map(([x,y,z])=>[x*.91,y+.09,.19+(z-.19)*.89])
 join(hem,rows[0],shade)
 for(let i=0;i<hem.length;i++)face([hem[(i+1)%hem.length],hem[i],[-.02,.87,.19]],lining)
 for(const j of [1,2,4,6,7,8]){
   const [x,y,z]=rows[j][7],u=(x+rows[j][6][0])*.5
   rod([u,y,z-.009],[u,y,z+.007],.014,stud,6)
 }
 // Short abrasions on the crests nearest the hem, following each fold.
 for(const [i,j,u,v,w] of [[4,1,.18,.14,.54],[4,1,.14,.21,.27],
    [8,1,.24,.37,.33],[8,1,.5,.34,.19],[8,3,.11,.38,.28],[4,6,.57,.29,.22]]){
   const a=rows[j][i],b=rows[j][i+1],d=rows[j+1][i]
   const mark=(s,t)=>a.map((p,k)=>p+s*(b[k]-p)+t*(d[k]-p)+(k===2?.003:0))
   face([mark(u,v),mark(u+w*.42,v-.014),mark(u+w,v+.054),mark(u+w*.37,v+.019)],j===3?ochre:sun)
 }
 // A patched breast pocket with a folded flap and two faded chevrons.
 const patch=(x,y,z)=>[x,y,.346-(x-.018)*.152+z]
 const badge=(pts,z,c)=>face(pts.map(([x,y])=>patch(x,y,z)),c)
 badge([[.031,1.425],[.128,1.414],[.149,1.545],[.044,1.557]],0,0x784320)
 badge([[.038,1.436],[.124,1.428],[.143,1.543],[.05,1.551]],.002,indigo)
 for(const y of [1.447,1.473])badge([[.06,y],[.091,y+.011],[.113,y-.005],[.116,y+.009],[.092,y+.026],[.062,y+.014]],.003,tape)
 badge([[.04,1.521],[.09,1.505],[.149,1.514],[.152,1.548],[.044,1.56]],.007,sun)
 // An empty sleeve collapses into an oval at the wrist. The left one
 // hangs long while the right cuff rests against the front of the coat.
 for(const side of [-1,1]){
   const right=side>0
   let prev
   for(const [h,x,z,w,d,c] of [
     [.975,right?.225:.333,right?.314:.209,.075,.05,lining],
     [1.035,right?.239:.331,right?.31:.212,.084,.056,shade],
     [1.054,right?.234:.338,right?.312:.223,.097,.073,sun],
     [1.239,.315,.242,.088,.082,ochre],
     [1.306,.317,.215,.082,.072,shade],
     [1.338,.329,.207,.108,.086,ochre],
     [1.402,.305,.21,.091,.082,ochre],
     [1.476,.307,.211,.098,.093,ochre],
     [1.543,.291,.213,.101,.094,tape],
     [1.684,.255,.206,.099,.086,ochre],
     [1.756,.207,.207,.078,.077,sun],
     [1.836,.123,.21,.045,.056,ochre]
   ]){
     const ring=Array.from({length:8},(_,i)=>{
       const a=i*PI/4,u=-cos(a),v=sin(a)
       const rise=h>1.6?-.057:h<1.2&&right?.028:-.013
       return [x*side+w*u,h+rise*side*u+.011*sin(i*3.1+h*11)+(right&&h<1.25?.04:0),z+d*v]
     })
     if(prev)join(prev,ring,c)
     else face([...ring].reverse(),lining)
     prev=ring
   }
   face(prev,shade)
 }
 // Hood slumped forward, rolled rim curling back down into the dark lining.
 let prev
 for(const [h,w,d,x,z,dip,c] of [
   [1.728,.092,.06,-.025,.247,.072,shade],
   [1.814,.19,.116,-.027,.27,.082,ochre],
   [1.889,.178,.098,-.03,.251,.069,shade],
   [1.95,.192,.132,-.027,.258,.098,sun],
   [1.948,.168,.105,-.027,.258,.098,tape],
   [1.873,.12,.062,-.017,.25,.062,shade]
 ]){
   const ring=Array.from({length:12},(_,i)=>{
     const a=i*PI/6,u=-cos(a),v=sin(a)
     return [x+u*w,h-v*dip+.03*u+.01*sin(3*a),z+v*d]
   })
   if(prev)join(prev,ring,c)
   prev=ring
 }
 face(prev,lining)
 line([[-.053,1.945,.177],[-.023,2.074,.195],[.026,2.074,.195],[.044,1.952,.167]],.016,shade,5)
 for(const s of [-1,1]){
   const tip=[s*.096-.029,s>0?1.667:1.599,.378]
   line([[s*.105-.03,1.828,.362],[s*.08-.03,1.751,.388],tip],.008,lining,5)
   rod(tip,[tip[0],tip[1]-.038,tip[2]],.014,stud,5)
 }
}
