import {mid} from './layout.js'

// The patrol span is scenery only. Its bridge ends are sealed behind the
// guard posts; none of the roofs or distant ribs enter the walking surfaces.
export function shaft(ctx){
 const {T,arch,box,poly,beam,slab}=ctx
 haze(ctx)

 // The near and raked side lights share one pane material. Coordinates run
 // continuously along the glass so the reflections follow the viewer while
 // fixtures on the far side show parallax through the mullions.
 const glass=[],coords=[]
 function pane(a,b,c,d,u,v){
   glass.push(...a,...b,...c,...c,...d,...a)
   coords.push(u,0,v,0,v,1,v,1,u,1,u,0)
 }
 const z=-21.26,span=17.55
 box(0,15.58,-23,span*2,3.16,3.35,'side')
 box(0,14.18,-23,span*2,.58,3.53,'roof')
 box(0,14.55,z,span*2,.32,.17,'metal')
 box(0,15.09,z,span*2,.76,.13,'wall')
 box(0,15.51,z,span*2,.12,.28,'seal')
 box(0,15.60,z,span*2,.061,.29,'bronze')
 box(0,17.18,-23,span*2,.31,3.69,'metal')
 box(0,17.37,-23,span*2,.079,3.72,'bronze')
 box(0,16.94,z,span*2,.16,.29,'seal')
 pane([-span,15.61,z+.08],[span,15.61,z+.08],[span,16.89,z+.08],[-span,16.89,z+.08],-5.5,5.5)
 for(let i=-5;i<=4;i++){
   const x=(i+.5)*2*span/11,shift=(i%2===0?1:-1)*.38
   beam([x+shift,15.58,z+.13],[x-shift,16.94,z+.13],.15,.15,'deep')
 }
 for(const s of [-1,1]){
   const face=(points,a,b,m,r=.02)=>poly(points.map(([x,y])=>[s*x,y]),a,b,m,r)
   const plinth=(points,y0,y1,m)=>slab(points.map(([x,t])=>[s*x,t]),y0,y1,m,.035)
   const hull=[[20.1,-20.1],[23.35,-20.1],[24.4,-21.28],[24.4,-24.9],[20.1,-24.9]]
   plinth(hull,-39,20.0,'wall')
   for(const [y,h,m] of [[20,.12,'seal'],[20.12,.27,'metal'],[20.39,.072,'bronze']]){
     plinth(hull,y,y+h,m)
   }
   for(const x of [20.25,23.21])box(s*x,8,-20.052,.135,23.52,.16,'roof')
   for(let i=-1;i<=1;i++){
     box(s*(21.31+.298*i),18.13,-20.052,.25,.61,.12,'seal')
     box(s*(21.31+.298*i),18.13,-19.98,.15,.482,.06,'light')
   }
   // Tapered tower shoulders wrap around the two ends of the gallery.
   face([[17.18,-19],[20.5,-23],[20.5,20.25],[17.2,18.36]],-24.79,z-.06,'roof')
   face([[17.1,15.52],[17.18,18.43],[20.21,20.31],[20.21,16.48]],z-.5,z,'metal')
   face([[16.67,15.12],[17.92,12.74],[20.08,11.8],[20.25,16.81]],z-.75,z+.18,'seal')
   face([[16.9,15.22],[18.03,12.97],[18.84,12.56],[17.67,15.53]],z+.16,z+.31,'wine')
   const panel=[[5.03,14.43],[10.64,14.43],[11.52,15.16],[17.54,15.16],[17.77,15.47],
     [10.32,15.47],[9.25,14.82],[5.52,14.82]]
   face(panel,z+.05,z+.215,'wine')
   face([[5.03,14.4],[10.68,14.4],[11.28,13.87],[5.56,13.87]],z-3.4,z+.19,'deep')
   face([[10.1,14.36],[10.72,14.36],[11.52,15.1],[16.87,15.1],
     [17.56,14.03],[11.05,14.03]],z-.95,z+.14,'roof')
   // Angled returns over the posts. Solid steel boxes close the back of
   // the bay; the outward-facing strip carries the same amber glass.
   const P=(u,v)=>[s*(17.22+2.94*u),15.57+1.48*u+v,z+.13+1.23*u]
   pane(P(0,0),P(1,0),P(1,1.60),P(0,1.6),6.5,7.5)
   for(const [y,d,m] of [[-.205,.4,'wine'],[0,.09,'seal'],[1.6,.17,'seal'],
                          [1.97,.51,'roof'],[2.26,.1,'metal'],[2.33,.047,'bronze']]){
     beam(P(0,y),P(1,y),d,d,m)
   }
   for(const u of [0,.33,.67,1])beam(P(u,-.04),P(u,1.67),.124,.175,'seal')
   for(let i=0;i<6;i++)box(s*(2.97*i+1.5),13.87,-23,.075,.069,3.43,'seal')
   box(s*8.58,14.84,z+.22,1.33,.024,.05,'copper')
   box(s*21.64,19.72,-20.08,3.09,.045,.126,'deep')
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(glass,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(coords,2))
 const material=new T.ShaderMaterial({
   side:T.DoubleSide,
   vertexShader:`
     varying vec2 pane;
     varying vec3 eye;
     void main(){
       pane=uv;
       eye=cameraPosition-position;
       gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
     }`,
   fragmentShader:`
     varying vec2 pane;
     varying vec3 eye;
     void main(){
       float u=pane.x-.19*eye.x/max(2.,eye.z);
       float row=fract(.5*u+.5)-.5;
       float v=pane.y-.15*eye.y/max(2.,eye.z);
       float edge=abs(fract(u+.5)-.5);
       float light=exp(-1.6*abs(row)*abs(row)-2.5*v*v);
       float fixture=1.-smoothstep(.014,.048,abs(v-.641));
       fixture*=1.-smoothstep(.048,.078,abs(row));
       float reflection=smoothstep(.33,.48,edge);
       vec3 col=vec3(.012,.006,.011)+light*vec3(.128,.037,.007);
       col+=vec3(.064,.035,.022)*reflection*(1.-smoothstep(0.,.29,pane.y));
       col+=vec3(.055,.014,.006)*exp(-7.*abs(v-.641));
       col+=vec3(.21,.057,.006)*exp(-11.*length(vec2(2.*row,v-.641)));
       col+=vec3(.82,.35,.044)*fixture;
       gl_FragColor=vec4(col,1.);
       #include <colorspace_fragment>
     }`
 })
 const windows=new T.Mesh(geo,material)
 windows.name='Keep · enclosed watch bridge'
 arch.add(windows)
}

// A hollow frame, not a backdrop wall. The three rings of folded hull
// members separate as the observer walks the deck. The sky mesh behind
// them only supplies the approaching colour of the suspended dust.
function haze({scene,T}){
 const positions=[],shade=[]
 const quad=(a,b,c,d,tint)=>{
   positions.push(...a,...b,...c,...c,...d,...a)
   for(let i=0;i<6;i++)shade.push(tint)
 }
 const rings=[[59+mid,24,3.1],[97+mid,32,4.3],[145+mid,36,4.9]]
 for(const [radius,count,width] of rings){
   for(let i=0;i<count;i++){
     const angle=(i+.5)*Math.PI*2/count
     const x=Math.sin(angle),z=-Math.cos(angle)
     // Keep an unbroken misty gap behind the two principal towers.
     if(z<-.97)continue
     const lean=((i%3)-1)*.13
     const edge=(t,d,y)=>{
        const r=radius*(1-.0041*y)+d*width
        const u=t*width+y*lean
        return [r*x-u*z,y,mid+r*z+u*x]
     }
     const folded=[[-1.22,1],[-1,.6],[-.58,.015],[-.46,-.06],[.58,-.06],[.85,.26],[1.22,1.21]]
     for(let j=0;j<folded.length-1;j++){
        const A=folded[j],B=folded[j+1]
        quad(edge(...A,-112),edge(...B,-112),edge(...B,167),edge(...A,167),
            [.22,.48,.15,.67,.34,.86][j])
     }
     // Tiny double lights at the deck joints give a scale in the fog.
     if(i%2===0&&radius>60){
       for(let k=0;k<6;k++){
         const y=28*k-57+3.25*(i%5)
         quad(edge(-1,-.14,y-1),edge(1,-.14,y-1),edge(1,-.14,y),edge(-1,-.14,y),.84)
         for(const sign of [-1,1]){
           const t=sign*.51
           quad(edge(t,-.17,y-.48),edge(t+.085,-.17,y-.48),
                edge(t+.085,-.17,y-.28),edge(t,-.17,y-.28),-1)
         }
       }
     }
   }
 }
 for(const h of [30,51,59]){
   const x=h===51?0:h===59?10:5
   for(const a of x===0?[-.62,.62]:[-x-.62,-x+.62,x-.62,x+.62]){
     quad([a,h,-114],[a+.35,h,-114],[a+.35,h+.247,-114],[a,h+.247,-114],-1)
   }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 g.setAttribute('shade',new T.Float32BufferAttribute(shade,1))
 const sky=new T.SphereGeometry(320,24,16)
 sky.setAttribute('shade',new T.Float32BufferAttribute(new Float32Array(sky.attributes.position.count),1))
 const m=new T.ShaderMaterial({
   side:T.DoubleSide,
   vertexShader:`
     attribute float shade;
     varying vec3 p;
     varying float dim;
     void main(){
       p=position;
       dim=shade;
       gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
     }`,
   fragmentShader:`
     varying vec3 p;
     varying float dim;
     void main(){
       vec3 view=normalize(p-cameraPosition);
       float farDepth=smoothstep(35.,180.,length(p-cameraPosition));
       float bloom=exp(-4.3*abs(view.y-.22));
       float well=smoothstep(-.62,.26,-view.z)*(1.-.58*smoothstep(.14,.89,abs(view.x)));
       vec3 mist=mix(vec3(.008,.005,.012),vec3(.06,.036,.057),bloom*(.37+.63*well));
       float diagonal=(view.x-.32)*.55-(view.y-.39);
       float scatter=exp(-65.*abs(diagonal))+1.12*exp(-12.*abs(diagonal));
       scatter*=smoothstep(.45,.79,-view.z)*exp(-2.75*abs(view.x-.3));
       mist+=vec3(.043,.023,.017)*scatter;
       float fade=1.-smoothstep(.39,.89,abs(view.y));
       float dark=dim*(1.-farDepth)*fade;
       if(dim<0.){
          dark=0.;
          mist+=vec3(.186,.056,.008)*(1.-.64*farDepth)*fade;
       }
       // Dither the dim range so it remains smooth in an 8-bit frame.
       float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))-.5;
       vec3 col=mist*(1.-dark)*(.25+.75*smoothstep(-.83,.04,view.y));
       gl_FragColor=vec4(col,1.);
       #include <colorspace_fragment>
       gl_FragColor.rgb+=grain/255.;
     }`
 })
 const frame=new T.Mesh(g,m),air=new T.Mesh(sky,m)
 frame.name='Keep · distant hull ribs'
 air.name='Keep · shaft haze'
 air.renderOrder=1
 scene.add(frame,air)
}
