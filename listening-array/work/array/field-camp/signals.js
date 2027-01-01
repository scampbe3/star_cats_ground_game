// The fold-up forward command post. +Z is the opening of the field shelter.
import {campSites} from './camp-solids.js'
const {PI,sin,cos}=Math
const caseBlue=0x404d51, bare=0xb29f89, ink=0x19191e, black=0x0f1219,
  ash=0x51484a, web=0x79503a, amber=0xffb134, copper=0xb06232,
  orange=0xea812b, cyan=0x79deda, trim=0x836a53
const wire=(k,p,r=.015,c=ink,mat='iron',n=6)=>{
  for(let i=1;i<p.length;i++)k.rod(p[i-1],p[i],r,c,n,mat)
}
const knob=(k,x,y,z,r,c,d=.025)=>k.rod([x,y,z],[x,y,z+d],r,c,9)

function transit(k,c=caseBlue,handle=true){
  k.box(0,.239,0,.683,.442,.417,c)
  k.box(0,.363,0,.7,.023,.43,ink)
  k.box(0,.405,0,.691,.056,.418,c)
  if(handle)k.box(0,.543,0,.247,.026,.045,ink)
  for(const s of [-1,1]){
    k.box(s*.266,.237,0,.04,.471,.438,ash)
    if(handle)k.box(s*.112,.489,0,.024,.096,.045,trim)
    k.box(s*.157,.367,.221,.074,.117,.029,trim)
    k.box(s*.157,.367,.239,.042,.057,.012,ink)
    for(const t of [-1,1])for(const y of [.056,.416]){
      k.box(s*.307,y,.176*t,.11,.096,.096,bare)
    }
  }
  k.box(0,.218,.216,.258,.097,.032,ash)
  k.box(0,.212,.234,.22,.061,.019,ink)
  for(let i=0;i<3;i++)k.box(0,.19+.022*i,.247,.172,.007,.008,trim)
}

// Aim out through the shelter mouth. One repaired petal is a darker alloy.
function antenna(k){
  transit(k,caseBlue,false)
  k.box(0,.515,0,.423,.106,.305,trim)
  k.box(0,.574,0,.28,.031,.258,ink)
  k.rod([0,.56,0],[0,1.13,-.082],.064,ash)
  for(const x of [-.153,.153]){
    k.rod([x,.575,0],[0,.85,-.042],.026,bare)
    k.rod([x,.56,-.13],[x,.57,.13],.023,caseBlue)
  }
  k.rod([-.13,1.052,-.064],[.13,1.052,-.064],.102,trim,10)
  k.rod([-.154,1.052,-.064],[.154,1.052,-.064],.064,ink,8)
  const a=k.at(0,1.104,-.052,.47,-.55)
  const p=(i,r,z)=>[r*sin(i*PI/6),r*cos(i*PI/6),z]
  for(let i=0;i<12;i++){
    const b=i+.986,edge=n=>p(n,.49,.177)
    a.face([p(i,.118,0),p(b,.118,0),p(b,.312,.044),p(i,.312,.044)],i%3?bare:0x91847e)
    a.face([p(i,.312,.044),p(b,.312,.044),edge(b),edge(i)],i===8?trim:i%3?bare:0x928581)
    a.rod(edge(i),edge(b),.016,ash)
    a.rod(p(i,.306,.038),edge(i),.011,ash)
    if(i%4===1)a.rod(p(i,.421,.137),[0,0,.385],.009,ink)
    a.rod(p(i,.117,0),p(i,.312,.045),.009,ash)
  }
  a.rod([0,0,-.075],[0,0,.024],.126,ash,12)
  a.rod([0,0,.024],[0,0,.036],.087,ink,12)
  a.rod([0,0,.334],[0,0,.433],.053,copper,8)
  a.rod([0,0,.42],[0,0,.46],.05,ink)
  knob(k,.107,.225,.222,.045,ink,.087)
  wire(k,[[.107,.225,.3],[.15,.095,.405],[.27,.026,.476],[.432,.026,.463],
    [.526,.026,.328],[.553,.026,.118],[.507,.025,-.249],[.346,.025,-.981],
    [.533,.025,-1.638],[1.21,.025,-2.087],[1.44,.23,-2.09],[1.49,1.04,-1.914]],.023)
}

function table(k){
  for(const s of [-1,1]){
    const x=s*.635
    for(const d of [-1,1]){
      k.box(x,.027,d*.32,.087,.052,.112,trim)
      k.rod([x+.025*d,.038,d*.32],[x+.025*d,.777,-d*.31],.033,0x76675c,6)
      k.box(x,.786,d*.36,.14,.091,.085,bare)
    }
    k.rod([x-.055,.41,0],[x+.055,.41,0],.049,ash)
    k.rod([x,.426,.015],[s*.32,.76,.02],.024,ash)
  }
  // Salvaged timber bench top, with a shallow lip for the charts.
  k.box(0,.785,.009,1.413,.072,.844,trim)
  for(let i=0;i<5;i++)k.box(0,.824,-.33+i*.19,1.383,.014,.186,i%2?0x92684a:0x956f50,'wood')
  k.box(0,.768,.476,1.383,.1,.116,0x624732,'wood')
  for(const x of [-.59,.59]){
    k.box(x,.774,.478,.098,.133,.136,bare)
    knob(k,x,.772,.544,.015,ink,.008)
  }
}

function transceiver(k){
  k.box(0,.258,0,1.02,.485,.561,caseBlue)
  k.box(0,.259,.275,.917,.421,.065,ink)
  for(const x of [-.473,.473]){
    k.box(x,.256,0,.108,.502,.612,trim)
    for(const y of [.066,.449]){
      k.box(x,y,.255,.119,.13,.124,bare)
      knob(k,x,y,.311,.016,ink,.013)
    }
    k.box(x,.26,.335,.036,.323,.037,ink)
    k.box(x,.26,.345,.038,.23,.03,0x52494a)
  }
  for(let i=0;i<6;i++)k.box(-.197,.479,-.169+i*.054,.267,.074,.023,ash)
  k.box(-.052,.322,.309,.531,.189,.026,trim)
  k.box(-.052,.322,.325,.494,.162,.013,0x452221)
  k.box(-.052,.309,.336,.471,.004,.003,0xe77c2b,'lit')
  for(let i=0;i<39;i++){
    const x=-.275+i*.0117
    const h=.009+.094*(.5+.5*sin(i*52))**3*(.71+.53*cos(i*6))
    k.box(x,.313,.339,.006,h,.005,amber,'lit')
  }
  for(const [x,y,r] of [[-.354,.307,.052],[-.355,.149,.048],[.312,.151,.067],[.295,.324,.041],[-.204,.133,.041],[-.086,.133,.041]]){
    knob(k,x,y,.31,r,trim)
    knob(k,x,y,.335,r*.73,0x342f2d)
    k.box(x+.006,y+.016,.362,.008,r*.61,.006,bare)
  }
  for(let i=0;i<3;i++)k.box(.018+.053*i,.129,.323,.034,.024,.043,i===1?amber:copper,i===1?'lit':'iron')
  // Spare field receiver strapped to the pack.
  const top=k.at(.168,.51,.012,-.045)
  top.box(0,.133,0,.455,.26,.407,ash)
  top.box(0,.132,.205,.385,.208,.018,ink)
  top.box(0,.168,.216,.292,.066,.013,0xdd6a1c,'lit')
  top.box(-.025,.165,.227,.174,.012,.014,0xffc356,'lit')
  for(const s of [-1,1]){
    top.box(.2*s,.137,0,.041,.28,.431,trim)
    knob(top,s*.131,.073,.219,.029,bare)
  }
  top.box(0,.07,.219,.148,.036,.02,web)
  for(let i=0;i<3;i++)top.box(-.047+i*.048,.072,.235,.026,.02,.021,orange)
  k.rod([-.412,.496,-.209],[-.488,.972,-.233],.013,ink)
  k.rod([-.413,.497,-.209],[-.433,.615,-.211],.022,trim)
}

function routeDisplay(k){
  // Hinged terrain display and a route that stops at the crossing.
  const q=k.at(0,.047,.158,0,-.55)
  const amberLine=0xff9b2f
  for(const [x,w] of [[-.139,.935],[.487,.257]]){
    q.box(x,.353,0,w,.711,.069,trim)
    q.box(x,.353,.039,w-.061,.64,.029,ink)
    q.box(x,.353,.058,w-.094,.618,.016,0x283149,'plain')
    for(const s of [-1,1])for(const y of [.036,.676]){
      q.box(x+s*(w*.5-.044),y,.026,.091,.08,.075,bare)
      knob(q,x+s*(w*.5-.044),y,.065,.009,ink,.007)
    }
    for(let j=0;j<4;j++)q.box(x,.128+.144*j,.069,w-.11,.003,.003,0x444959,'plain')
  }
  for(let j=0;j<7;j++)q.box(-.487+.117*j,.353,.069,.003,.599,.003,0x444959,'plain')
  for(const y of [.162,.536])q.rod([.344,y-.065,.024],[.344,y+.065,.024],.037,ash)
  const road=(pts,c,r=.004,z=.077,m='plain')=>wire(q,pts.map(([x,y])=>[x,y,z]),r,c,m,4)
  road([[-.547,.114],[-.414,.185],[-.255,.194],[-.121,.299],[.063,.365],[.168,.501],[.27,.529]],0x78939a,.006)
  road([[-.514,.629],[-.418,.522],[-.469,.497],[-.38,.349],[-.334,.268],[-.374,.125]],0x8b7971)
  road([[.241,.627],[.132,.532],[.069,.548],[-.109,.484],[-.217,.541],[-.418,.521]],0x716f7c)
  road([[.435,.619],[.509,.487],[.432,.287],[.453,.206],[.529,.118]],0x828594)
  for(const d of [0,.023]){
    const path=[[-.54,.45],[-.362,.45],[-.252,.44],[-.214,.405],[-.135,.282],[-.096,.253],[.024,.23],[.097,.23]]
    road(path.map(([x,y])=>[x,y+d]),amberLine,.008,.087,'lit')
    road([[.179,.23+d],[.261,.238+d]],amberLine,.008,.087,'lit')
  }
  road([[.13,.187],[.147,.286]],0xffde78,.009,.091,'lit')
  k.box(0,.036,.263,1.214,.07,.231,trim)
  k.box(0,.077,.285,1.136,.013,.171,ink)
  k.box(.365,.04,.382,.221,.024,.016,cyan,'lit')
  for(const x of [-.375,-.223,-.071])k.box(x,.087,.296,.098,.016,.042,web)
}

function fieldChair(k){
  // Slack webbing between the two rails of a folding camp chair.
  const h=k.at(0,0,.22)
  for(const s of [-1,1]){
    const x=s*.275
    h.rod([x,.019,.244],[x,.48,-.215],.034,web,4,'wood')
    h.rod([x-s*.046,.019,-.227],[x-s*.046,.48,.221],.034,web,4,'wood')
    h.rod([x-s*.06,.247,0],[x+s*.037,.247,0],.037,bare)
    h.rod([x,.472,-.212],[x,.845,-.291],.023,bare)
    h.rod([-.3,.479,s*.219],[.3,.479,s*.219],.024,web)
  }
  const p=(x,z)=>[x,.435+.044*(z/.219)**2,z]
  for(let i=-2;i<2;i++){
    const a=i*.1095,b=(i+1)*.1095
    h.face([p(-.263,a),p(.263,a),p(.263,b),p(-.263,b)],0xb59268,'cloth')
  }
  h.face([[-.275,.631,-.246],[.275,.631,-.246],[.275,.819,-.285],[-.275,.819,-.285]],0x746048,'cloth')
}

function headset(k){
  for(const s of [-1,1]){
    const p=k.at(s*.102,.071,.027,0,0,s*.21)
    p.rod([-.036,0,0],[.036,0,0],.073,ink,10)
    p.rod([s*.038,0,0],[s*.059,0,0],.062,copper,9)
    p.rod([s*.059,0,0],[s*.065,0,0],.045,trim,9)
  }
  const band=[]
  for(let i=0;i<=10;i++)band.push([.147*cos(PI*i/10),.079,-.028-.144*sin(PI*i/10)])
  wire(k,band,.015,ink)
  wire(k,band.slice(3,8),.024,ash)
  wire(k,[[.131,.089,.022],[.129,.066,.122],[.06,.042,.159]],.007,trim)
  k.ball(.063,.047,.163,.024,.013,.019,ink)
}

function taskLamp(k){
  // The lamp hangs from a clip on the crossbeam just over the receiver.
  k.box(-.95,2.278,-1.812,.111,.19,.279,ink)
  wire(k,[[-.95,2.27,-1.68],[-.95,2.13,-1.68],[-.89,2.047,-1.73],[-.867,1.99,-1.75]],.017)
  const hood=k.at(-.83,1.881,-1.75,0,-.1,.33)
  hood.rod([0,.037,0],[0,.144,0],.056,ash,9)
  for(let j=0;j<12;j++){
    const pt=(i,r,y)=>[r*sin(i*PI/6),y,r*cos(i*PI/6)]
    hood.face([pt(j,.055,.072),pt(j+1,.055,.072),pt(j+1,.18,-.036),pt(j,.18,-.036)],0x37302b)
  }
  hood.rod([0,-.036,0],[0,-.04,0],.174,0xffad43,12,'lit')
  hood.ball(0,-.04,0,.065,.067,.065,0xffedb0,'lit')
  k.light(-.83,1.81,-1.75,1.6)
}

function chart(k){
  // A crimped paper chart, folded over the lip. Its marks follow the creases.
  const rows=[[-.126,0],[.018,.015],[.136,.003],[.225,-.044]]
  for(let i=1;i<rows.length;i++){
    const [z,y]=rows[i-1],[u,v]=rows[i]
    k.face([[-.415,y,z],[.415,y,z],[.415,v,u],[-.415,v,u]],i===2?0xc9b38e:0xd6c29a,'cloth')
    for(let j=-2;j<3;j++){
      const x=.137*j
      k.rod([x,y+.003,z],[x,v+.003,u],.002,0x9c886d,4)
    }
  }
  for(const s of [-1,1])wire(k,[[-.38,.01,-.072],[-.16,.018,.018],[-.102,.015,.058],
    [.094,.014,.064],[.235,.019,.018],[.314,.014,-.032]].map(([x,y,z])=>[x,y,z+s*.012]),.005,0x8a4c31,'plain',4)
  k.rod([-.264,.025,-.048],[-.035,.025,-.089],.008,0xe69037,6,'wood')
}

function deskKit(k){
  headset(k.at(-.433,.841,-1.624,-.32))
  wire(k,[[-.557,.905,-1.661],[-.576,.861,-1.527],[-.591,.795,-1.496],[-.62,.343,-1.512],
    [-.713,.204,-1.549],[-.854,.252,-1.572],[-.953,.654,-1.593],[-.947,.84,-1.531],
    [-.942,.862,-1.701],[-.921,.985,-1.836]],.012)
  chart(k.at(.643,.839,-1.633,-.066))
  const cup=k.at(1.167,.833,-1.663,-.22)
  cup.rod([0,0,0],[0,.172,0],.073,0xd3c0a0,12)
  cup.rod([0,.166,0],[0,.177,0],.076,ink,12)
  cup.rod([0,.177,0],[0,.179,0],.063,0x492d1c,12)
  wire(cup,[[.066,.133,0],[.118,.133,0],[.128,.116,0],[.128,.066,0],[.11,.044,0],[.067,.044,0]],.009,0xc2aa8c)
  // Spare cable drum at the left leg.
  const reel=k.at(-1.149,0,-1.57)
  for(const y of [.025,.32])reel.rod([0,y-.02,0],[0,y+.02,0],.191,web,12,'wood')
  for(let i=0;i<8;i++)reel.rod([0,.043+i*.032,0],[0,.073+i*.032,0],.153,i%2?ink:black,12)
  reel.rod([0,.339,0],[0,.356,0],.05,ash,8)
  wire(reel,[[.079,.231,.126],[.088,.172,.137],[.091,.092,.133]],.021,0xad8956,'cloth')
}

export function signals(k){
  const [dx,dz,da]=campSites.dish
  antenna(k.at(dx,0,dz,da))
  table(k.at(-.535,0,-2.065))
  table(k.at(.907,0,-2.065))
  transceiver(k.at(-.568,.834,-2.197))
  routeDisplay(k.at(.882,.834,-2.184))
  taskLamp(k)
  deskKit(k)
  const [cx,cz,ca]=campSites.operator,[sx,sz,sa]=campSites.radioStack
  fieldChair(k.at(cx,.001,cz,ca))
  transit(k.at(.532,0,-2.1,-.07,0,0,.86))
  transit(k.at(1.954,0,-2.282,-.17,0,0,.82),trim)
  const rack=k.at(sx,0,sz,sa)
  for(const x of [-.363,.363])for(const z of [-.228,.228])rack.box(x,.744,z,.043,1.49,.043,trim)
  for(const [i,color] of [ash,caseBlue,0x995320].entries()){
    rack.box(0,.046+i*.484,0,.751,.048,.46,web,'wood')
    transit(rack.at(0,.07+i*.484,0,.052*sin(i*13),0,0,.793),color)
  }
  // Fresh cells left docked beneath the chart.
  const pack=k.at(1.027,.025,-1.629,-.17,-.444)
  pack.box(0,.18,0,.451,.338,.144,ash)
  for(const s of [-1,1]){
    const x=s*.104
    pack.box(x,.181,.081,.171,.301,.08,ink)
    pack.box(x,.18,.133,.126,.24,.043,orange)
    pack.box(x,.259,.161,.091,.02,.013,trim)
  }
  const cell=k.at(-.003,.909,-1.82,.172)
  cell.box(0,0,0,.345,.139,.154,caseBlue)
  cell.box(0,0,.078,.208,.065,.016,cyan,'lit')
  for(const s of [-1,1])cell.box(.143*s,0,0,.054,.153,.16,bare)
}
