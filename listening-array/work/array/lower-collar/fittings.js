import * as T from 'three'
import {toolkit} from '../crosscut/kit.js'

// Dimensions are in metres, with the steel hull at z=0 and the deck at y=0.
function trap(foot,head,low,high){
  return [[-foot,low],[foot,low],[head,high],[-head,high]]
}

// The strip reflections travel a little as the viewer moves around the pit.
function smokeGlass(){
  return new T.ShaderMaterial({
    side:T.DoubleSide,transparent:true,depthWrite:false,forceSinglePass:true,
    vertexShader:`
      varying vec2 pane;
      varying vec3 eye;
      void main(){
        pane=position.xy;
        eye=(cameraPosition-(modelMatrix*vec4(position,1.)).xyz)*mat3(modelMatrix);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }
    `,
    fragmentShader:`
      varying vec2 pane;
      varying vec3 eye;
      void main(){
        vec3 v=normalize(eye);
        vec2 p=pane+v.xy*.37;
        float x=p.x-.55*p.y;
        float y=pane.y-1.05;
        vec3 c=mix(vec3(.013,.009,.015),vec3(.047,.031,.027),1.-smoothstep(0.,1.78,y));
        float s=fract(x*.382+.065);
        float ribbon=smoothstep(.24,.252,s)-smoothstep(.43,.45,s);
        ribbon+=.62*(smoothstep(.47,.485,s)-smoothstep(.526,.54,s));
        c+=vec3(.031,.019,.011)*ribbon;
        c+=vec3(.044,.028,.015)*pow(1.-abs(v.z),1.5);
        c+=vec3(.026,.013,.004)*exp(-18.*abs(y-.105));
        for(int i=0;i<2;i++){
          vec2 d=p-vec2(i==0?-2.15:2.22,2.39);
          d.x-=.52*d.y;
          c+=vec3(.28,.077,.018)*exp(-4.3*length(d*vec2(.65,1.1)));
          c+=vec3(1.,.44,.081)*(1.-smoothstep(.315,.345,abs(d.x)))*(1.-smoothstep(.017,.056,abs(d.y)));
        }
        gl_FragColor=vec4(c*1.6,.13+.26*ribbon+.24*pow(1.-abs(v.z),2.));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `
  })
}

export function windowKit(parent,mat,w,x){
  const {poly,mesh}=toolkit(parent,mat)
  // Cut the opening right through the chamber skin. Each reveal is a
  // hollow extrusion, so the booth sees the same working press as the rim.
  const left=-w-x,right=w-x
  const rect=(l,r,b,t)=>poly([[l,b],[r,b],[r,t],[l,t]],-.64,0,'wall',0)
  rect(left,right,-.52,.855)
  rect(left,right,3.028,9.58)
  for(const edge of [left,right]){
    const s=Math.sign(edge)
    poly([[edge,.855],[5.51*s,.855],[4.31*s,3.028],[edge,3.028]],-.64,0,'wall',0)
  }
  let prev=trap(5.51,4.31,.855,3.028)
  function rim(out,depth,m){
    const next=trap(...out)
    for(let i=0;i<4;i++){
      const j=(i+1)%4
      poly([prev[i],prev[j],next[j],next[i]],-.64-depth,depth,m,0)
    }
    prev=next
  }
  rim([5.435,4.265,.907,2.995],.044,'seal')
  rim([5.375,4.22,.945,2.965],.076,'metal')
  rim([5.313,4.19,.988,2.925],.108,'bronze')
  rim([5.226,4.134,1.056,2.852],.081,'side')
  const glass=mesh(new T.ShapeGeometry(new T.Shape(prev.map(([x,y])=>new T.Vector2(x,y)))),smokeGlass())
  glass.position.z=-.32
  glass.userData.glazing=true
  glass.castShadow=false
  glass.name='Observation glass'
}

export function grate(parent,mat){
  const {poly}=toolkit(parent,mat)
  // Steeper rake and a shorter span than the glass. Each louver has its
  // own sloped lip so the dark slots remain open between the blades.
  poly(trap(3.705,3.39,3.414,4.683),-.013,.091,'seal',.024)
  poly(trap(3.627,3.328,3.473,4.632),.065,.15,'metal',.014)
  poly(trap(3.59,3.297,3.51,4.601),.129,.194,'bronze',.009)
  poly(trap(3.522,3.25,3.553,4.556),.164,.206,'black',.006)
  for(let i=0;i<5;i++){
    const extent=3.461-i*.05
    const slat=poly(trap(extent,extent-.009,0,.051),0,.15,'side',.01)
    slat.position.set(0,3.728+i*.18,.188)
    slat.rotation.x=.49
  }
  for(const side of [-1,1]){
    const bar=poly(trap(.022,.022,3.564,4.542),.203,.234,'seal',.005)
    bar.position.x=side*2.17
  }
}

export function door(parent,mat){
  const {poly,flare}=toolkit(parent,mat)
  poly(trap(2.055,1.028,-.02,3.244),-.019,.124,'seal',.024)
  poly(trap(1.959, .957,-.011,3.183),.086,.327,'metal',.034)
  poly(trap(1.62,.799,-.02,2.669),.307,.343,'copper',.006)
  poly(trap(1.565,.771,-.021,2.626),.334,.362,'deep',.006)
  // Offset the two halves at the lock so the glowing seal has a single kink.
  const split=[[-.079,2.548],[-.079,1.333],[.079,1.15],[.079,.007]]
  function gasket(w,z,m){
    const edge=s=>split.map(([x,y])=>[x+s*w,y])
    poly([...edge(-1),...edge(1).reverse()],z-.009,z,m,0)
  }
  for(const s of [-1,1]){
    const part=(pts,z,d,m,b=.006)=>poly(pts.map(([x,y])=>[x*s,y]),z,z+d,m,b)
    part([[1.628,0],[1.96,0],[1.097,2.811],[.836,2.606]],.31,.145,'metal',.018)
    part([[1.628,.015],[1.66,.015],[.873,2.585],[.846,2.601]],.447,.024,'edge',.004)
    part([[1.746,.174],[1.907,.174],[1.813,.475],[1.663,.475]],.455,.025,'seal')
    part([[1.759,.22],[1.87,.22],[1.81,.409],[1.707,.409]],.477,.023,'side')
    const seam=split.map(([x,y])=>[s*x+.048,y])
    part([...seam,[1.454,.007],[.672,2.548]],.36,.029,'wine')
    part([[.18,.187],[1.198,.187],[1.402,.393],[.786,2.382],[.176,2.382],[.176,1.98],[.462,1.652],[.462,.881],[.18,.596]],.386,.024,'wine',.005)
    part([[.157,.16],[1.205,.16],[1.329,.284],[1.207,.221],[.24,.221]],.411,.017,'seal',.002)
  }
  gasket(.108,.418,'seal')
  gasket(.069,.427,'copper')
  gasket(.042,.44,'light')
  gasket(.017,.448,'white')
  poly(trap(.758,.905,2.638,3.108),.305,.429,'side',.014)
  poly(trap(.531,.665,2.704,3.039),.413,.456,'copper',.008)
  poly(trap(.494,.603,2.735,3.009),.45,.481,'black',.004)
  for(const x of [-.326,0,.326]){
    poly(trap(.122,.137,2.787,2.958),.48,.503,'light',.004).position.x=x
    poly(trap(.095,.104,2.822,2.927),.501,.511,'white',0).position.x=x
  }
  flare(0,2.866,.529,2.23,1.04,0xff680e,.68)
  for(const [x,y] of [[-.079,1.885],[.079,.626]]){
    flare(x,y,.485,.96,2.21,0xff520a,.71)
  }
  flare(0,1.242,.49,1.48,2.44,0xff6410,.37)
  flare(.08,.036,.684,2.83,2.27,0xff7212,.64,true)
  flare(.08,.041,1.331,.75,3.12,0xff8f1d,.47,true)
  const glow=new T.PointLight(0xff791c,2.1,3.18,1.6)
  glow.position.set(.072,.75,.94)
  parent.add(glow)
}
