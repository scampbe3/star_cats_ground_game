import * as T from 'three'
function random(seed) {
  let x=(Math.imul(seed+23,747796405)^0x1f56789)|0
  return ()=>{x^=x<<13;x^=x>>>17;x^=x<<5;return (x>>>0)/4294967296}
}
// Outline runs counterclockwise. The offsets along each lobe describe the
// folded surface, so the sun catches a dry edge even at a glancing angle.
const rim=[
  [0,.23,.044],[-.16,.35,.042],[-.29,.34,.012],[-.36,.29,0],
  [-.32,.16,.044],[-.435,.095,.048],[-.50,-.105,.012],[-.335,-.052,.064],
  [-.19,-.106,.023],[-.094,-.303,.052],[0,-.474,.009],
  [.092,-.295,.064],[.194,-.096,.038],[.345,-.043,.052],
  [.50,-.085,.017],[.431,.103,.045],[.303,.178,.021],
  [.357,.32,0],[.238,.364,.074],[.134,.336,.048]
]
function skin(){
  const c=document.createElement('canvas'),s=256
  c.width=c.height=s
  const g=c.getContext('2d'),r=random(4464)
  g.translate(s/2,s/2);g.scale(224,-224)
  g.fillStyle='#a0a0a0';g.fillRect(-1,-1,2,2)
  for(const i of [1,4,6,8,10,12,14,16,18]){
    g.beginPath();g.moveTo(0,.153);g.lineTo(rim[i][0],rim[i][1])
    g.lineTo(rim[i+1][0],rim[i+1][1]);g.fillStyle='rgba(40,27,25,.22)';g.fill()
  }
  for(let i=0;i<4200;i++){
    const a=r()-.5,b=r()-.5
    g.fillStyle=i%2?'rgba(40,22,13,.07)':'rgba(255,254,215,.24)'
    g.beginPath();g.ellipse(a,b,r()*.024,.002+r()*.009,3*r(),0,Math.PI*2);g.fill()
  }
  g.beginPath()
  rim.forEach(([x,y])=>g.lineTo(x,y))
  g.closePath();g.strokeStyle='rgba(66,47,42,.7)';g.lineWidth=.1;g.stroke()
  g.strokeStyle='#fff4df';g.lineWidth=.053;g.stroke()
  for(const i of [3,6,10,14,17]){
    const [x,y]=rim[i]
    const ang=Math.atan2(y-.153,x),dx=.018*Math.sin(ang),dy=.018*Math.cos(ang)
    g.beginPath();g.moveTo(-dx,.153+dy);g.lineTo(x,y);g.lineTo(dx,.153-dy)
    g.fillStyle='rgba(255,248,230,.98)';g.fill()
    for(const k of [.26,.51,.76])for(const side of [-1,1]){
      const a=x*k,b=.153+(y-.153)*k
      g.strokeStyle='rgba(255,242,217,.65)';g.lineWidth=.009
      g.beginPath();g.moveTo(a,b);g.lineTo(a+.16*(x+side*(y-.153)),b+.16*(y-.153-side*x));g.stroke()
    }
  }
  const map=new T.CanvasTexture(c)
  map.anisotropy=4
  map.colorSpace=T.SRGBColorSpace
  return map
}
export function makeIvy(scene){
  const pos=[],col=[],uv=[],idx=[]
  const rgb=[0x584139,0x695044,0x805e4c,0x92654d,0x846758,0x9d7e66,0xb89b81,0xbea695].map(c=>new T.Color(c))
  const V=(v)=>new T.Vector3().fromArray(v)
  let inc=0
  function blade(p,u,v,n,w,a,r,bias,lift=0){
    const start=pos.length/3,ca=Math.cos(a),sa=Math.sin(a),h=.85+r()*.25
    const bend=r()*.15-.075
    const base=rgb[T.MathUtils.clamp(Math.floor(2.35+3.6*(r()-.5)+bias+(r()<.085?3.1:0)),0,rgb.length-1)]
    const tint=(.84+.39*r())*(.9+lift)*1.86
    const put=(x,y,z,t)=>{
      uv.push(.5+.875*x,.5+.875*y)
      z=(z+lift+.009)*w
      x+=y*bend;y*=h
      const dx=(x*ca-y*sa)*w,dy=(y*ca+x*sa)*w
      pos.push(p.x+dx*u.x+dy*v.x+z*n.x,p.y+dx*u.y+dy*v.y+z*n.y,p.z+dx*u.z+dy*v.z+z*n.z)
      col.push(base.r*t*tint,base.g*t*tint,base.b*t*tint)
    }
    put(0,.153,.112+r()*.064,1.08)
    for(let i=0;i<rim.length;i++){
      const [x,y,z]=rim[i]
      put(x,y,z+r()*.011,.69+.5*r())
      idx.push(start,start+1+i,start+1+(i+1)%rim.length)
    }
  }
  function leaf(point,normal,size=.25,angle=0,seed){
    const n=V(normal).normalize(),u=new T.Vector3()
    if(Math.abs(n.y)>.998)u.set(1,0,0).projectOnPlane(n).normalize()
    else u.set(n.z,0,-n.x).normalize()
    blade(V(point),u,new T.Vector3().crossVectors(n,u),n,size,angle,random(seed??++inc),.21)
  }
  function patch(origin,u,v,outline,size=.29,seed=1,conform=null){
    const anchor=V(origin),U=V(u),W=V(v),N=new T.Vector3().crossVectors(U,W).normalize(),r=random(seed)
    const xs=outline.map(p=>p[0]),ys=outline.map(p=>p[1])
    const x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys)
    const phase=r()*6.28,wall=1-Math.abs(N.y)
    function inside(x,y){
      let yes=false
      for(let i=0,j=outline.length-1;i<outline.length;j=i++){
        const [a,b]=outline[i],[c,d]=outline[j]
        if((b>y)!=(d>y)&&x<a+(y-b)*(c-a)/(d-b))yes=!yes
      }
      return yes
    }
    let row=0
    for(let yy=y0;yy<y1+size*.15;yy+=size*.40,row++){
      for(let xx=x0+(row%2)*size*.26;xx<x1+size*.1;xx+=size*.52){
        const x=xx+size*(r()-.5)*.29,y=yy+size*(r()-.5)*.23
        if(!inside(x+size*.15*Math.sin(y*7+phase),y+size*.14*Math.sin(x*8+phase)))continue
        const p=anchor.clone().addScaledVector(U,x).addScaledVector(W,y)
        if(conform)p.addScaledVector(N,conform(x,y))
        const wave=Math.sin(x*3.1+y*2.1+phase)*Math.cos(y*4.2-x*.91)
        const bias=1.35*wave+.48*Math.cos(y*3.1-x*2+phase)
        const a=(r()-.5)*(2.5-1.46*wall)+(.58-.27*wall)*Math.sin(1.7*x+3.1*y+phase)
        blade(p,U,W,N,size*(.82+.45*r()),a,r,bias,r()*.117+.026*(wave+1))
      }
    }
  }
  function finish(){
    const g=new T.BufferGeometry()
    for(const [key,data,count] of [['position',pos,3],['color',col,3],['uv',uv,2]])g.setAttribute(key,new T.Float32BufferAttribute(data,count))
    g.setIndex(idx);g.computeVertexNormals()
    const m=new T.MeshPhongMaterial({map:skin(),side:T.DoubleSide,vertexColors:true,specular:0x261c16,shininess:13})
    m.onBeforeCompile = shader=>{
      shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>', `
        outgoingLight += diffuseColor.rgb*.13;
        #include <opaque_fragment>
      `)
    }
    const obj=new T.Mesh(g,m)
    obj.name='Crosscut · withered ivy'
    obj.castShadow=obj.receiveShadow=true
    scene.add(obj)
    return obj
  }
  return {leaf,patch,finish}
}
