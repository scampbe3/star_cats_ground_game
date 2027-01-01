const {sin,cos,PI}=Math
const ink=0x292729,web=0x704732,strap=0x966647,canvas=0x465b5b,iron=0x827263
const linen=0xc0aa89,cream=0xead2a8,thread=0xe9b775,orange=0xc15d2d,slate=0x354149
const pipe=(k,a,b,r=.026,c=iron)=>k.rod(a,b,r,c,7)
const tie=(k,a,b,r=.013,c=web)=>k.rod(a,b,r,c,5,'cloth')
function cot(k,pad,i){
  // Collapsible camp beds with old webbing stitched around a tubular frame.
  for(const s of [-1,1]){
    const x=.444*s
    pipe(k,[x,.432,-.028],[x,.432,2.135],.031,0xab9481)
    for(let i=0;i<8;i++){
      const z=.07+i*.274
      pipe(k,[x,.432,z-.044],[x,.432,z+.044],.039,web)
    }
    for(const z of [.12,1.035,1.98]){
      pipe(k,[x,.426,z+s*.03],[-x,.028,z+s*.03],.031)
      k.box(-x,.029,z+s*.03,.1,.052,.09,ink)
      k.box(x,.436,z,.096,.081,.109,0xb6a389)
      k.box(x+s*.044,.436,z,.014,.042,.047,ink)
      if(s>0)pipe(k,[0,.23,z-.056],[0,.23,z+.056],.051,strap)
    }
    const z=s===1?2.095:0
    pipe(k,[-.44,.443,z],[.44,.443,z],.035)
    pipe(k,[-.28,.443,z],[.28,.443,z],.039,strap)
  }
  k.box(0,.408,1.05,.87,.059,2.1,slate,'cloth')
  k.box(0,.46,1.05,.817,.076,2.048,pad,'cloth')
  for(const s of [-1,1])tie(k,[s*.4,.483,.028],[s*.4,.483,2.06],.009,0x9c8c74)
  const pillow=k.at(.044*sin(i*3.7),.5,.25,.14*cos(i*3))
  pillow.ball(0,0,0,.337,.085+.026*sin(i*2),.213,i%3===2?0x746855:linen,'cloth',10,6)
  pillow.box(0,.003,0,.652,.022,.391,0xab9576,'cloth')
}
function cover(k,base,hem,side,phase,start,end,spill=false){
  // Mirror the cross section so the long edge always faces the aisle.
  // Draw the front blanket down and let its corner pool on the floor.
  const shape=[[-.544,.22],[-.51,.39],[-.482,.483],[-.41,.54],[-.24,.563],[-.12,.58],[.04,.569],[.24,.56],[.41,.54],[.479,.48],[.51,.36]]
  function p(i,j){
    let [x,y]=shape[i]
    const u=j/16,drape=i<3||i>8
    const wave=sin(j*1.59+phase+i*.53)+.48*cos(j*2.22-i*.82)
    const crease=cos(i*1.88+phase+j*.4)
    if(spill&&i<3){
      const fall=Math.min(1,1.9*u)
      y-=fall*[.204,.337,.23][i]
      x-=fall*[.218,.061,.018][i]
    }
    x+=wave*(drape?.022:.014)
    y+=drape?.019*wave:.022*wave+.022*crease+(spill?.066*(1+crease)*sin(u*PI):0)
    const z=start+(end-start)*(u+.014*wave)+.045*sin(.81*i+phase)
    return [side*x,Math.max(.013,y),z]
  }
  for(let j=0;j<16;j++)for(let i=0;i<shape.length-1;i++){
    const a=p(i,j),b=p(i+1,j),d=p(i+1,j+1),e=p(i,j+1)
    const patch=phase===2&&i>=3&&i<=4&&j>=8&&j<=10
    k.face([a,b,d,e],patch?slate:j===13||j===15?hem:base,'cloth')
    if(j===0||j===15){
      const [l,r]=j===0?[a,b]:[e,d]
      tie(k,l,r,.012,hem)
      if(i>=3&&i<8)k.face([l,r,[r[0],.496,r[2]],[l[0],.496,l[2]]],base,'cloth')
    }
    if(i===0){
      tie(k,a,e,.013,hem)
      if(spill&&j>8)tie(k,a,[a[0]+.053,a[1]-.004,a[2]+.025],.007,thread)
    }
  }
}
function roll(k,c){
  pipe(k,[-.373,.646,1.792],[.373,.646,1.792],.15,c)
  for(const s of [-1,1]){
    pipe(k,[s*.218,.646,1.792],[s*.278,.646,1.792],.163,web)
    k.box(s*.243,.724,1.927,.084,.085,.023,iron)
    k.box(s*.243,.724,1.944,.044,.045,.015,web)
    for(let i=0;i<3;i++)pipe(k,[s*(.373+i*.007),.646,1.792],[s*(.38+i*.007),.646,1.792],.11-i*.032,i===1?c:web)
  }
}
function boot(k){
  k.box(0,.029,.041,.166,.052,.305,ink)
  for(let i=0;i<6;i++)k.box(0,.006,-.085+i*.051,.17,.012,.024,0x40322a)
  k.ball(0,.084,.071,.095,.071,.137,0x513831,'cloth')
  k.rod([0,.063,-.025],[0,.28,-.025],.102,web,8,'cloth')
  k.rod([0,.256,-.025],[0,.296,-.025],.112,0x402921,8,'cloth')
  k.rod([0,.285,-.025],[0,.299,-.025],.082,0x211a17,8,'cloth')
  for(let i=0;i<3;i++){
    const y=.112+i*.039,z=.105-i*.013
    for(const s of [-1,1])tie(k,[s*.052,y,z],[-s*.052,y+.029,z-.015],.006,linen)
  }
  k.box(0,.238,.074,.149,.06,.038,0x986747,'cloth')
  k.box(0,.238,.097,.066,.062,.025,0xb8a48c)
  k.box(0,.238,.111,.043,.036,.016,ink)
}
function helmet(k){
  k.ball(0,0,0,.203,.19,.187,slate,'iron',10,7)
  k.ball(0,-.046,.097,.188,.136,.131,0x1a1f27,'iron',10,6)
  const brim=[]
  for(let i=0;i<=12;i++){
    const a=i*PI/6
    brim.push([.211*cos(a),.014+.055*sin(a),.218*sin(a)])
    if(i)pipe(k,brim[i-1],brim[i],.023,0xbf9d75)
  }
  for(const s of [-1,1]){
    const tri=[[s*.051,.137,.046],[s*.185,.078,.036],[s*.175,.255,-.03]]
    k.face(tri,strap)
    k.face([[s*.082,.146,.05],[s*.17,.108,.041],[s*.161,.219,-.004]],slate)
    for(let i=0;i<3;i++)k.face([tri[i],tri[(i+1)%3],[s*.13,.103,-.117]],slate)
    k.box(s*.192,-.038,.004,.061,.134,.156,iron)
    k.box(s*.224,-.038,.004,.021,.088,.095,orange)
    pipe(k,[s*.183,-.065,.082],[s*.156,-.19,.114],.018,0xb79a7b)
  }
  for(const [a,b] of [[[.08,.05,.209],[.043,-.015,.225]],[[.043,-.015,.225],[.094,-.09,.211]],[[.043,-.015,.225],[-.038,-.067,.233]]])pipe(k,a,b,.004,0xcbb9a3)
}
function picture(k){
  k.box(0,0,0,.186,.229,.008,cream,'plain')
  for(const s of [-1,1]){
    const q=k.at(0,.007,0,s===1?0:PI)
    q.box(0,0,.005,.167,.186,.005,0xb6825b,'plain')
    q.box(0,-.054,.009,.167,.069,.003,0x715345,'plain')
    for(const [x,y,z,r,tint] of [[-.039,.035,.011,.03,0x5d4138],[.038,.037,.011,.029,0xdabc88],[.002,-.023,.016,.023,0x865f47]]){
      q.ball(x,y-r*1.38,z,r*1.36,r*1.25,.003,tint,'plain')
      q.ball(x,y,z+.004,r,r,.004,tint,'plain')
      for(const a of [-1,1]){
        q.face([[x+a*r,y,z+.004],[x+a*r*.98,y+r*1.38,z+.004],[x,y+r*.74,z+.004]],tint,'plain')
        q.ball(x+a*.011,y,z+.009,.0035,.004,.001,ink,'plain')
      }
    }
  }
  k.box(0,.109,0,.035,.058,.025,web)
  k.box(0,.112,0,.021,.035,.03,iron)
}
function shirt(k,jacket=false){
  const color=jacket?0x716745:linen
  const p=(i,j)=>{
    const v=j/6,u=i/4-1
    return [u*(.184+.029*v)+.016*sin(j+i*.31)*v,
            -.62*v-.11*(1-u*u)*(1-v)+.026*v*sin(i*3.91),
            .04+.031*sin(i*2+.66*j)+.011*cos(i-2*j)]
  }
  for(let j=0;j<6;j++)for(let i=0;i<8;i++){
    const a=p(i,j),b=p(i+1,j),c=p(i+1,j+1),d=p(i,j+1)
    k.face([a,b,c,d],color,'cloth')
    if(j===0)tie(k,a,b,.009,jacket?web:0xb29678)
    if(jacket&&i===4){
      tie(k,a,d,.011,web)
      pipe(k,a,[a[0],a[1],a[2]+.02],.013,iron)
    }
  }
  for(const s of [-1,1]){
    const i=s>0?8:0
    const elbow=[s*.327,-.203,.046],inside=[s*.236,-.26,.025]
    k.face([p(i,0),elbow,inside,p(i,2)],color,'cloth')
    if(jacket){
      k.face([elbow,inside,[s*.15,-.44,.095],[s*.242,-.49,.092]],color,'cloth')
      k.face([[s*.016,-.126,.09],[s*.136,-.059,.095],[s*.096,-.216,.116]],0x928257,'cloth')
    }
  }
}
function laundry(k){
  // Clipped to the second overhead beam above the right-hand row.
  const at=t=>[1.12+1.91*t,2.29-.415*sin(PI*t),-1.732+.12*sin(PI*t)]
  for(let i=0;i<20;i++)tie(k,at(i/20),at((i+1)/20),.011,strap)
  const [x,y,z]=at(.35)
  shirt(k.at(x,y+.021,z,0,0,-.29))
  for(const t of [.255,.446,.617,.719])k.at(...at(t),0,0,t-.51).box(0,0,.015,.027,.107,.032,0xad8351,'wood')
  for(const t of [.617,.719]){
    const m=k.at(...at(t),.19,0,t>.7?.12:-.13)
    m.rod([0,0,0],[0,-.298,.028],.061,slate,6,'cloth')
    m.rod([0,-.265,.023],[-.071,-.352,.057],.069,0x474442,6,'cloth')
    m.rod([0,-.052,.006],[0,-.071,.008],.064,0x967d61,6,'cloth')
  }
}
export function bunks(k){
  // Foot ends face the entrance. Keep the laundry and loose kit clear
  // of the central aisle, including the blanket that trails onto the dirt.
  for(const side of [-1,1])for(let row=0;row<3;row++){
    const i=row*2+(side>0?1:0)
    const bed=k.at(side*1.844,0,-2.23-row*2.31)
    cot(bed,[canvas,0xa89471,slate,0x6f654b,0x554c44,canvas][i],i)
    if(i===0){
      cover(bed,slate,0x3e484d,side,1,.41,1.05)
      cover(bed,0xa64b2a,0xd59765,side,0,1.12,2.012,true)
    }else if(i===1){
      cover(bed,0x746856,0xa99270,side,5,.47,.96)
      shirt(bed.at(-.025,.496,1.35,-.19,-PI/2),true)
      pipe(bed,[-.19,.496,1.168],[-.19,.569,1.168],.117,iron)
      pipe(bed,[-.19,.569,1.168],[-.19,.572,1.168],.097,ink)
    }else if(i===2)cover(bed,orange,0x853c26,side,2,.52,2.03)
    else if(i===3)cover(bed,0x344e51,0x506562,side,3,.33,1.98)
    else if(i===4){
      cover(bed,0x5e6254,0x927258,side,4,.51,1.5)
      roll(bed,0x936438)
    }else cover(bed,0x914830,0xc6966a,side,6,.81,1.83)
  }
  laundry(k)
  boot(k.at(1.198,0,-.89,-1.06))
  boot(k.at(1.044,.112,-.41,-.64,0,PI/2))
  // Spare helmet and a pinned photograph on the left shoring.
  k.box(-3.074,1.526,-1.162,.56,.126,1.114,web,'wood')
  picture(k.at(-2.781,1.423,-1.503,PI/2))
  pipe(k,[-2.816,1.527,-.93],[-2.617,1.527,-.93],.028,iron)
  tie(k,[-2.633,1.526,-.93],[-2.581,1.286,-.93],.021)
  helmet(k.at(-2.545,1.142,-.93,1.075))
  for(const s of [-1,1]){
    const trunk=k.at(s*1.828,.155,s>0?-3.965:-1.655,s>0?-PI/2:PI/2)
    trunk.box(0,0,0,.664,.291,.56,slate)
    trunk.box(0,.089,0,.683,.066,.578,canvas)
    trunk.box(0,.029,.295,.191,.092,.048,orange)
    trunk.box(0,.029,.326,.138,.025,.029,0x8ac5c1,'lit')
    for(const a of [-1,1]){
      trunk.box(a*.241,0,0,.047,.298,.573,web)
      trunk.box(a*.243,.033,.295,.074,.087,.025,iron)
      trunk.box(a*.243,.033,.311,.05,.054,.021,ink)
    }
  }
}
