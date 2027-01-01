import {contacts} from './contact-shade.js'
import {foreground} from './foreground.js'

const brass=0xd69851, gold=0xffcc77, dark=0x172336, rubber=0x182028, enamel=0x266469,
  rim=0x659b92, steel=0x64747a, rust=0xb9492b, cream=0xffe2ad, paper=0xffe8c1
const {sin,cos,PI}=Math

// The writing station sits a little askew to the rail. Use its local
// coordinates for the worktop, the loose tools and their shadows.
const x=11.26,z=213.38,angle=.123
const desk=(a,y,b)=>[x+a*cos(angle)-b*sin(angle),2.6+y,z+a*sin(angle)+b*cos(angle)]
const seat=(a,y,b)=>[12.58+a,2.6+y,213.13+b]

// Join clockwise rings from bottom to top. The drum, desk and pillow
// all use the same rolled edges with their own cross sections.
export function loftProp(face,rings){
 let last
 for(const [ring,c,mat='prop'] of rings){
   if(last)for(let i=0;i<ring.length;i++){
     const j=(i+1)%ring.length
     face([last[i],ring[i],ring[j],last[j]],c,mat)
   }
   else face(ring,c,'prop')
   last=ring
 }
 face(last.slice().reverse(),rings.at(-1)[1],'prop')
}

export function salvageLog(solid,k,scene){
 foreground(()=>{
   solid?.(x-.65,x+.65,2.6,3.63,z-1.04,z+1.04)
   solid?.(12.19,12.97,2.6,3.21,212.74,213.52,{noClimb:false})
   solid?.(7.08,7.32,2.6,4.78,214.54,214.96)
   if(!k)return
   contacts(scene,'Drowned Exchange · dry landing',[
     [x,2.616,z,1.07,1.47,.76,angle],[12.58,2.616,213.13,.63,.6,.78],
     [7.2,2.616,214.7,.4,.47,.59],[12.94,2.616,208.5,.86,.87,.82],
     [12.92,2.616,210.69,1.03,1.92,.78],
     ...[12.37,13.47].flatMap(a=>[209.54,210.22,211.16,211.84].map(t=>[a,2.616,t,.24,.18,.6])),
     [...desk(.202,1.016,-.276),.48,.58,.56,angle-.11],
     [...desk(.158,1.016,.58),.42,.44,.64,angle+.19],
     [...desk(-.358,1.016,-.77),.18,.19,.66],
     [...desk(-.421,1.016,.709),.26,.23,.76]
   ])
   const prev=k.group('exchangeRefuge')
   const {face,mul}=k
   const rod=(a,b,r,c,n=9)=>k.beam(a,b,r,c,'prop',n,true)
   const pin=(a,b,r,c,n)=>rod(desk(...a),desk(...b),r,c,n)
   const wire=(pts,r,c,n=7)=>k.line(pts.map(p=>desk(...p)),r,c,'prop',n)

   const spin=(frame,steps,n=14)=>loftProp(face,steps.map(([y,r,c,m])=>[
     Array.from({length:n},(_,i)=>frame(r*cos(2*PI*i/n),y,r*sin(2*PI*i/n))),c,m]))
   const local=(cx,cz,a=0)=>(u,h,v)=>desk(cx+u*cos(a)-v*sin(a),h,cz+u*sin(a)+v*cos(a))
   function tray(frame,steps){
     loftProp(face,steps.map(([y,w,d,r,c])=>{
       const ring=[]
       for(let j=0;j<4;j++)for(let i=0;i<=3;i++){
         const a=(j+i/3)*PI/2
         ring.push(frame((j===0||j===3?w-r:r-w)+r*cos(a),y,(j<2?d-r:r-d)+r*sin(a)))
       }
       return [ring,c]
     }))
   }
   // Salvaged enamel writing desk. Rolled brass lip, dark rubber edge
   // and a recessed blue-green surface inside the lighter metal rim.
   tray(desk,[
     [.838,.524,.94,.16,dark],[.918,.608,1.012,.173,enamel],
     [.935,.63,1.038,.18,brass],[.964,.63,1.038,.18,rubber],
     [.991,.622,1.031,.17,gold],[1.01,.61,1.02,.165,rim],
     [1.013,.568,.978,.13,0x326568]
   ])
   // Tubular legs splay out toward their rubber shoes. A curved brace
   // under one end leaves knee room opposite the drawer unit.
   for(const side of [-1,1]){
     const d=side*.8
     for(const f of [-1,1]){
       const foot=[f*.48,.043,d],hip=[f*.317,.86,d*.81]
       pin(foot,hip,.066,steel)
       pin([foot[0],.016,d],foot,.102,rubber)
       pin(foot,[f*.467,.121,d*.983],.081,brass)
       pin([f*.372,.59,d*.873],hip,.086,dark)
     }
     wire([[-.416,.39,d*.92],[-.278,.254,d*.95],[.278,.254,d*.95],[.416,.39,d*.92]],.035,enamel)
   }
   tray(local(-.012,.591),[[.394,.29,.233,.066,dark],[.43,.319,.242,.072,enamel],
     [.773,.319,.242,.072,enamel],[.809,.337,.257,.082,brass],[.85,.337,.257,.082,dark]])
   for(const h of [.495,.662]){
     pin([.32,h,.43],[.32,h,.74],.033,dark,6)
     pin([.352,h,.51],[.352,h,.66],.015,brass)
   }
   wire([[-.29,.82,-.65],[-.35,.614,-.52],[-.372,.53,-.36],[-.362,.5,-.19],[-.34,.58,.03],[-.27,.806,.36]],.019,0xbd622e)
   // A swivel stool with a worn welt around a padded seat.
   spin(seat,[[.014,.315,dark],[.054,.334,rubber],[.078,.31,enamel],[.147,.106,enamel],
     [.17,.093,brass],[.352,.073,steel],[.404,.101,brass],[.456,.337,dark],
     [.49,.368,brass],[.556,.376,0x8f3926],[.572,.362,0xffb764],[.602,.322,rust],[.618,.24,0xdc6743]],18)
   for(let i=0;i<16;i++){
     const p=a=>seat(.255*cos(a),.206,.255*sin(a))
     rod(p(i*PI/8),p((i+1)*PI/8),.017,brass,5)
     if(!(i%4))rod(seat(0,.22,0),p(i*PI/8),.013,steel,5)
   }

   // The page block rises away from the stitched spine. The back cover
   // and paper are slightly skewed to the edge of the desk.
   const book=local(.21,-.268,-.105)
   tray(book,[[1.014,.285,.415,.037,0x652d21],[1.045,.285,.415,.037,0x873627]])
   for(const side of [-1,1]){
     const page=(u,v,y=0)=>book(u,1.057+.03*sin(PI*v)+.009*v+y,v*.38*side)
     for(let i=0;i<6;i++){
       const a=i/6,b=a+1/6
       const surface=[page(-.252,a),page(-.252,b),page(.252,b),page(.252,a)]
       if(side<0)surface.reverse()
       face(surface,paper,'prop')
       for(const s of [-1,1]){
         const end=[page(.252*s,a),page(.252*s,b),page(.252*s,b,-.039),page(.252*s,a,-.039)]
         face(s*side===1?end:end.reverse(),0xe3c89f,'prop')
       }
       k.beam(page(-.16,a,.004),page(-.16,b,.004),.0019,0xbf8667,'prop')
     }
     const leaf=[page(-.252,1),page(-.252,1,-.038),page(.252,1,-.038),page(.252,1)]
     face(side>0?leaf:leaf.reverse(),0xe5c89c,'prop')
     for(let j=0;j<8;j++){
       const v=(j+1)/9
       k.beam(page(-.216,v,.004),page(.219,v,.004),.0018,0xb7a697,'prop')
       if(j>5&&side===1)continue
       const a=.07+.08*sin(j*17)
       for(const [l,r] of [[-.201,-.169],[-.13,a],[a+.021,a+.06]]){
         for(let i=l;i<r-.006;i+=.021){
           const lift=.029+.005*sin(i*139+j)
           k.beam(page(i,v+lift,.002),page(Math.min(i+.018,r),v+lift+.003,.002),.0026,0x896f64,'prop')
         }
       }
     }
   }
   rod(book(.186,1.107,-.268),book(-.194,1.104,-.155),.014,0xe9a132)
   rod(book(.21,1.107,-.275),book(.155,1.106,-.259),.017,rust)
   rod(book(-.194,1.104,-.155),book(-.224,1.104,-.146),.007,dark)

   // Loose salvage in a hinged sample case. Different bearings sit
   // at different depths in the dark lining.
   const tin=local(.159,.562,.18)
   tray(tin,[[1.014,.251,.26,.059,dark],[1.105,.269,.271,.064,rust],
     [1.123,.274,.275,.062,brass],[1.126,.246,.25,.049,0x192832]])
   const lid=(a,h,d)=>tin(-.235-.38*(d+.176)+.92*(h-1.101),1.126+.92*(d+.176)+.38*(h-1.101),a)
   tray(lid,[[1.077,.271,.176,.043,0x762f25],[1.101,.271,.176,.043,rust],[1.112,.251,.155,.033,brass],[1.115,.238,.144,.03,0x77372a]])
   for(const side of [-1,1])rod(tin(-.23,1.128,.08*side),tin(-.23,1.128,.208*side),.018,brass)
   for(const [u,v,r,c] of [[-.065,-.113,.101,brass],[.077,.092,.096,gold],[.136,-.132,.058,rim],[-.123,.156,.066,steel]]){
     const part=(a,h,d)=>tin(u+a,h,v+d)
     spin(part,[[1.125,r,dark],[1.171,r,c],[1.183,r*.89,gold],[1.183,r*.65,steel],[1.161,r*.53,dark]],10)
   }
   // A portable receiver with a cyan waveform and knurled dial.
   const radio=local(-.35,-.274,.18)
   tray(radio,[[1.015,.148,.208,.052,dark],[1.098,.148,.208,.052,enamel],
     [1.111,.129,.19,.043,brass],[1.116,.121,.182,.034,dark]])
   face([radio(-.1,1.118,-.154),radio(-.1,1.118,.072),radio(.099,1.118,.072),radio(.099,1.118,-.154)],0x176087,'lit')
   const signal=i=>radio(i*.021,1.121,-.045+.013*sin(i*2.4)+(i===1?.066:i===0?-.054:0))
   for(let i=-4;i<4;i++)k.beam(signal(i),signal(i+1),.006,0x7af8ff,'lit')
   rod(radio(.05,1.115,.125),radio(.05,1.139,.125),.038,brass,10)
   for(const u of [-.072,-.036])rod(radio(u,1.115,.124),radio(u,1.124,.124),.011,rust)
   // Enamel cup, with a rolled lip and an open loop handle.
   const cup=local(-.347,-.758,-.45)
   spin(cup,[[1.014,.085,dark],[1.042,.106,cream],[1.072,.106,rust],[1.19,.11,cream],
     [1.201,.114,enamel],[1.205,.101,enamel],[1.161,.097,0xdaac83],[1.16,.096,0x592a19]])
   const handle=[]
   for(let i=0;i<=9;i++)handle.push(cup(-.098-.085*sin(PI*i/9),1.12+.056*cos(PI*i/9),0))
   k.line(handle,.014,cream,'prop',7)
   // One brass race still has its inventory label.
   spin(local(-.336,.148),[[1.014,.093,brass],[1.075,.1,gold],[1.083,.071,enamel],[1.06,.044,dark]])
   wire([[-.336,1.062,.212],[-.348,1.022,.28],[-.39,1.021,.332]],.006,cream)
   tray(local(-.416,.386,.3),[[1.014,.058,.086,.013,brass],[1.021,.058,.086,.013,paper]])

   // Task light clamped to the far corner, with a flexible bowed arm.
   spin(local(-.414,.693),[[1.014,.134,dark],[1.052,.142,brass],[1.096,.084,enamel],[1.159,.046,brass]])
   const neck=[]
   for(let i=0;i<=15;i++){
     const f=i*PI/30
     neck.push([-.414+.35*(1-cos(f)),1.134+.99*sin(f),.693-.448*(1-cos(f))])
   }
   wire(neck,.024,brass)
   for(const j of [1,2,3,4,13,14])pin(neck[j],neck[j+1],.03,dark)
   const shade=local(-.064,.245)
   spin(shade,[[1.798,.23,brass],[1.823,.232,gold],[1.845,.227,0x88311e],
     [2.009,.114,rust],[2.023,.104,brass],[2.105,.078,dark],[2.135,.043,brass]])
   k.beam(shade(0,1.785,0),shade(0,1.8,0),.209,0xffdf95,'lit',14,true)

   // A towel hangs from a brass hook on the old grating support.
   // Keep the deck rails intact and the passage down to the water free.
   const post=7.2,Z=214.76
   rod([post,2.6,Z],[post,4.78,Z],.103,enamel)
   for(const h of [2.64,3.59,4.34,4.68])rod([post,h,Z],[post,h+.072,Z],.126,brass)
   k.line([[post,4.31,Z-.1],[post,4.31,Z-.29],[post,4.4,Z-.34]],.028,gold,'prop',7)
   const cloth=(i,t)=>{
     const f=(i-5)/5
     return [post+f*(.042+.321*Math.sqrt(t))-.06*t,4.337-t*(1.295-.21*Math.abs(f)+.034*sin(i*1.4)),
       Z-.259+.077*sin(i*1.82+.9*t)*(.45+.55*t)-.089*t]
   }
   for(let i=0;i<10;i++)for(const [a,b] of [[0,.16],[.16,.39],[.39,.71],[.71,.878],[.878,.914],[.914,1]]){
     const q=[cloth(i,a),cloth(i+1,a),cloth(i+1,b),cloth(i,b)]
     const tint=a===.878?0xecc397:mul(0x52877f,.82+.25*cos(i*1.8))
     face(q,tint,'prop');face(q.reverse(),tint,'prop')
   }
   k.group(prev)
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
