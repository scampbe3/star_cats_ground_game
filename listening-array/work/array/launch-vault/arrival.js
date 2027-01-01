import {toolkit} from '../crosscut/kit.js'
import {field,weatherGLSL} from './finishes.js'

// The transverse passage behind the balcony joins the two long galleries.
// Each stair descends outwards in four flights with a level landing between.
const deck=15.24,front=14.85,back=10,start=9,run=7.25,landing=1.8
const count=20,rise=deck/4,runStep=run/count,riser=rise/count
const signs=[-1,1]
const flights=Array.from({length:4},(_,i)=>({
 z:start+i*(run+landing),h:deck-i*rise
}))
const ringY=deck+6.94

function solids(add){
 add(3,4,-1,58,-61,61)
 add(4,back,0,deck,-52.86,52.86,'deck')
 add(back,front,0,deck,-start,start,'deck')
 add(front-.205,front-.055,deck,deck+1,-start,start,'rail')
 add(front,front+.31,0,1.325,-8.99,8.99)
 add(front,front+.18,4.24,9.05,-6,6)
 add(front,front+.55,10.03,13.04,-3.48,3.48)
 add(front,front+.31,13.1,14.67,-8.99,8.99)
 // A thin circular seal on the wall, surrounded by a proud annular housing.
 const ring=(r,d)=>add(4,4+d,ringY-r,ringY+r,-r,r,'wall',
   Array.from({length:24},(_,i)=>{
     const a=i*Math.PI/12
     return [0,Math.sin(a),Math.cos(a),r+ringY*Math.sin(a)]
   }))
 ring(9.54,.47)
 ring(8.09,1.15)
 for(const s of signs){
   function side(a,b,c,d,u,v,m='wall',cuts=[]){
     add(a,b,c,d,Math.min(s*u,s*v),Math.max(s*u,s*v),m,cuts)
   }
   side(4,4.58,deck,34,7.55,59.9)
   side(front,front+.48,.8,12.65,6.45,8.92)
   side(back-.24,back-.06,deck,deck+1.08,start,53.15,'rail')
   for(const {z,h} of flights){
     const lower=h-rise,end=z+run
     // The same slope supplies foot support and the pitch of the handrail.
     const slope=rise/run,lip=h+z*slope
     side(back,front,0,h,z,end,'stairs',[[0,1,s*slope,lip]])
     side(front-.24,front-.055,lower,h+1,z,end,'rail',[[0,1,s*slope,lip+1]])
     if(lower>.01){
       side(back,front,0,lower,end,end+landing,'deck')
       side(front-.24,front-.055,lower,lower+1,end,end+landing,'rail')
     }
   }
 }
}

export function buildArrival({T,root,box,batch,glow,materials}){
 const {jet,shadow,edge,steel,copper,bronze,glint,red,wine,inset,rubber,amber,hot}=materials
 const body=new T.Group(),guard=new T.Group()
 const {poly,beam}=toolkit(body,materials)
 const rail=toolkit(guard,materials)
 const rect=(...params)=>box(body,...params)
 const point=(r,a)=>[r*Math.cos(a),ringY+r*Math.sin(a)]
 // The drawing plane faces the hangar (+X). Depth is measured from the wall.
 function plate(points,x0,x1,paint,bevel=.015){
   const o=poly(points,-x1,-x0,paint,bevel)
   o.rotation.y=-Math.PI/2
   return o
 }
 function strip(points,x,w,paint){
   for(let i=1;i<points.length;i++){
     const [z,y]=points[i-1],[v,t]=points[i]
     beam([x,y,z],[x,t,v],w,w,paint)
   }
 }
 function badge(x,y,z,scale=1){
   rect(x,y,z,.085,.51*scale,1.45*scale,shadow)
   for(const i of [-1,0,1]){
     rect(x+.047,y,z+i*.299*scale,.035,.275*scale,.165*scale,amber)
     rect(x+.067,y,z+i*.299*scale,.014,.222*scale,.108*scale,hot)
   }
   glow(root,x+.12,y,z,3.15*scale,1.45*scale,.39)
 }
 rect(3.5,28,0,1,58,122,edge)

 // Match the iris diameter, copper arcs and sixteen pitched shutter leaves
 // of the closed portal behind the commander in the war table chamber.
 const oct=r=>Array.from({length:8},(_,i)=>point(r,Math.PI*(2*i+1)/8))
 plate(oct(9.54),4,4.26,rubber,.05)
 plate(oct(9.29),4.26,4.38,steel)
 plate(oct(8.89),4.38,4.44,jet)
 function arc(r0,r1,x0,x1,paint,a=0,b=Math.PI*2){
   const sides=Math.ceil((b-a)*15)
   const contour=[]
   for(let j=0;j<=sides;j++)contour.push(point(r1,a+j*(b-a)/sides))
   for(let j=sides;j>=0;j--)contour.push(point(r0,a+j*(b-a)/sides))
   plate(contour,x0,x1,paint,0)
 }
 for(let i=0;i<4;i++){
   const a=i*Math.PI/2,b=a+Math.PI/2
   for(const [r0,r1,d,m] of [
     [6.04,6.21,.82,copper],[6.21,6.43,.84,shadow],[6.43,6.91,.94,edge],
     [6.91,7.61,.78,shadow],[7.61,7.86,1.01,steel],[7.86,7.96,1.04,bronze],[7.96,8.08,.92,jet]
   ])arc(r0,r1,4.432,4+d,m,a,b)
   arc(6.91,7.56,4.77,5.115,steel,a+.085,b-.085)
   arc(6.97,7.45,5.1,5.16,edge,a+.085,b-.085)
   arc(6.49,6.76,4.93,5.071,copper,a+(i%2?.45:.24),b-(i%2?.24:.45))
   arc(6.51,6.58,5.07,5.08,glint,a+(i%2?.45:.24),b-(i%2?.24:.45))
 }
 for(const s of signs){
   for(let j=0;j<8;j++){
     const a=j*Math.PI/8,b=(j+1)*Math.PI/8,mid=(a+b)/2
     const shape=Array.from({length:7},(_,i)=>point(6.1,s*(a+(b-a)*i/6)))
     for(const t of [b,a])shape.push([2.28*Math.cos(t),ringY+s*.15*Math.sin(t)])
     const leaf=plate(shape,4.49,4.69,[edge,steel,edge,inset][(j+s+1)%4],0)
     const p=leaf.geometry.attributes.position
     for(let i=0;i<p.count;i++){
       const off=(p.getY(i)-ringY)*s*Math.cos(mid)-p.getX(i)*Math.sin(mid)
       p.setZ(i,p.getZ(i)-off*.04)
     }
   }
 }
 const slit=(a,b,c)=>[[-a,ringY],[-b,ringY+c],[b,ringY+c],[a,ringY],[b,ringY-c],[-b,ringY-c]]
 plate(slit(2.64,2.2,.33),4.59,4.855,steel)
 plate(slit(2.51,2.11,.258),4.855,4.92,jet)
 plate(slit(2.26,1.94,.112),4.92,4.96,shadow)
 rect(4.98,ringY,0,.05,.123,.49,amber)
 glow(root,5.06,ringY,0,2.6,1.23,.63)

 // Stagger the armour on either side of the collar. The diagonal seams
 // continue up through the crown and die into the curve of the vault.
 for(const s of signs){
   const mirror=pts=>pts.map(([z,y])=>[s*z,y])
   const wing=(pts,a,b,m)=>plate(mirror(pts),4+a,4+b,m)
   const lip=(pts,x,w,m)=>strip(mirror(pts),4+x,w,m)
   wing([[7.15,15],[10.52,20.1],[9,27.1],[7.36,30.5],[59,30.5],[59,15]],.01,.15,inset)
   for(const d of [0,4.06]){
     const y=18.4+d
     wing([[8,y],[11.85,y+3.44],[59.35,y+3.44],[59.35,y+.68],[12.47,y+.68],[11.76,y]],.14,.34,shadow)
     wing([[8.59,y+.22],[12.03,y+3.23],[59.35,y+3.23],[59.35,y+.88],[12.37,y+.88],[11.61,y+.22]],.32,.51,red)
     lip([[8.52,y+.18],[12,y+3.29],[59.35,y+3.29]],.527,.068,bronze)
     lip([[11.58,y+.16],[12.35,y+.8],[59.35,y+.8]],.513,.065,copper)
   }
   wing([[.02,31.31],[7.5,31.31],[11.6,27.21],[55.3,27.21],[55.3,30.8],[12.9,30.8],[8.44,35.26],[.02,35.26]],.08,.4,jet)
   lip([[0,31.68],[7.62,31.68],[11.74,27.56],[55.55,27.56]],.408,.12,steel)
   lip([[0,32.25],[7.98,32.25],[12.1,28.13],[55.55,28.13]],.414,.079,bronze)
   for(const z of [18,33,48]){
     wing([[z-1.8,16.11],[z-.42,23.76],[z-.42,29.32],[z+1.97,29.32],[z+.75,23.5]],.17,.545,jet)
     lip([[z-1.4,17.6],[z-.29,23.91],[z-.29,29.27]],.56,.09,steel)
     badge(4.57,17.23,s*z,1.47)
   }
   for(const d of [0,4.8]){
     const y=36.7+d
     lip([[0,y+5],[12,y+5],[18,y],[40-d,y]],.09,.2,jet)
     lip([[0,y+5.18],[12,y+5.18],[18,y+.18],[40-d,y+.18]],.1,.1,steel)
   }
 }

 // Full-depth masonry beneath the observation rail, with a recessed
 // grille flanked by two tapered armour shoes.
 rect(7,deck/2-.04,0,6,deck-.08,105.72,inset)
 rect((back+front)*.5,deck/2-.04,0,front-back,deck-.08,18,edge)
 for(let i=0;i<8;i++){
   const w=6.04-.29*Math.abs(i-3.5)
   rect(front+.018,4.5+i*.6,0,.16,.455,w*2,shadow)
   rect(front+.095,4.65+i*.6,0,.15,.106,w*2,steel)
 }
 for(const s of signs){
   const flank=(pts,x,d,m)=>plate(pts.map(([z,y])=>[s*z,y]),front+x,front+d,m)
   flank([[5.6,0],[6.74,12.72],[8.91,12.72],[8.91,0]],-.08,.25,jet)
   flank([[6.5,.8],[7.38,12.3],[8.55,12.3],[8.55,7.12]],.22,.42,steel)
   flank([[6.95,2.98],[7.53,12.04],[8.25,12.04],[8.25,7.55]],.4,.47,wine)
   strip([[s*6.65,2.98],[s*7.14,11.92]],front+.432,.075,bronze)
   flank([[2.63,10.33],[3.51,12.8],[8.95,12.8],[8.95,11.45]],.03,.25,red)
 }
 const shield=(w,h)=>[[-w,11.53+h],[w,11.53+h],[w*.7,11.53-h],[-w*.7,11.53-h]]
 plate(shield(3.48,1.5),front,front+.41,steel)
 plate(shield(3.19,1.29),front+.415,front+.48,shadow)
 badge(front+.51,11.46,0,3.05)
 rect(front+.09,13.88,0,.28,1.57,17.98,jet)
 rect(front+.244,14.02,0,.06,1.11,17.96,red)
 rect(front+.27,14.59,0,.09,.076,17.97,bronze)
 rect(front+.14,1.14,0,.34,.25,17.98,jet)
 rect(front+.16,1.3,0,.36,.05,17.98,copper)
 rect(front+.14,.38,0,.34,.76,17.98,inset)
 rect(7,deck-.045,0,6,.09,105.72,edge)
 rect((back+front)/2,deck-.045,0,front-back,.09,18,edge)
 for(let i=-19;i<=19;i++){
   const end=Math.abs(i)*2.7<9?front:back
   rect((4+end)*.5,deck+.002,i*2.7,end-4,.007,.021,rubber)
 }
 for(const x of [7,9.52,12.42,14.44]){
   rect(x,deck+.005,0,.027,.012,x<10?105.72:18,rubber)
 }
 for(const s of signs){
   for(const x of [7.06,9.43])rect(x,deck+.012,s*30.87,.034,.009,43.74,copper)
   for(const z of [4.8,8.65]){
     rect(9.36,deck+.01,s*z,10.24,.012,.051,bronze)
     for(const x of [6.31,12.36]){
       rect(x,deck+.015,s*z,.938,.018,.151,rubber)
       rect(x,deck+.026,s*z,.75,.011,.058,amber)
     }
   }
 }

 function post(x,y,z,h){
   box(guard,x,y+h*.5,z,.13,h,.13,jet)
   box(guard,x,y+.074,z,.214,.148,.214,steel)
   box(guard,x,y+h-.109,z,.179,.129,.185,bronze)
   if(Math.abs(z)<=start){
     // Recessed indicator faces the gallery. Keep the sightline open.
     box(guard,x-.065,y+.47,z,.03,.63,.146,steel)
     box(guard,x-.08,y+.47,z,.022,.592,.123,wine)
     box(guard,x-.093,y+.48,z,.016,.4,.089,shadow)
     box(guard,x-.102,y+.48,z,.012,.281,.039,amber)
     box(guard,x,y+.165,z,.172,.045,.185,bronze)
     box(guard,x,y+h-.117,z,.189,.073,.2,jet)
     box(guard,x,y+h-.067,z,.193,.024,.205,glint)
     glow(root,x-.128,y+.48,z,.44,.71,.38)
   }
 }
 function hand(x,a,b,y,h,span=2.76){
   const n=Math.ceil(Math.abs(b-a)/span)
   for(let i=0;i<=n;i++)post(x,y,a+(b-a)*i/n,h)
   box(guard,x,y+h-.049,(a+b)/2,.128,.098,Math.abs(b-a)+.13,bronze)
   box(guard,x,y+h-.01,(a+b)/2,.139,.024,Math.abs(b-a)+.12,glint)
   box(guard,x,y+h-.091,(a+b)/2,.131,.028,Math.abs(b-a)+.122,jet)
   box(guard,x,y+.047,(a+b)/2,.124,.094,Math.abs(b-a)+.13,jet)
 }
 // At the natural shoulder height, the handrail projects into the
 // clear walkway between the wells and the nearest row of ships.
 hand(front-.13,-start,start,deck,1,4.52)
 for(const s of signs){
   hand(back-.15,s*start,s*53.15,deck,1.08)
   const x=front-.15
   for(const {z,h} of flights){
     const end=z+run,lower=h-rise
     for(let i=0;i<count;i++){
       const y=h-riser*(i+.5),u=z+runStep*(i+.5)
       rect((back+front)/2,y/2,s*u,front-back,y,runStep,edge)
       rect((back+front)/2,y-.062,s*(u+runStep*.5),front-back,.09,.044,jet)
       rect((back+front)/2,y+.004,s*(u+runStep*.5-.066),front-back-.1,.009,.025,i%5===4?glint:copper)
     }
     if(lower>.01){
       rect((back+front)/2,lower*.5,s*(end+landing*.5),front-back,lower,landing,edge)
       box(guard,x,lower+.945,s*(end+landing*.5),.157,.11,landing+.07,bronze)
       post(x,lower,s*(end+landing),1.)
       badge(front+.043,lower-.52,s*(end+landing/2),.86)
     }
     // A continuous inset stringer ties the nosings to each landing.
     const side=pts=>plate(pts.map(([u,y])=>[s*u,y]),front-.04,front+.07,inset,0)
     side([[z,h],[end,lower],[end,lower-1.08],[z,h-1.08]])
     strip([[s*z,h-.11],[s*end,lower-.11]],front+.083,.066,bronze)
     // Armour the large triangular spandrels. The lower reveal follows
     // the same taper as the feet of the hall's cross-arches.
     if(lower>.01){
       const face=(points,d,m)=>plate(points.map(([u,y])=>[s*(z+u),y]),front-.012,front+d,m)
       face([[.02,.01],[.02,h-1.1],[run,lower-1.1],[run+landing-.02,lower-1.1],
         [run+landing-.02,.01]],.046,inset)
       face([[.3,h-1.33],[run,lower-1.32],[run+1.41,lower-1.32],
         [run+.57,lower-2.33],[run-.55,lower-2.33],[.3,h-2.71]],.071,shadow)
       face([[.52,h-1.62],[run-.09,lower-1.48],[run+.98,lower-1.48],
         [run+.46,lower-2.17],[run-.51,lower-2.17],[.52,h-2.56]],.096,red)
       strip([[s*(z+.5),h-1.6],[s*(end-.09),lower-1.46],[s*(end+.98),lower-1.46]],
         front+.11,.048,bronze)
       face([[.11,.02],[.11,h-3.06],[1.08,h-3.66],[1.45,1.2],[1.81,.02]],.129,edge)
       face([[.35,h-3.53],[.75,h-3.78],[.88,1.88]],.17,steel)
       strip([[s*(z+1.8),.78],[s*(end+landing-.02),.78]],front+.064,.077,copper)
     }
     rail.beam([x,h+.945,s*z],[x,lower+.945,s*end],.135,.105,bronze)
     rail.beam([x,h+.457,s*z],[x,lower+.457,s*end],.079,.067,jet)
     for(let i=1;i<=4;i++)post(x,h-rise*i/4-.108,s*(z+i*run/4),1.108)
   }
   // Armour course on the tall exposed return below the gallery.
   for(const y of [1.2,12.52,14.23,14.65]){
     const a=9+(deck-y+1)*run/rise+landing*Math.floor((deck-y+1)/rise)
     rect(back+.041,y,s*(a+52.86)/2,.108,.11,52.86-a,y<14?jet:copper)
   }
   for(const z of [23.7,33.6,42.6,49.6]){
     const h=14.08
     rect(back+.03,h-.34,z*s,.11,.91,3.45,wine)
     badge(back+.115,h-.34,z*s,1.18)
   }
 }
 batch(body)
 batch(guard)
 // Shared dry dock patina, with local amber spill below the iris and
 // gentle darkening along the stair stringers and the two slab returns.
 for(const o of [...body.children,...guard.children]){
   if(!o.material.isMeshPhongMaterial)continue
   o.material.customProgramCacheKey=()=>'launch-balcony'
   o.material.onBeforeCompile=s=>{
     s.uniforms.field={value:field}
     s.vertexShader='varying vec3 arrivalP;\n'+s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n arrivalP=position;')
     s.fragmentShader=weatherGLSL+'varying vec3 arrivalP;\n'+s.fragmentShader.replace('#include <color_fragment>',`
        #include <color_fragment>
        vec3 p=arrivalP;
        vec3 n=abs(normalize(cross(dFdx(p),dFdy(p))));
        vec3 grit=weather(n.y>.7?p.xz:n.z>.67?p.xy:p.zy);
        diffuseColor.rgb*=.9+patina(grit);
     `).replace('#include <opaque_fragment>',`
        float iris=exp(-length((p-vec3(5.,21.7,0.))*vec3(.44,.61,.36)));
        float ledge=exp(-length((p.xy-vec2(15.,11.4))*vec2(.4,1.25))-.35*abs(p.z));
        float cove=exp(-abs(p.y-15.24)*.59-.34*abs(p.x-5.7));
        float track=exp(-abs(p.x-10.)*1.65)*(1.-smoothstep(14.5,15.2,p.y));
        outgoingLight*=.91-.36*track;
        outgoingLight+=diffuseColor.rgb*vec3(1.,.6,.25)*(.28+.68*cove);
        outgoingLight+=vec3(.145,.047,.009)*(iris+.72*ledge);
        #include <opaque_fragment>
     `)
   }
 }
 root.add(body,guard)
 return {solids,root,rails:guard.children}
}
