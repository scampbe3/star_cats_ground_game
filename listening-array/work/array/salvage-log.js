import {contacts} from './contact-shade.js'
import {foreground} from './foreground.js'

const iron=0x534c4c, steel=0x817674, edge=0xc29873, enamel=0x677574, dark=0x2d3039,
  inset=0x151724, gold=0xe7b461, brown=0x885436, red=0xbc5535, paper=0xffe5bd
const {sin,cos,PI}=Math

// Reuse the Exchange refuge. Its original lamp, cot and floor drains
// stay in place and the main walkway remains clear at the spawn.
export function salvageLog(solid,k,scene){
 foreground(()=>{
   const x=11.26,z=213.38
   solid?.(x-.63,x+.63,2.6,3.64,z-1.04,z+1.04)
   solid?.(12.06,13.01,2.6,3.208,212.87,213.96,{noClimb:false})
   solid?.(7.08,7.32,2.6,4.78,214.54,214.96)
   if(!k)return
   contacts(scene,'Drowned Exchange · desk and chest',[
     [x,2.607,z,1.04,1.5,.68],[12.55,2.607,z,.9,.83,.72],[7.2,2.607,214.7,.4,.47,.59]
   ])
   const {slab,beam,line,face,mul}=k
   // Rebuilt from a relay cabinet. One side is still open, showing
   // cut copper lines that turn back into the housing under the rim.
   const box=(l,r,b,t,n,s,c,m='iron')=>slab(x+l,x+r,2.6+b,2.6+t,z+n,z+s,c,m)
   const pt=(a,h,d)=>[x+a,2.6+h,z+d]
   const pin=(a,b,r,c,n=7)=>beam(pt(...a),pt(...b),r,c,'iron',n,true)
   for(const side of [-1,1]){
     const t=.81*side
     box(-.607,.607,.004,.06,t-.199,t+.199,dark)
     box(-.553,.553,.06,.874,t-.136,t+.136,iron)
     box(-.597,-.243,.059,.889,t-.143,t+.143,steel)
     box(.352,.582,.059,.889,t-.143,t+.143,steel)
     for(const u of [-.49,.49])for(const s of [-1,1])
       pin([u,.06,t+.169*s],[u,.084,t+.169*s],.035,edge,6)
     for(let i=0;i<5;i++)box(-.605,-.596,.322+i*.065,.355+i*.065,t-.102,t+.102,dark)
     const q=t+side*.14
     box(-.239,.364,.162,.774,t-.14,t+.14,inset)
     for(const a of [-.218,.162]){
       const p=(u,y)=>pt(a+u,y,q+side*.042)
       line([p(.03,.135),p(.03,.253),p(.132,.394),p(.137,.53),p(.06,.684),p(.06,.826)],.033,brown,'iron',7)
       beam(p(.137,.444),p(.137,.492),.04,edge,'iron',7,true)
     }
     for(const u of [.39,-.258])for(const h of [.13,.812])
       pin([u,h,q],[u,h,q+.026*side],.023,edge)
     for(const h of [.085,.775])box(-.28,.426,h,h+.083,t-.19,t+.19,steel)
   }
   box(-.547,-.347,.574,.915,-.71,.71,enamel)
   box(-.58,.59,.849,.904,-1,1,dark)
   box(-.63,.63,.904,1,-1.036,1.036,steel)
   box(-.632,.632,1,1.013,-1.038,1.038,0x948987,'wall')
   for(const s of [-1,1]){
     for(const a of [-.568,.568])pin([a,1.013,.972*s],[a,1.018,.972*s],.024,dark)
     for(const a of [-.555,-.284,.328,.527])pin([a,.951,1.035*s],[a,.951,1.05*s],.019,edge)
     box(-.637,-.631,.924,.979,s*.87-.095,s*.87+.095,edge)
   }

   // Recovered flight case used as a stool. Recessed handle, folded
   // catches and a reinforced lid worn down to the bare metal.
   box(.8,1.75,.01,.5,-.51,.58,0x66625b,'wall')
   box(.79,1.76,.425,.482,-.52,.59,dark)
   box(.795,1.755,.482,.59,-.514,.588,steel)
   box(.847,1.708,.59,.608,-.467,.541,dark)
   for(const a of [.81,1.616])for(const t of [-.524,.454]){
     box(a,a+.13,.006,.13,t,t+.14,edge)
     box(a,a+.13,.511,.59,t,t+.14,edge)
   }
   for(const u of [1.036,1.51]){
     box(u-.068,u+.068,.289,.56,-.539,-.509,dark)
     box(u-.048,u+.048,.341,.544,-.56,-.539,edge)
     box(u-.036,u+.036,.38,.45,-.566,-.558,iron)
   }
   for(const d of [-.122,.19])box(.768,.8,.242,.351,d,d+.04,edge)
   pin([.773,.291,-.122],[.773,.291,.224],.025,dark)

   // Raised leaves of an open ledger, column rulings, tally marks
   // and a waxed pencil laid across the margin.
   box(-.052,.509,1.013,1.044,-.694,.136,brown)
   for(const side of [-1,1]){
     const page=(u,v,y=0)=>pt(.23+u,1.067+.017*sin(PI*v)+.009*v+y,-.279+v*.38*side)
     for(let i=0;i<6;i++){
       const a=i/6,b=a+1/6
       const surface=[page(-.252,a),page(-.252,b),page(.252,b),page(.252,a)]
       if(side<0)surface.reverse()
       face(surface,paper,'wall')
       for(const s of [-1,1]){
         const end=[page(.252*s,a),page(.252*s,b),page(.252*s,b,-.039),page(.252*s,a,-.039)]
         face(s*side===1?end:end.reverse(),0xe3c89f,'wall')
       }
       beam(page(-.16,a,.004),page(-.16,b,.004),.0019,0xbf8667)
     }
     const leaf=[page(-.252,1),page(-.252,1,-.038),page(.252,1,-.038),page(.252,1)]
     face(side>0?leaf:leaf.reverse(),0xe5c89c,'wall')
     for(let j=0;j<8;j++){
       const v=(j+1)/9
       beam(page(-.216,v,.004),page(.219,v,.004),.0018,0xb7a697)
       if(j>5&&side===1)continue
       const a=.07+.08*sin(j*17)
       for(const [l,r] of [[-.201,-.169],[-.13,a],[a+.021,a+.06]]){
         for(let i=l;i<r-.006;i+=.021){
           const lift=.029+.005*sin(i*139+j)
           beam(page(i,v+lift,.002),page(Math.min(i+.018,r),v+lift+.003,.002),.0026,0x896f64)
         }
       }
     }
   }
   pin([.388,1.106,-.536],[.019,1.096,-.419],.014,0xe9a132)
   pin([.41,1.106,-.543],[.358,1.105,-.527],.017,red)
   pin([.013,1.096,-.417],[-.015,1.096,-.408],.007,dark)

   // Copper bearing races laid out in a shallow hinged parts tin.
   box(-.185,.365,1.014,1.123,.345,.83,0x9b9082)
   box(-.168,.348,1.123,1.127,.36,.815,inset)
   box(.027,.14,1.059,1.116,.338,.346,edge)
   for(const a of [-.18,.347])pin([a,1.122,.352],[a,1.122,.825],.016,edge)
   const lid=(h,v,depth)=>pt(-.185-.19*h+depth,1.118+.33*h,.345+.485*v)
   const panel=(a,b,c,d,depth,tint)=>{
     const q=[lid(a,c,depth),lid(a,d,depth),lid(b,d,depth),lid(b,c,depth)]
     face(q,tint,'iron');face(q.reverse(),tint,'iron')
   }
   panel(0,1,0,1,0,steel);panel(.078,.92,.05,.95,.006,0x50484b)
   for(const t of [0,1]){
     beam(lid(0,t,0),lid(1,t,0),.018,edge)
     beam(lid(t,0,0),lid(t,1,0),.018,edge)
   }
   for(let j=0;j<3;j++)for(let i=0;i<2;i++){
     const a=-.033+i*.24,b=.44+.15*j
     const ring=(u,v,h,r,c)=>pin([u,v,b],[u+.023,v+h,b],r,c,10)
     ring(a,1.126,.052,.068,j===i?gold:edge)
     ring(a+.023,1.178,.009,.045,iron)
     ring(a+.032,1.187,.006,.021,inset)
   }
   // Tagged specimen, and a lit pocket reader.
   pin([-.369,1.014,.031],[-.369,1.083,.031],.113,gold,12)
   pin([-.369,1.083,.031],[-.369,1.113,.031],.084,enamel,12)
   pin([-.369,1.113,.031],[-.369,1.12,.031],.049,dark,12)
   line([pt(-.367,1.075,-.067),pt(-.402,1.024,-.148),pt(-.363,1.024,-.207)],.008,gold)
   box(-.441,-.307,1.015,1.025,-.36,-.197,paper)
   box(-.488,-.221,1.015,1.064,-.805,-.447,dark)
   box(-.482,-.228,1.064,1.072,-.793,-.459,0x317e9d)
   box(-.439,-.257,1.072,1.079,-.741,-.511,0x5ccdea,'lit')
   for(let i=0;i<3;i++)box(-.41,-.326+i*.014,1.08,1.081,-.691+i*.047,-.679+i*.047,0x183950)

   // A towel hangs from a brass hook on the old grating support.
   // Keep the deck rails intact and the passage down to the water free.
   const post=7.2,Z=214.76
   slab(post-.105,post+.105,2.6,4.78,Z-.103,Z+.11,iron,'iron')
   for(const h of [2.64,3.59,4.34,4.68])slab(post-.124,post+.124,h,h+.072,Z-.126,Z+.127,edge,'iron')
   line([[post,4.31,Z-.1],[post,4.31,Z-.29],[post,4.4,Z-.34]],.028,gold,'iron',7)
   const cloth=(i,t)=>{
     const f=(i-5)/5
     return [post+f*(.042+.321*Math.sqrt(t))-.06*t,4.337-t*(1.295-.21*Math.abs(f)+.034*sin(i*1.4)),
       Z-.259+.077*sin(i*1.82+.9*t)*(.45+.55*t)-.089*t]
   }
   for(let i=0;i<10;i++)for(const [a,b] of [[0,.16],[.16,.39],[.39,.71],[.71,.878],[.878,.914],[.914,1]]){
     const q=[cloth(i,a),cloth(i+1,a),cloth(i+1,b),cloth(i,b)]
     const tint=a===.878?0xecc397:mul(0x52877f,.82+.25*cos(i*1.8))
     face(q,tint,'wall');face(q.reverse(),tint,'wall')
   }
 })
}

// Only the survivor in the lower row still holds a picture. Draw the
// distant stair feed in panel coordinates on the tilted glass itself.
export function stairFeed(k,p,x,y){
 const tile=(l,r,b,t,c,d=.55)=>{
   const q=(u,v)=>p(x+2.3*(1-u),y+1.95*v,d)
   k.face([q(r,b),q(r,t),q(l,t),q(l,b)],c,'lit')
 }
 tile(0,1,0,1,0x305778)
 for(const s of [.12,.24,.36,.48,.6,.72,.84,.96])tile(s,s+.006,0,1,0x25415e,.558)
 for(let i=0;i<7;i++)tile(0,1,i*.129,i*.129+.009,0x25415e,.558)
 tile(.45,.87,.59,1,0x71afc8,.565)
 tile(.49,.8,.59,1,0xaddfed,.572)
 tile(.8,.84,.59,1,0x193754,.572)
 for(let j=0;j<6;j++){
   const a=j*.072,b=j*.104
   tile(a,1-j*.032,b,b+.102,j%2?0x2b4a75:0x1b3954,.58)
   tile(a,1-j*.032,b+.083,b+.102,0x639abe,.586)
 }
 for(const a of [.22,.85])tile(a,a+.013,.97,1,0xb5e9f2,.594)
 for(const [a,b] of [[.1,.39],[.54,.895],[1.01,1.422]])tile(a/2.3,a/2.3+.013,b/1.95-.178,b/1.95,0xb99353,.59)
 const rail=(a,b,c,d)=>k.beam(p(x+2.3-a,y+b,.615),p(x+2.3-c,y+d,.615),.021,0xffc873,'lit')
 rail(.1,.39,1.01,1.422);rail(1.01,1.422,1.336,1.422)
}
