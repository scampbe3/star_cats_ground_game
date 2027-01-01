// Temporary mess bay, measured from the lip of the trench.
import {campSites} from './camp-solids.js'
const iron=0x524b48, dark=0x27292e, tin=0xb0a291, orange=0xc66e29,
      web=0x846046, thread=0xdeba78, cyan=0x72dbe0
const {sin,cos,PI}=Math
const lerp=(a,b,t)=>a.map((v,j)=>v+(b[j]-v)*t)
// Rehang the radial supply chute behind the kitchen as a dust screen.
// Its vent and torn gores reveal the timber and earth between the ribs.
function salvagedChute(k){
  const corners=[[-2.93,2.21,-5.16],[2.85,2.22,-5.19],[2.61,.36,-5.22],[-2.79,.47,-5.13]]
  const center=[-.62,1.32,-5.02]
  const cloth=[0xb5652c,0xb57b3f,0xa77f51,0xb39a74,0xab6129,0xa55826,0x7a735e,0x3a5352,
               0x426060,0xa58962,0x97562d,0x964521,0x706041,0x9e805a,0x9c6038,0x485852]
  function p(i,r,d=0){
    const j=(i+32)%32, side=Math.floor(j/8),u=j/8-side
    const edge=lerp(corners[side],corners[(side+1)%4],u)
    edge[1]-=sin(PI*u)*(.068+.037*(j%2))
    const v=lerp(center,edge,r)
    v[2]+=(.055+.043*sin(i*1.91))*sin(PI*r)+.027*sin(j*4.7)*r+d
    return v
  }
  const tears={5:.72,6:.96,10:.73,11:.89,17:.65,18:.94,26:.86,27:.75}
  const line=i=>[.12,.36,.64,tears[i]||1].map(r=>p(i,r))
  for(let i=0;i<32;i++){
    const a=line(i),b=line(i+1)
    for(let j=0;j<3;j++){
      if((i===18||i===19)&&j===1)continue
      const patched=j===1&&[1,2,12,13,27].includes(i)
      k.face([a[j],a[j+1],b[j+1],b[j]],patched?i<8?0x3b5654:0xc3a178:cloth[i>>1],'cloth')
      if(!(i%2))k.rod(a[j],a[j+1],.011,0x654732,5,'cloth')
      if(patched)for(let n=1;n<=4;n++){
        const l=lerp(a[j],a[j+1],n/5),r=lerp(b[j],b[j+1],n/5)
        k.rod(lerp(l,r,-.1),lerp(l,r,.11),.01,thread,4,'cloth')
      }
    }
    k.rod(a[0],b[0],.019,web,5,'cloth')
    if(tears[i]||tears[i+1]){
      const q=lerp(a[3],b[3],.42)
      q[1]-=.14+.065*sin(i*12)
      q[2]+=.046
      k.face([a[3],b[3],q],0x54382a,'cloth')
      k.rod(a[3],q,.014,0x372725,4,'cloth')
    }else k.rod(a[3],b[3],.023,0x4d3a30,5,'cloth')
  }
  for(const i of [0,2,4,7,8,12,16,24,28]){
    const a=p(i,1),b=[a[0],a[1],-5.35]
    if(i<=8)b[1]=2.34
    else b[0]=i>16?-3.18:3.18
    k.rod(a,b,.026,web,5,'cloth')
    k.rod(a,lerp(a,b,.21),.04,tin,6)
  }
  // Strips salvaged from the hem are trapped under the entrance beam.
  // Two pennants at the outside corners still have their old drawcords.
  const lip=i=>[(i-12)*.247,2.19-.075*sin(i*PI/6)**2,-.116+.033*cos(i*2.28)]
  for(let i=0;i<24;i++){
    const a=lip(i),b=lip(i+1)
    const tint=cloth[(i>>1)%cloth.length]
    k.face([[a[0],2.31,-.08],[b[0],2.31,-.08],b,a],tint,'cloth')
    k.rod(a,b,.016,web,4,'cloth')
    if(i<3||i>20){
      const end=lerp(a,b,.72)
      end[1]-=.35+.206*sin(i*8.3)
      end[2]+=.045
      k.face([a,b,end],i===2?0x493933:tint,'cloth')
      if(!i||i===23)k.rod(end,[end[0]+.061,end[1]-.31,end[2]-.071],.019,web,5,'cloth')
    }
  }
}

function reservoir(k){
  // Folding X cradle.
  for(const z of [-.47,.47]){
    for(const s of [-1,1])k.rod([s*.77,.042,z+s*.025],[-s*.76,.78,z+s*.025],.049,tin,5)
    k.rod([0,.39,z-.067],[0,.39,z+.067],.09,web,7)
    k.rod([0,.39,z-.08],[0,.39,z+.08],.035,iron,6)
  }
  k.box(0,.753,0,1.81,.059,1.04,iron)
  for(const s of [-1,1]) k.box(s*.75,.8,0,.091,.11,1.18,tin)
  const shell=[[0,.45],[.37,.405],[.52,.22],[.53,-.16],[.42,-.39],[.12,-.45],[-.25,-.43],[-.48,-.27],[-.52,.2],[-.32,.42]]
  const sock=(x,i,f)=>[x,1.228+shell[i%10][0]*f,shell[i%10][1]*f]
  const sections=[[-.956,.51],[-.895,.82],[-.75,1],[-.6,.94],[-.42,1.05],[-.07,.97],[.09,1.03],[.52,1.04],[.69,.93],[.81,.98],[.934,.78],[.964,.42]]
  const hues=[0x34494b,0x3c5556,0x364f4e,0x354b4b,0x3c5854,0x304645]
  for(let j=1;j<sections.length;j++)for(let i=0;i<10;i++){
    const [x,r]=sections[j-1],[u,t]=sections[j]
    k.face([sock(x,i,r),sock(x,i+1,r),sock(u,i+1,t),sock(u,i,t)],hues[(j+i)%6],'cloth')
  }
  for(const s of [-1,1]){
    const [x,r]=s<0?sections[0]:sections.at(-1)
    k.face(shell.map((_,i)=>sock(x,i,r)),0x374947,'cloth')
  }
  for(const x of [-.6,.69]){
    for(let i=0;i<10;i++) k.face([sock(x-.059,i,1.02),sock(x+.059,i,1.02),sock(x+.059,i+1,1.02),sock(x-.059,i+1,1.02)],web,'cloth')
    k.box(x,1.49,.46,.155,.13,.036,tin)
    k.box(x,1.49,.484,.12,.087,.015,dark)
    k.box(x,1.49,.5,.124,.023,.014,web)
  }
  k.rod([0,1.693,0],[0,1.78,0],.232,dark,12)
  k.rod([0,1.78,0],[0,1.835,0],.203,tin,12)
  const m=k.at(-.287,1.41,.486,0,-.103,-.16)
  m.box(0,0,0,.294,.24,.023,orange,'cloth')
  for(const s of [-1,1]) for(const u of [-.083,0,.083]){
    m.rod([s*.11,u,.015],[s*.176,u,.015],.008,thread,4,'cloth')
    m.rod([u,s*.092,.015],[u,s*.14,.015],.008,thread,4,'cloth')
  }
  for(const x of [-.11,.39]){
    k.rod([x,.998,.35],[x,.998,.499],.069,web)
    k.rod([x,.998,.47],[x,.998,.631],.038,tin)
    k.rod([x,.998,.627],[x,.917,.627],.035,tin)
    k.rod([x,.903,.627],[x,.924,.627],.044,iron)
    k.rod([x,1,.52],[x,1.072,.52],.019,iron)
    k.box(x,1.073,.52,.14,.031,.043,orange)
  }
  const cup=k.at(.34,0,.68)
  cup.rod([0,0,0],[0,.18,0],.083,tin,10)
  cup.rod([0,.174,0],[0,.19,0],.089,iron,10)
  cup.rod([0,.19,0],[0,.192,0],.076,0x291f1b,10)
}

function canteen(k,c){
  k.rod([0,.04,0],[0,.246,0],.092,c,9)
  k.ball(0,.237,0,.093,.092,.093,c,'iron',9,5)
  k.rod([0,.307,0],[0,.351,0],.047,dark,9)
  k.rod([0,.338,0],[0,.375,0],.052,tin,9)
  k.rod([0,.009,0],[0,.057,0],.096,iron,9)
  k.rod([0,.163,0],[0,.199,0],.098,web,9,'cloth')
  k.box(0,.181,.1,.054,.042,.012,tin)
  k.rod([.048,.334,0],[.106,.28,0],.012,web)
  k.rod([.106,.28,0],[.092,.18,0],.012,web)
}

function fieldKitchen(k){
  for(const x of [-.924,.924]){
    for(const s of [-1,1]){
      k.rod([x+s*.015,.024,-s*.393],[x+s*.015,.85,s*.389],.035,iron,5)
      k.box(x,.025,s*.393,.103,.05,.109,dark)
      k.box(x,.874,s*.408,.128,.095,.114,tin)
      k.rod([x,.865,s*.458],[x,.865,s*.47],.011,dark)
    }
    k.rod([x-.06,.43,0],[x+.06,.43,0],.046,tin)
  }
  k.rod([-.93,.431,0],[.93,.431,0],.026,iron)
  k.box(0,.871,0,1.968,.078,.895,0x716558)
  k.box(0,.909,0,1.74,.013,.83,0x9b8b73)
  const prep=k.at(0,.919,0)
  canteen(prep.at(-.789,0,-.13,.41),0x786450)
  canteen(prep.at(-.655,0,.092,-.19,0,0,.93),0xa4a19a)
  canteen(prep.at(-.497,0,-.12,-.43),0x675334)
  const bowl=prep.at(-.297,0,.207)
  bowl.ball(0,.066,0,.163,.079,.163,tin,'iron',11,4)
  bowl.rod([0,.11,0],[0,.148,0],.165,tin,11)
  bowl.rod([0,.147,0],[0,.151,0],.151,0x6c3a1d,11)
  for(let i=0;i<6;i++){
    bowl.ball(.11*sin(i),.158,.08*cos(i*3),.027,.019,.029,i%2?0xd1973a:0xb14628,'plain',5,3)
  }
  bowl.rod([.073,.146,.02],[.232,.285,.061],.012,tin)
  const stove=prep.at(.46,0,-.079,-.07)
  stove.box(0,.085,0,.735,.142,.458,0xbfac8d)
  stove.box(0,.173,0,.656,.038,.397,dark)
  stove.rod([0,.188,0],[0,.216,0],.18,iron,12)
  stove.rod([0,.211,0],[0,.223,0],.153,dark,12)
  stove.box(0,.082,.23,.57,.087,.018,dark)
  for(let i=0;i<3;i++)stove.box(.074,.057+i*.022,.243,.323,.009,.015,iron)
  for(const x of [-.214,-.146])stove.rod([x,.082,.232],[x,.082,.263],.025,orange,7)
  for(const x of [-.31,.31])stove.box(x,.016,0,.056,.031,.4,iron)
  // Power pack and loose cord below the hotplate.
  k.box(.59,.728,.242,.397,.173,.338,orange)
  k.box(.59,.729,.418,.328,.113,.034,iron)
  k.box(.59,.731,.436,.248,.048,.016,cyan,'lit')
  k.box(.382,.728,.303,.056,.116,.231,dark)
  for(const x of [.454,.732])k.box(x,.721,.249,.033,.192,.339,web)
  const lead=[[.376,.744,.343],[.341,.51,.374],[.233,.508,.39],[.213,.667,.437],[.21,.933,.475],[.221,1.01,.161]]
  for(let i=1;i<lead.length;i++)k.rod(lead[i-1],lead[i],.012,dark)
  const hem=prep.at(-.015,.011,.45)
  hem.face([[-.135,0,-.159],[.074,0,-.199],[.114,0,.021],[-.14,0,.016]],0xb79370,'cloth')
  for(let i=0;i<7;i++){
    const a=-.14+i*.036,b=a+.036
    hem.face([[a,0,.012],[b,0,.016],[b,-.237+.029*sin(i*3.9),.093],[a,-.25,.085]],i%2?0xa47858:0x926c4d,'cloth')
  }
}

function crate(k,open){
  // Hollow crates are used for provisions.
  k.box(0,.021,0,.472,.042,.462,0x64402b)
  for(const s of [-1,1]){
    k.box(.214*s,.232,0,.04,.434,.46,orange)
    k.box(0,.232,.213*s,.408,.434,.034,0xb55422)
    k.box(0,.221,.233*s,.287,.246,.013,orange)
    k.box(0,.339,.245*s,.177,.056,.013,dark)
    k.box(.233*s,.206,0,.018,.287,.32,0x9d4316)
    for(const z of [-.099,0,.099])k.box(s*.245,.202,z,.027,.227,.031,orange)
    for(const a of [-1,1]){
      for(const y of [.047,.42])k.box(.193*s,y,a*.19,.121,.088,.115,tin)
      k.box(.211*s,.23,a*.211,.056,.33,.051,orange)
    }
  }
  if(!open){
    k.box(0,.446,0,.458,.03,.459,iron)
    k.box(0,.469,0,.463,.029,.455,0xc87531)
    k.box(0,.486,0,.22,.012,.061,dark)
  }
}

function rationTray(k){
  k.box(0,.019,0,.34,.02,.256,0x716459)
  for(const s of [-1,1]){
    k.box(s*.166,.04,0,.015,.057,.258,tin)
    k.box(0,.04,s*.12,.335,.057,.015,tin)
  }
  k.box(.051,.037,0,.013,.05,.231,tin)
  for(let i=1;i<=19;i++){
    const x=.109*cos(i*17),z=.077*sin(i*5)
    k.ball(x,.046,z,.012+.011*Math.abs(sin(i)),.016,.02,i%3===0?0xb14628:0xc78431,'plain',5,3)
  }
  k.rod([.239,.011,.194],[.362,.017,.038],.01,tin,5)
  k.ball(.365,.019,.036,.033,.014,.04,tin,'iron',7,3)
}

export function water(k){
  salvagedChute(k)
  reservoir(k.at(-2.08,0,-1.84))
  fieldKitchen(k.at(.04,0,-2.52))
  const [[x,z,a],[tx,tz,ta]]=campSites.messCrates
  crate(k.at(x,0,z,a),false)
  crate(k.at(tx,0,tz,ta),false)
  rationTray(k.at(tx,.49,tz,ta))
  const shelf=k.at(-2.78,0,-1.02)
  crate(shelf,false)
  canteen(shelf.at(.06,.49,-.04,1.2),0x7b8a7f)
}
