import {turned} from '../court-props.js'
import {foreground} from '../foreground.js'
import {traveler} from './traveler.js'

const floor=12.8
const teal=0x456967,iron=0x30343a,wood=0x89573b,ivory=0xc2b7a6,cord=0x171922

export function kitchen(solid,k,ivy){
 foreground(()=>{
   if(solid){
     const block=(l,r,h,z,Z)=>solid(l,r,floor,floor+h,z,Z,{cameraPass:true})
     block(22.96,27.18,.94,-245.88,-244.94)
     block(24.36,24.98,1.42,-245.63,-245.08)
     block(25.68,26.95,1.55,-245.4,-245)
     block(21.52,22.44,.67,-245.44,-245)
     block(29.43,31.55,.72,-246.6,-245.6)
     block(30.56,31.04,.48,-247.4,-246.92)
     block(28.34,29.29,.34,-245.76,-245.02)
     block(32,32.42,2.55,-248.85,-247.15)
     block(19.69,20.65,.195,-248.39,-246.13)
     block(19.62,20.11,.72,-245.91,-245.16)
     return
   }
   if(!k)return
   const spin=turned(k)
   function bowl(x,y,z,col,food=false){
     spin(x,y,z,.132,.133,[[.5,0],[.52,.12],[.79,.39],[1,.95],[.96,1],[.89,.97],[.69,.57]],
       [iron,col,col,ivory,col,k.mul(col,.64),food?0xd69448:k.mul(col,.55)],12,'prop')
   }
   cupboards(k)
   cooker(k,spin,bowl)
   supper(k,spin,bowl)
   curtain(k)
   traveler(k,spin,floor)
   ivy.push([31.53,14.04,-244.86,.9,1.06,'x',0,-1])
 })
}

function cupboards({slab,profile}){
 // The two cabinets holding up the work surface were salvaged separately.
 slab(22.96,27.18,13.66,13.74,-245.88,-244.94,0xb2a292,'wall')
 slab(22.99,27.16,13.647,13.675,-245.875,-245.84,0x765646,'prop')
 for(const [l,r] of [[23,23.96],[25.64,27.13]]){
   slab(l,r,12.85,13.66,-245.04,-244.99,0x22292b,'prop')
   slab(l,r,12.84,12.9,-245.81,-245.03,teal,'prop')
   for(const a of [l,r-.06]){
     slab(a,a+.06,12.88,13.66,-245.81,-245.04,teal,'prop')
     for(const z of [-245.77,-245.16])slab(a,a+.06,12.8,12.85,z,z+.08,iron,'iron')
   }
 }
 slab(26.32,26.38,12.9,13.66,-245.81,-245.03,teal,'prop')
 slab(25.7,26.32,13.23,13.27,-245.8,-245.04,teal,'prop')
 for(const [x,y,w,h] of [[25.76,12.9,.21,.14],[26.04,12.9,.24,.24],[25.82,13.27,.35,.19]]){
   slab(x,x+w,y,y+h,-245.71,-245.34,0x907d6a,'prop')
   slab(x-.012,x+w+.012,y+h-.04,y+h,-245.72,-245.33,0xa08e79,'prop')
 }
 slab(26.355,27.11,12.87,13.64,-245.849,-245.81,teal,'prop')
 slab(26.425,26.454,13.23,13.39,-245.89,-245.846,iron,'iron')
 for(const y of [12.96,13.51])slab(27.06,27.12,y,y+.07,-245.865,-245.84,iron,'iron')
 slab(23.05,23.29,12.9,13.32,-245.831,-245.06,teal,'prop')
 slab(23.025,23.94,13.31,13.645,-245.849,-245.055,0x3d6264,'prop')
 slab(23.33,23.63,13.53,13.57,-245.889,-245.845,iron,'iron')
 // Irregular exposed undercoat along the edges and a few chips out of the lip.
 function scuff(x,y,s,d=1,z=-245.852){
   profile([[0,0],[.23,.43],[.49,.34],[.42,.6],[.62,.55],[.74,1],[.83,.68],[1,.72],[.93,0]]
     .map(([u,v])=>[x+u*s,y+v*s*d*.8]),z,z+.004,0x9a8675,'prop')
 }
 scuff(26.38,12.872,.21)
 scuff(26.6,12.872,.076)
 scuff(26.88,13.639,.155,-1)
 scuff(23.07,13.64,.21,-1)
 scuff(23.71,13.312,.06)
 scuff(23.09,12.9,.14,1,-245.834)
 scuff(24.83,13.74,.07,-1,-245.884)
 scuff(26.19,13.74,.044,-1,-245.884)
}

function cooker({slab,line,beam,profile},spin,bowl){
 for(const x of [25.75,26.83])slab(x,x+.052,13.74,14.25,-245.25,-245.06,0x543726,'prop')
 for(const y of [13.88,14.228])slab(25.68,26.95,y,y+.042,-245.403,-245,wood,'wall')
 bowl(26.57,13.922,-245.225,0x924f39)
 bowl(26.06,13.922,-245.22,0x558799)
 bowl(26.39,14.27,-245.215,ivory)
 // Single electric burner, enameled pot with rolled rim and wire handles.
 const x=24.67,z=-245.34
 slab(x-.31,x+.31,13.75,13.86,z-.29,z+.26,ivory,'prop')
 slab(x-.28,x+.28,13.74,13.756,z-.275,z+.23,iron,'iron')
 beam([x-.12,13.807,z-.29],[x-.12,13.807,z-.323],.042,cord,'iron',8,true)
 slab(x+.17,x+.2,13.79,13.81,z-.294,z-.289,0xff8e36,'lit')
 spin(x,13.86,z,.235,.356,[[1,0],[1,.083],[.79,.095],[.83,.18],[.88,.94],[.93,.95],[.93,1],[.815,1],[.79,.84]],
   [cord,0x973526,cord,0x58575a,iron,0x939493,ivory,iron,0xb9753f],16,'prop')
 for(const s of [-1,1])line([[x+.193*s,14.1,z-.076],[x+.27*s,14.15,z-.076],
   [x+.27*s,14.15,z+.076],[x+.193*s,14.1,z+.076]],.022,cord,'iron',6)
 line([[24.36,13.81,-245.25],[24.24,13.81,-245.28],[23.93,13.762,-245.36],[23.61,13.758,-245.4],
   [23.14,13.763,-245.25],[22.98,13.76,-245.23],[22.897,13.68,-245.21],[22.83,13.1,-245.13],
   [22.74,13.04,-245.06],[22.55,13.04,-244.87]],.017,cord,'iron',6)
 slab(22.49,22.62,12.965,13.13,-244.89,-244.8,0x857d73,'prop')
 for(const x of [21.73,22.2]){
   const c=0xadb1af
   profile([[-.2,.05],[-.157,0],[.16,0],[.2,.05],[.2,.496],[.09,.607],[-.09,.607],[-.2,.496]]
     .map(([u,v])=>[x+u,floor+v]),-245.426,-245.04,c,'prop')
   slab(x-.082,x+.082,13.309,13.366,-245.431,-245.42,0x62696b,'prop')
   for(const y of [12.92,13.216])slab(x-.207,x+.207,y,y+.023,-245.434,-245.033,0x999f9e,'prop')
   spin(x,13.407,-245.234,.071,.068,[[.78,0],[.78,.28],[1,.35],[1,1]],0x273d58,10)
 }
}

function supper({slab,line,beam,profile},spin,bowl){
 // A few loose boards over stacks of concrete blocks.
 for(const x of [29.61,31.06])for(const y of [12.8,13.12])slab(x,x+.32,y,y+.32,-246.43,-245.76,0x95897b)
 for(let i=0;i<4;i++){
   const z=-246.6+.25*i
   slab(29.43+(i%2)*.016,31.55,13.44,13.52,z,z+.245,i%2?0x96613e:0xb27846,'wall')
 }
 bowl(30.598,13.52,-246.458,0x457378,true)
 bowl(29.79,13.52,-246.18,ivory)
 // Splayed plastic stool with open sides.
 const red=0xab4234
 for(const s of [-1,1]){
   for(const t of [-1,1])beam([30.8+.2*s,12.8,-247.16+.19*t],[30.8+.15*s,13.246,-247.16+.15*t],.059,red,'prop',4,true)
   beam([30.8+.19*s,12.92,-247.35],[30.8+.19*s,12.92,-246.97],.04,red,'prop')
   beam([30.61,12.925,-247.16+.19*s],[30.99,12.925,-247.16+.19*s],.04,red,'prop')
 }
 profile([[30.595,13.185],[31.005,13.185],[30.984,13.256],[30.96,13.28],[30.64,13.28],[30.616,13.256]],
   -247.35,-246.97,red,'prop')
 // Blanket folds with a rolled, stitched edge.
 for(const [x,y,z,c] of [[28.34,12.8,-245.75,0x978978],[28.375,12.963,-245.72,0xb4a792]]){
   profile([[0,.09],[.03,.04],[.14,.012],[.8,0],[.884,.012],[.908,.065],[.894,.12],
     [.82,.157],[.31,.185],[.09,.162],[.025,.13]].map(([u,v])=>[x+u,y+v]),z,-245.037,c,'prop')
   line([[x+.01,y+.09,z],[x+.098,y+.06,z],[x+.79,y+.043,z],[x+.836,y+.081,z],
     [x+.768,y+.093,z],[x+.39,y+.115,z]],.009,0x615449,'iron')
 }
 // The pendant hangs off the curtain wire, looped around a window anchor.
 line([[32.03,15.48,-247.18],[31.58,15.348,-246.91],[31.11,15.254,-246.637],[30.59,15.22,-246.34],
   [30.18,15.243,-245.92],[29.627,15.323,-245.36],[28.945,15.5,-244.75]],.014,cord)
 slab(28.903,28.985,15.41,15.59,-244.782,-244.646,iron,'iron')
 beam([30.59,15.217,-246.34],[30.59,15.102,-246.34],.038,cord,'iron',8,true)
 spin(30.59,14.978,-246.34,.068,.144,[[.04,0],[.6,.08],[.97,.31],[1,.55],[.58,.867],[.51,1]],0xffdda2,10,'lamp')
}

function curtain({slab,face,line,beam,mul}){
 const pipe=0x8b3d2b
 beam([32.18,12.8,-245.07],[32.18,16.52,-245.07],.105,pipe,'iron',12)
 beam([32,16.7,-245.07],[19.45,16.7,-245.07],.105,pipe,'iron',12)
 const bend=(i,j)=>{
   const a=i*Math.PI/12,b=(j+.5)*Math.PI/6,r=.18+.105*Math.cos(b)
   return [32+Math.cos(a)*r,16.52+Math.sin(a)*r,-245.07+.105*Math.sin(b)]
 }
 for(let i=0;i<6;i++)for(let j=0;j<12;j++){
   face([bend(i,j),bend(i+1,j),bend(i+1,j+1),bend(i,j+1)],pipe,'iron')
 }
 for(const y of [13.63,16.46])beam([32.18,y,-245.07],[32.18,y+.06,-245.07],.124,iron,'iron',10,true)
 for(const x of [31.3,27.47,23.26,20.03]){
   beam([x,16.7,-245.07],[x+.073,16.7,-245.07],.126,iron,'iron',10,true)
   slab(x,x+.07,16.62,16.78,-245.07,-244.8,iron,'iron')
 }
 slab(32.2,32.42,12.8,15.3,-248.82,-247.19,0x181d29,'prop')
 beam([32.035,15.48,-248.85],[32.035,15.48,-247.15],.018,cord)
 for(const z of [-248.85,-247.15])beam([31.99,15.48,z],[32.42,15.48,z],.034,wood,'prop',6,true)
 // Patchwork cloth gathered around the rings. Vary free edges to leave small tears.
 const folds=[0,.051,.09,.02,0,.1,.048,.019,.093,0,.034,.109,.052,.026,.116,.049,0]
 const hem=[.07,.083,.128,.134,.106,.115,.154,.12,.49,.136,.108,.095,.123,.67,.25,.17,.1]
 const column=i=>{
   const z=-248.8+i*.1,x=32+folds[i]
   if(i%4===0)line([[x,15.321,z],[32.004,15.49,z],[32.073,15.48,z],[x+.011,15.339,z]],.011,0x856644)
   return [hem[i],.68,1.22,1.48,1.917,2.15,2.552-.06*Math.abs(Math.sin(Math.PI*i/4))]
     .map((h,j)=>[x+.022*Math.sin(j+i*.3),floor+h,z+(j<4?.024*Math.sin(i):0)])
 }
 let a=column(0)
 for(let i=1;i<folds.length;i++){
   const b=column(i)
   for(let j=0;j<a.length-1;j++){
     const patch=(j===1&&i<=5)||(j===3&&i>=10&&i<=14)||(j===5&&i<=3)
     face([a[j],b[j],b[j+1],a[j+1]],mul(patch?0x887e79:0x343a5b,.57+folds[i]*4),'prop')
   }
   a=b
 }
}
