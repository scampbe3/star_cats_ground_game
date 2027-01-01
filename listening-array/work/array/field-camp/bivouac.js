// Unpicked pup-tent flies double as draft curtains and bed liners.
const {sin,cos,PI}=Math
const web=0x66422f,ink=0x262324,tin=0xa99576,orange=0xbe6631,ash=0x48352d
const teal=0x405858,khaki=0xbca57c,slate=0x394048
const flies=[0x9a734a,0xa7562f,0xb9a070,0xa88e69,0x7a5135,0x594735,0xbb7c45,0x79523a,0xaa8760]

function curtain(k,i,s,c){
  // Tied-back field canvas with an uneven hem and replacement strips.
  const reach=.99+.33*sin(i*4)
  function p(j,r){
    const t=j/12,fold=j%2?.056:-.032
    const drop=1.79+.084*sin(5*j+i)
    const u=r===0?reach:r===1?.23:.61
    return [s*(2.06-u*t+.03*sin(j*i)*r),[2.115,.89,2.1-drop][r],
            -.205-fold-.047*sin(PI*t)+.034*r]
  }
  for(let j=0;j<12;j++){
    const a=p(j,0),b=p(j+1,0),d=p(j+1,1),e=p(j,1)
    k.face([a,b,d,e],j<2?teal:j===10?khaki:c,'cloth')
    k.face([e,d,p(j+1,2),p(j,2)],j===9?orange:c,'cloth')
    if(j%4===0)k.box(a[0],2.064,-.149,.059,.097,.037,web)
  }
  k.box(1.989*s,.886,-.174,.371,.099,.227,web,'cloth')
  k.box(1.873*s,.886,-.052,.101,.078,.02,tin)
  k.face([[s*1.86,.89,-.04],[s*1.92,.89,-.04],[s*1.73,.49,-.09],[s*1.68,.55,-.09]],web,'cloth')
}

function liner(k,i,s,c){
  const panel=(j,r)=>{
    const u=j/10,v=r/4
    const y=1.86-.17*sin(PI*u)-v*(1.5+.066*sin(j*2+i))
    return [s*(.2+3.33*(u-.5)),y,-3.43+.072*sin(v*PI)+.053*sin(j*4.7+.2*r)]
  }
  for(let j=0;j<10;j++)for(let r=0;r<4;r++){
    const repair=j>=1+i%3&&j<3+i%3&&r===2
    k.face([panel(j,r),panel(j+1,r),panel(j+1,r+1),panel(j,r+1)],
      repair?orange:j===7?web:r===0?teal:c,'cloth')
  }
  for(const j of [0,5,10]){
    const [x,y,z]=panel(j,0)
    k.rod([x,y-.07,z+.02],[x,2.21,-3.58],.023,web,4,'cloth')
    k.box(x,y-.042,z+.043,.084,.099,.025,tin)
  }
}

function bedding(k,i){
  // A flattened field quilt over a groundsheet, with a strapped roll at
  // the foot or one corner thrown back to expose its discoloured lining.
  const c=[teal,0x7a473b,0x7a815d,0x735843][i%4]
  k.box(0,.037,0,1.01,.061,2.25,ash,'cloth')
  k.ball(0,.149,-.872,.37,.107,.21,khaki,'cloth',7,4)
  const p=(j,r)=>{
    const x=[-.47,-.37,-.18,.09,.34,.471][j]
    return [x+.019*sin(i+r*1.76),.081+.123*sin(PI*j/5)+.022*cos(j+r*2),
      -.66+.25*r+.038*sin(j*2.8+i)+.026*sin(r)]
  }
  for(let r=0;r<7;r++)for(let j=0;j<5;j++){
    const a=p(j,r),b=p(j+1,r),d=p(j+1,r+1),e=p(j,r+1)
    k.face([a,b,d,e],r===0?khaki:r===5&&j<2?web:j===4?slate:c,'cloth')
    if(r===6)k.face([e,d,[d[0],.066,d[2]],[e[0],.066,e[2]]],web,'cloth')
  }
  if(i%3===1){
    k.face([[-.43,.12,-.54],[-.03,.28,-.68],[.35,.19,-.4],[-.19,.26,-.02]],khaki,'cloth')
    k.face([[-.43,.12,-.54],[-.19,.26,-.02],[-.49,.097,-.13]],web,'cloth')
  }else{
    k.rod([-.399,.32,.82],[.399,.32,.82],.157,flies[i%flies.length],8,'cloth')
    for(const s of [-1,1]){
      k.rod([.22*s,.32,.82],[.282*s,.32,.82],.167,ink,8,'cloth')
      k.box(.25*s,.32,.98,.077,.066,.023,tin)
      k.rod([.399*s,.32,.82],[.408*s,.32,.82],.092,web,6,'cloth')
    }
  }
}

function effects(k,i){
  if(i%3===0){
    // Field helmet with a patched ear guard, its visor against the dirt.
    k.ball(0,.174,0,.221,.194,.233,slate,'iron',8,5)
    k.ball(0,.125,.101,.196,.121,.175,ink,'iron',8,4)
    for(const s of [-1,1]){
      const ear=[[s*.039,.317,.08],[s*.178,.251,.078],[s*.181,.456,-.026]]
      k.face(ear,s===1?orange:tin)
      for(let j=0;j<3;j++)k.face([ear[j],ear[(j+1)%3],[s*.134,.286,-.152]],slate)
      k.box(.208*s,.168,0,.047,.117,.154,orange)
    }
  }else{
    // Flat battery pack with a salvaged connector, or a field ration tin.
    k.box(0,.134,0,.564,.253,.364,i%3===2?teal:orange)
    k.box(0,.253,0,.582,.06,.378,ink)
    for(const s of [-1,1]){
      k.box(s*.188,.147,0,.052,.278,.395,web,'cloth')
      k.box(s*.188,.202,.205,.079,.072,.021,tin)
    }
    k.box(0,.131,.193,.215,.103,.027,slate)
    k.box(-.039,.132,.212,.087,.032,.014,khaki)
    if(i%3===2){
      k.rod([.083,.121,.199],[.083,.121,.283],.036,tin,6)
      k.rod([.083,.121,.283],[.064,.021,.41],.017,ink,5)
      k.rod([.064,.021,.41],[.39,.021,.334],.017,ink,5)
      k.box(.399,.033,.334,.105,.058,.077,orange)
    }else{
      k.rod([.037,.283,.033],[.037,.452,.033],.083,tin,7)
      k.rod([.037,.446,.033],[.037,.456,.033],.066,ink,7)
    }
  }
}

export function bivouac(k,index){
  const s=index%2?1:-1,c=flies[index%flies.length]
  curtain(k,index,index%3?s:-s,c)
  if(index%3===1)curtain(k,index+1,-s,teal)
  liner(k,index,s,index%2?teal:c)
  bedding(k.at(s*1.28,0,-1.89+.17*cos(index*4),.108*sin(index)),index)
  effects(k.at(-s*1.35,0,-1.53+.57*sin(index*2),.56*cos(index)),index)
}
