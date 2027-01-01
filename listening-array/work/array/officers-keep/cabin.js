// Local +Z looks out through the hatch. Keep the middle of the room open,
// with all fixtures secured to the hull or to a deck mounting plate.
export function cabin(ctx,variant){
 const {T,box,beam,poly,mesh,solid,flare,point,shadow}=ctx
 const sides=[-1,1]
 const bar=(a,b,r,m,r2=r)=>{
   const p=new T.Vector3(...a),q=new T.Vector3(...b)
   const o=mesh(new T.CylinderGeometry(r2,r,p.distanceTo(q),10),m)
   o.position.lerpVectors(p,q,.5)
   o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),q.sub(p).normalize())
 }
 function drawer(x,y,z,w,h){
   box(x,y,z,w,h,.05,'graphite')
   box(x,y,z+.03,w-.045,h-.046,.028,'locker')
   const r=Math.min(.125,w*.17)
   box(x,y+h*.19,z+.05,2*r+.027,.06,.021,'deep')
   bar([x-r,y+h*.19,z+.078],[x+r,y+h*.19,z+.078],.016,'bronze')
   for(const s of sides)box(x+r*s,y+h*.19,z+.059,.026,.036,.05,'copper')
 }
 // Recessed transverse lamps, and a heavy collar around the rear bulkhead.
 for(const z of [-1.8,-4.85]){
   box(0,3.785,z,5.58,.23,.39,'roof')
   box(0,3.64,z,2.24,.1,.34,'deep')
   for(const x of [-.7,0,.7])box(x,3.58,z,.62,.026,.19,'light')
   flare(0,3.55,z,3.8,1.08,0xff7918,.3,true)
 }
 for(const s of sides){
   beam([s*2.68,2.72,-6.22],[s*1.99,3.62,-6.22],.21,.18,'metal')
   box(s*2.66,1.38,-6.22,.22,2.76,.2,'metal')
   box(s*2.73,.13,-3.41,.095,.26,5.86,'seal')
   box(s*2.73,3.29,-3.41,.095,.16,5.86,'metal')
   box(s*2.675,3.23,-3.41,.025,.017,5.86,'copper')
 }
 box(0,3.61,-6.22,4.1,.21,.2,'metal')
 box(0,2.87,-6.38,4.9,.11,.11,'seal')
 for(const x of [-.138,0,.138])box(x,3.12,-6.37,.074,.18,.075,'light')
 flare(0,3.12,-6.3,.92,.41,0xff770d,.5)
 point(.05,2.92,-4.35,15,5.9,0xffbf83)

 // Narrow berth. The frame folds up on two triangular brackets, with a
 // strapped, thin folded blanket at the foot and one headrest.
 const zBed=-2.77
 box(-2.73,1.46,zBed,.109,2.09,2.91,'deep')
 box(-2.66,1.63,zBed,.07,1.65,2.67,'console')
 box(-2.6,2.07,zBed,.07,.68,2.5,'wine')
 box(-2.546,1.72,zBed,.046,.026,2.59,'copper')
 box(-2.565,1.384,zBed,.16,.15,1.2,'seal')
 box(-2.476,1.384,zBed,.024,.055,1.07,'light')
 const light=flare(-2.458,1.38,zBed,1.89,.54,0xff8423,.54)
 light.rotation.y=Math.PI/2
 for(const s of sides){
   const z=zBed+s*1.08
   beam([-2.66,.12,z],[-1.79,.57,z],.095,.085,'locker')
   box(-2.65,.32,z,.11,.64,.14,'graphite')
   box(-2.595,1.52,zBed+s*1.39,.21,2.25,.085,'locker')
   bar([-1.713,.573,z],[-1.656,.573,z],.048,'bronze')
 }
 box(-2.14,.605,zBed,1.133,.145,2.73,'console')
 box(-1.563,.616,zBed,.03,.034,2.715,'copper')
 for(const dz of [-1.15,-.9,.9,1.15])box(-1.54,.62,zBed+dz,.02,.074,.041,'bronze')
 const pad=(z,len,y,h,w,m,r)=>{
   const x=-2.124,d=w/2
   poly([[x-d,y],[x+d,y],[x+d-.023,y+h-.023],[x+d-.075,y+h],
         [x-d+.075,y+h],[x-d+.023,y+h-.023]],z-len/2,z+len/2,m,r)
 }
 pad(zBed,2.605,.68,.111,1.018,'cloth',.018)
 pad(zBed-.962,.465,.803,.103,.817,'cloth',.037)
 pad(zBed+.373,1.858,.74,.115,1.027,'pad',.024)
 pad(zBed-.451,.185,.808,.075,1.05,'pad',.012)
 for(const z of [zBed+1.03,zBed+1.11])pad(z,.041,.816,.049,1.064,'graphite',.006)
 solid(-2.79,-1.545,0,.85,-4.13,-1.41,'deck')
 solid(-2.79,-2.485,.85,2.61,-4.21,-1.33)
 shadow(-2.15,0,zBed,2.1,3.92,0,.97)

 // Open uniform locker, backlit beneath the lintel. The dark zip jacket,
 // twin red collar tabs, service belt and pocketed trousers hang separately.
 const locker=1.398
 box(locker,1.345,-6.38,2.128,2.69,.127,'graphite')
 box(locker,1.42,-6.3,1.97,2.16,.043,'locker')
 box(locker,1.51,-6.272,.025,2.01,.023,'console')
 for(const s of sides){
   box(locker+s*1.044,1.34,-6.06,.104,2.68,.768,'console')
   box(locker+s*.983,1.517,-5.68,.016,2.11,.022,'copper')
   drawer(locker+s*.496,.247,-5.765,.981,.38)
 }
 box(locker,.228,-6.064,2.03,.456,.661,'deep')
 box(locker,.47,-6.052,2.05,.06,.764,'alloy')
 box(locker,2.623,-6.051,2.103,.144,.769,'console')
 box(locker,2.54,-5.896,1.17,.025,.196,'light')
 flare(locker,2.47,-5.835,1.71,.56,0xff9b34,.35)
 bar([.4,2.337,-6.016],[2.4,2.337,-6.016],.026,'copper')
 for(const x of [.948,1.948]){
   const ring=mesh(new T.TorusGeometry(.048,.009,4,12,Math.PI*1.63),'bronze')
   ring.rotation.y=Math.PI/2;ring.rotation.z=-1.45
   ring.position.set(x,2.337,-6.016)
   box(x,2.219,-6.014,.019,.161,.019,'bronze')
   box(x,2.139,-6.02,.584,.045,.057,'copper')
 }
 const xj=.948,xp=1.948
 const cloth=(x,s,pts,z,front,m,b=.008)=>
   poly(pts.map(([dx,y])=>[x+dx*s,y]),z,front,m,b)
 cloth(xj,1,[[-.286,1.056],[.286,1.056],[.267,1.36],[.33,1.97],[.15,2.057],
   [-.15,2.057],[-.33,1.97],[-.267,1.36]],-6.105,-5.91,'graphite',.018)
 box(xj,1.503,-5.882,.011,.831,.015,'alloy')
 box(xj,1.885,-5.871,.026,.052,.014,'copper')
 box(xj,1.08,-5.991,.626,.084,.247,'deep')
 box(xj,1.08,-5.853,.114,.087,.025,'bronze')
 box(xj,1.08,-5.834,.083,.056,.014,'seal')
 box(xp,2.079,-6.024,.524,.101,.165,'deep')
 for(const s of sides){
   cloth(xj,s,[[.225,1.68],[.294,1.972],[.383,1.93],[.483,1.309],[.33,1.27]],
     -6.083,-5.907,'graphite',.017)
   box(xj+s*.409,1.294,-5.995,.164,.09,.21,'console').rotation.z=s*.18
   cloth(xj,s,[[.013,1.919],[.023,2.049],[.106,2.117],[.168,2.035]],
     -6.111,-5.865,'console')
   for(const y of [2.014,2.049])box(xj+s*.086,y,-5.85,.083,.019,.018,'red').rotation.z=s*.58
   box(xj+s*.177,1.288,-5.875,.02,.145,.014,'deep').rotation.z=s*.415
   box(xj+s*.199,1.08,-5.856,.041,.104,.026,'console')
   cloth(xp,s,[[0,2.057],[.232,2.057],[.294,1.671],[.25,.718],[.081,.718],[0,1.691]],
     -6.117,-5.946,'graphite',.015)
   box(xp+s*.169,.706,-6.035,.182,.087,.178,'console')
   box(xp+s*.21,1.593,-5.902,.173,.231,.073,'console')
   box(xp+s*.21,1.679,-5.86,.184,.07,.04,'graphite')
 }
 shadow(locker,0,-5.98,3.36,1.85,0,.98)
 solid(.298,2.494,0,2.71,-6.45,-5.66)

 // Service locker by the hatch with a recessed latch, air slots and a
 // compact floor-mounted kit case beside it.
 box(2.419,1.258,-1.458,.681,2.516,1.389,'console')
 box(2.071,2.467,-1.458,.023,.026,1.34,'alloy')
 for(const s of sides){
   const z=-1.458+s*.33
   box(2.061,1.254,z,.065,2.328,.637,'locker')
   box(2.019,1.13,z-s*.207,.036,.371,.1,'graphite')
   box(1.991,1.13,z-s*.207,.04,.252,.032,'bronze')
   for(const y of [.39,1.89])box(2.014,y,z+s*.31,.039,.112,.044,'alloy')
   for(let j=0;j<4;j++)box(2.023,2.21-j*.056,z,.032,.026,.398,'graphite')
   box(2.021,1.837,z,.026,.107,.267,'console')
   box(2.004,1.837,z,.018,.058,.223,'alloy')
   box(2.023,.273,z,.025,.079,.625,'wine')
 }
 solid(1.991,2.79,0,2.51,-2.15,-.763)
 shadow(2.335,0,-1.46,1.68,2.26,0,.96)

 // Recessed air return and the panel for servicing its filter above the case.
 const cz=-3.408
 const panel=(x,w,y0,y1,c,m)=>{
   const plate=poly([[cz-w,y0],[cz+w,y0],[cz+w,y1-c],[cz+w-c,y1],
      [cz-w+c,y1],[cz-w,y1-c]],-x-.026,-x,m,.004)
   plate.rotation.y=-Math.PI/2
 }
 panel(2.769,1.061,.85,2.644,.256,'graphite')
 panel(2.746,1.016,.9,2.599,.231,'metal')
 panel(2.725,.937,1.59,2.525,.199,'console')
 panel(2.702,.828,1.721,2.429,.164,'graphite')
 for(let i=0;i<6;i++){
   const w=1.563-Math.max(0,i-3)*.105
   box(2.672,1.788+.109*i,cz,.098,.039,w,'locker').rotation.z=.286
 }
 box(2.726,1.3,cz,.044,.405,1.817,'console')
 box(2.699,1.3,cz,.026,.283,1.672,'wine')
 box(2.682,1.186,cz,.015,.023,1.673,'copper')
 for(const s of sides){
   const z=cz+s*.77
   box(2.656,1.304,z,.044,.149,.069,'alloy')
   box(2.738,1.743,cz+s*1.143,.103,2.949,.054,'seal')
 }
 box(2.266,.27,cz,.883,.531,1.57,'case')
 box(2.266,.53,cz,.909,.116,1.595,'graphite')
 box(2.266,.593,cz,.806,.021,1.5,'case')
 for(const s of sides){
   const z=cz+.595*s
   box(2.266,.6,z,.931,.034,.062,'copper')
   box(1.799,.318,z,.037,.59,.062,'copper')
   box(1.773,.448,z,.041,.109,.104,'bronze')
   box(1.754,.464,z,.018,.021,.059,'graphite')
   for(const y of [.087,.521])box(1.82,y,cz+.749*s,.058,.102,.077,'console')
 }
 box(1.8,.315,cz,.056,.145,.405,'graphite')
 bar([1.741,.345,cz-.161],[1.741,.345,cz+.161],.022,'alloy')
 solid(1.798,2.714,0,.62,-4.211,-2.61,'deck')
 shadow(2.327,0,-3.4,1.84,2.4,0,.89)
 if(variant===0)repairBay()
 else writingStation()

 function repairBay(){
   // Segmented metal chair. The arm rests on an inclined maintenance tray.
   const x=-1.777,z=-5.506
   box(x,.226,z,.98,.45,.95,'console')
   drawer(x,.223,z+.485,.744,.355)
   box(x,.499,z,1.058,.119,.99,'locker')
   box(x,.564,z,.864,.036,.867,'pad')
   for(let i=0;i<4;i++){
     const y=.723+i*.29,d=-5.888-i*.068
     box(x,y,d,.862,.276,.102,'pad').rotation.x=-.231
     for(const s of sides)bar([x+s*.374,y,d+.042],[x+s*.374,y,d+.068],.015,'copper')
   }
   for(const s of sides){
     const X=x+s*.54
     beam([X,.31,-5.798],[X,1.777,-6.123],.117,.17,'console')
     box(X,.448,z+.37,.138,.892,.174,'console')
     box(X,.866,z,.152,.123,.873,'locker')
     box(X,.76,z+.46,.086,.044,.019,'light')
   }
   solid(x-.615,x+.615,0,.939,-6.25,-5.001,'deck')
   solid(x-.585,x+.585,.939,1.798,-6.25,-5.86)
   shadow(x,0,z,2.22,1.956,0,.94)
   box(-.454,.378,-5.769,1.289,.753,.863,'graphite')
   for(const a of [-.773,-.133])for(const y of [.207,.553])drawer(a,y,-5.315,.617,.333)
   solid(-1.128,.23,0,1.154,-6.3,-5.154,'deck')
   box(-.45,.838,-5.723,1.392,.087,1.077,'console').rotation.x=.236
   box(-.45,.886,-5.734,1.312,.032,1.011,'pad').rotation.x=.236
   for(const s of sides)box(-.45+s*.679,.916,-5.734,.041,.12,1.085,'copper').rotation.x=.236
   for(const a of [-.3,-.154,-.008]){
     const jaw=mesh(new T.TorusGeometry(.046,.009,5,10),'bronze')
     jaw.position.set(a,.861,-5.512);jaw.rotation.x=Math.PI/2+.236
     bar([a,.85,-5.472],[a,.808,-5.31],.012,'bronze')
   }
   // Short socket, tapering forearm shell, wrist and jointed digits.
   const rod=(a,b,r,m,r2)=>bar([a,1.059,-5.849],[b,1.059,-5.849],r,m,r2)
   rod(.118,-.04,.133,'graphite')
   rod(.082,.042,.14,'bronze')
   rod(-.032,-.416,.139,'alloy',.079)
   rod(-.089,-.114,.14,'graphite')
   rod(-.414,-.509,.083,'deep')
   rod(-.446,-.477,.093,'copper')
   box(-.594,1.044,-5.847,.175,.117,.229,'locker').rotation.x=.235
   for(let k=0;k<4;k++){
     const d=-5.937+k*.056,y=1.053-k*.012,u=-.776+(k===3?.041:0)
     bar([-.68,y,d],[u,y-.013,d],.027,'alloy')
     bar([u,y-.013,d],[u-.093,y-.056,d],.021,'locker')
   }
   bar([-.536,1.039,-5.777],[-.649,.996,-5.653],.03,'alloy')
   bar([-.649,.996,-5.653],[-.721,.968,-5.666],.023,'locker')
   box(-.487,2.087,-6.321,.912,.558,.17,'console')
   for(const x of [-.756,-.227]){
     bar([x,1.945,-6.252],[x,1.945,-6.133],.09,'copper')
     beam([x,1.945,-6.124],[x,1.773,-5.925],.067,.067,'locker')
     bar([x,1.773,-5.925],[x,1.517,-5.852],.024,'alloy',.012)
   }
   beam([-.471,2.257,-6.264],[-.471,2.23,-5.498],.102,.117,'locker')
   box(-.471,2.171,-5.43,.515,.134,.344,'console')
   for(const a of [-.603,-.471,-.339])box(a,2.097,-5.43,.108,.02,.257,'light')
   flare(-.471,2.065,-5.41,1.126,.502,0xff8d2c,.52)
 }

 function writingStation(){
   // Bolted swivel seat and compact chart terminal.
   const x=-.985,z=-4.846
   box(x,.022,z,.505,.044,.496,'console')
   for(const s of sides)for(const k of sides)
     bar([x+s*.192,.042,z+k*.192],[x+s*.192,.068,z+k*.192],.028,'copper')
   bar([x,.04,z],[x,.465,z],.079,'alloy')
   bar([x,.086,z],[x,.184,z],.113,'graphite')
   box(x,.481,z,.682,.073,.575,'console')
   box(x,.528,z,.606,.032,.511,'pad')
   for(const s of sides)beam([x+s*.249,.45,z+.203],[x+s*.249,1.089,z+.375],.041,.045,'copper')
   box(x,.935,z+.339,.671,.462,.084,'pad').rotation.x=.243
   solid(x-.345,x+.345,0,.541,z-.299,z+.284,'deck')
   solid(x-.345,x+.345,.541,1.16,z+.205,z+.447)
   shadow(x,0,z,1.656,1.29,0,.84)
   box(-1.087,.839,-5.907,2.49,.099,.971,'console')
   box(-1.087,.835,-5.409,2.49,.023,.031,'copper')
   for(const a of [-2.016,-.158]){
     box(a,.394,-5.926,.603,.786,.778,'graphite')
     for(const y of [.175,.419,.663])drawer(a,y,-5.519,.534,.231)
   }
   solid(-2.327,.16,0,.889,-6.45,-5.4,'deck')
   shadow(-1.09,0,-5.834,3.72,1.607,0,.867)
   box(x,1.238,-6.228,1.288,.649,.136,'locker').rotation.x=-.178
   box(x,1.251,-6.154,1.195,.547,.042,'deep').rotation.x=-.178
   const route=[[-.469,1.106],[-.24,1.271],[.122,1.193],[.386,1.378]]
   const at=([u,y])=>[x+u,y,-6.119-(y-1.25)*.18]
   for(let i=0;i<route.length;i++){
     const p=at(route[i])
     if(i)beam(at(route[i-1]),p,.011,.011,'light')
     const pin=mesh(new T.TorusGeometry(.026,.008,4,8),'light')
     pin.position.set(...p)
   }
   box(x,.913,-5.673,.946,.039,.269,'graphite')
   for(let i=0;i<3;i++)box(x,.938,-5.762+i*.08,.844,.016,.05,'locker')
   bar([-1.927,.891,-5.75],[-1.927,1.091,-5.75],.085,'alloy')
   bar([-1.927,1.089,-5.75],[-1.927,1.096,-5.75],.074,'deep')
   const grip=mesh(new T.TorusGeometry(.061,.011,4,10),'copper')
   grip.position.set(-2.02,.996,-5.75)
   box(x,2.14,-6.265,1.725,.167,.311,'console')
   box(x,2.077,-6.097,1.52,.05,.044,'light')
   flare(x,2.066,-6.053,2.26,.686,0xff9128,.46)
 }
}
