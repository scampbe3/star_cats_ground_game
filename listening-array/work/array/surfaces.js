import {CanvasTexture, RepeatWrapping, SRGBColorSpace} from 'three'

// The three building maps are six-metre repeats. Pigment, contact shadows in the
// casting seams and aggregate are rendered once, with no runtime decal pass.
const N=768
function stream(seed){
  const r=()=>((r.seed=Math.imul(1664525,r.seed)+1013904223>>>0)/4294967296)
  r.seed=seed
  return r
}

// Periodic value noise with different grain lengths across and along the pour.
function octave(dst,r,dx,dy,scale){
  const w=N/dx,h=N/dy,grid=new Float32Array(w*(h+1))
  for(let i=0;i<w*h;i++)grid[i]=(r()-.5)*scale
  grid.set(grid.subarray(0,w),w*h)
  for(let y=0;y<N;y++){
    let row=Math.floor(y/dy)*w,q=y%dy/dy,k=y*N
    let a=grid[row]+q*(grid[row+w]-grid[row])
    for(let x=0;x<w;x++){
      const i=row+(x+1)%w,b=grid[i]+q*(grid[i+w]-grid[i]),step=(b-a)/dx
      for(let j=0;j<dx;j++)dst[k++]+=a+j*step
      a=b
    }
  }
}

function composite(c,r,floor,shell){
  const im=c.createImageData(N,N),d=im.data,grit=new Float32Array(N*N)
  octave(grit,r,96,96,21)
  octave(grit,r,24,24,17)
  octave(grit,r,8,8,14)
  octave(grit,r,2,2,floor?36:24)
  if(!floor){
    octave(grit,r,16,192,17)
    octave(grit,r,3,96,shell?19:30)
    octave(grit,r,1,48,shell?14:22)
  }
  for(let i=0,k=0;i<grit.length;i++,k+=4){
    const p=r(),sand=p<.024?-63*(1-p/.024):p>.955?22:0
    const a=grit[i]+sand+(r()-.5)*(floor?43:35)
    d[k]=(shell?246:floor?233:228)+a
    d[k+1]=(shell?225:floor?222:216)+a
    d[k+2]=(shell?197:floor?205:198)+a
    d[k+3]=255
  }
  c.putImageData(im,0,0)
}

const chalk='#fff9df',ink='#282325',rust='#8c4622',shadow='#49413c'
function painted(kind,seed){
  const floor=kind==='floor',shell=kind==='shell',r=stream(seed)
  const sheet=document.createElement('canvas')
  sheet.width=sheet.height=N
  const c=sheet.getContext('2d',{alpha:false})
  composite(c,r,floor,shell)
  c.lineJoin='round'
  c.lineCap='round'

  function rect(x,y,w,h,color,a){
    c.globalAlpha=a;c.fillStyle=color
    c.fillRect(x,y,w,h)
  }
  function stroke(points,color,a,w,ox=0,oy=0){
    c.globalAlpha=a;c.strokeStyle=color;c.lineWidth=w
    c.beginPath();c.moveTo(points[0]+ox,points[1]+oy)
    for(let i=2;i<points.length;i+=2)c.lineTo(points[i]+ox,points[i+1]+oy)
    c.stroke()
  }
  function poly(points,color,a,ox=0,oy=0){
    c.globalAlpha=a;c.fillStyle=color
    c.beginPath();c.moveTo(points[0]+ox,points[1]+oy)
    for(let i=2;i<points.length;i+=2)c.lineTo(points[i]+ox,points[i+1]+oy)
    c.closePath();c.fill()
  }
  function flake(x,y,w,h,opacity){
    const p=[x-.6*w,y+.16*h,x-.25*w,y-.5*h,x+.33*w,y-.5*h*r(),x+.61*w,y+.28*h,x+.05*w,y+.5*h]
    poly(p,chalk,opacity*.85,.45,.9)
    poly(p,shadow,opacity)
    stroke(p.slice(0,6),ink,opacity*.7,.8)
  }
  function trail(x,y,l,color,opacity){
    for(let n=0;n<3;n++){
      const h=l*(.35+r()*.65),u=x+(r()-.5)*7,w=1+2.7*r()
      poly([u-w,y,u+w,y,u+w*.38,y+h*.27,u+.5,y+h,u-w*.68,y+h*.57],color,opacity*(.38+r()*.6))
      rect(u,y,.75,h*(.6+.7*r()),color,opacity*.9)
    }
  }

  // One drifting hairline and a few interrupted branches. Add a light lip
  // on the sunward side so even tiny chips read in the shadowed gallery.
  function fracture(x,y,angle,len,w,branches){
    let a=angle
    for(let t=0;t<len;){
      const d=Math.min(len-t,3+r()*13),dir=a+(r()-.5)*1.7
      const u=x+Math.cos(dir)*d,v=y+Math.sin(dir)*d
      const line=[x,y,(x+u)*.5+r()*2-1,(y+v)*.5+r()*2-1,u,v]
      const thickness=w*(.58+.89*r())*(1-t/len*.88)
      stroke(line,chalk,.88,thickness+1.2,.6,1)
      stroke(line,shadow,.38,thickness+1.3)
      stroke(line,ink,.94,thickness)
      if(branches&&r()<.17){
        flake(x,y,w*1.7,w*2.65,.7)
        fracture(x,y,a+(r()<.5?1:-1)*(1.1+r()*.55),16+len*r()*.24,w*.52,false)
      }
      t+=d;x=u;y=v
      a+=(angle-a)*.36+(r()-.5)*.97
    }
  }

  // Make every random operation that crosses a texture edge periodic.
  function wrap(x,y,reach,fn){
    const original=r.seed
    for(let v=y+reach>N?-N:0;v<=(y<reach?N:0);v+=N){
      for(let u=x+reach>N?-N:0;u<=(x<reach?N:0);u+=N){
        r.seed=original
        fn(x+u,y+v)
      }
    }
  }

  const w=floor?256:192,h=floor?256:shell?384:256
  const joint=floor?2.4:shell?.85:1.65
  function seam(x,y,vertical,size){
    const path=[]
    for(let i=0;i<=size;i+=8){
      const offset=i===0||i===size?0:(r()-.5)*joint*.69
      path.push(x+(vertical?offset:i),y+(vertical?i:offset))
    }
    stroke(path,shadow,.16,joint+6)
    stroke(path,chalk,.75,joint+2,vertical?1:0,vertical?0:1)
    stroke(path,shadow,.48,joint+1.5)
    stroke(path,ink,shell?.62:.89,joint)
    for(let k=0;k<(floor?20:10);k++){
      const u=r()*size,a=(r()-.5)*2.8,b=1.2+r()**2*(floor?9:6)
      flake(x+(vertical?a:u),y+(vertical?u:a),vertical?b*.65:b,vertical?b:b*.65,.42+r()*.43)
    }
  }
  function anchor(x,y){
    const rad=shell?1.9:2.65
    const disc=(u,v,size,color,a)=>{
      c.globalAlpha=a;c.fillStyle=color;c.beginPath();c.arc(u,v,size,0,Math.PI*2);c.fill()
    }
    disc(x,y,rad*1.9,shadow,.14)
    disc(x+.65,y+1,rad+1,chalk,.87)
    disc(x,y,rad+.45,shadow,.8)
    disc(x-.2,y-.4,rad*.7,ink,.84)
    disc(x-.2,y+.82,rad*.48,'#bc9073',.69)
    if(r()<.36)trail(x,y+rad,6+r()*38,r()<.4?rust:shadow,.23)
  }

  for(let y=0;y<N;y+=h)for(let x=0;x<N;x+=w){
    rect(x,y,w,h,r()<.5?'#775542':chalk,r()*.058)
    if(floor)continue
    for(let i=0;i<w;i+=16){
      rect(x+i,y,16,h,r()<.5?shadow:chalk,r()*(shell?.045:.085))
      rect(x+i,y,1,h,shadow,.10+r()*(shell?.06:.21))
      rect(x+i+1,y,.72,h,chalk,.3)
    }
    for(let k=0;k<50;k++){
      const u=x+r()*w,v=y+r()*h
      rect(u,v,.5+r()*.95,Math.min(y+h-v,r()*87),r()<.57?ink:chalk,.09+r()*.24)
    }
    for(let k=0;k<8;k++)trail(x+9+r()*(w-18),y+1,13+r()**2*116,k===2?rust:shadow,.08+r()*.28)
    for(const u of [x+15,x+w-15])for(const v of [y+16,y+h-16])wrap(u,v,64,anchor)
  }

  for(let y=0;y<N;y+=h)for(let x=0;x<N;x+=w){
    wrap(x+w*.5,y,w*.5+9,(a,b)=>seam(a-w*.5,b,false,w))
    wrap(x,y+h*.5,h*.5+9,(a,b)=>seam(a,b-h*.5,true,h))
    if(r()<.6)wrap(x+w*r(),y,181,(a,b)=>fracture(a,b,1.4+(r()-.5)*1.9,33+r()*91,.9+r()*.68,true))
  }
  for(let i=0;i<5;i++){
    const x=140+r()*(N-280),y=140+r()*(N-280),a=r()*Math.PI*2,t=.84+r()*1.15
    wrap(x,y,249,(u,v)=>fracture(u,v,a,55+130*r(),t,true))
    wrap(x,y,180,(u,v)=>fracture(u,v,a+Math.PI,33+95*r(),t*.89,true))
  }

  for(let i=0;i<(floor?2600:1050);i++){
    const x=r()*N,y=r()*N,w=.86+3.6*r()**3
    wrap(x,y,6,(u,v)=>flake(u,v,w,w*(floor?.36+r()*.67:.5+r()*1.45),.24+r()*.59))
    if(!floor&&w>3&&r()<.38)wrap(x,y,48,(u,v)=>trail(u,v,5+r()*32,ink,.14))
  }
  c.globalAlpha=1
  const map=new CanvasTexture(sheet)
  map.name='Array / '+kind
  map.wrapS=map.wrapT=RepeatWrapping
  map.colorSpace=SRGBColorSpace
  map.anisotropy=4
  return map
}

// Small seamless repeats for furnishings. Keep the colour in the mesh.
function furnishing(name,n,shade){
  const sheet=document.createElement('canvas')
  sheet.width=sheet.height=n
  const c=sheet.getContext('2d'),im=c.createImageData(n,n)
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const k=(y*n+x)*4,d=shade(x,y)
    im.data[k]=d+2;im.data[k+1]=d+1;im.data[k+2]=d;im.data[k+3]=255
  }
  c.putImageData(im,0,0)
  const map=new CanvasTexture(sheet)
  map.name='Array / '+name
  map.wrapS=map.wrapT=RepeatWrapping
  map.colorSpace=SRGBColorSpace
  map.anisotropy=4
  return map
}

function homespun(){
  const r=stream(3817),yarn=()=>Array.from({length:64},()=>r()*14-7)
  const warp=yarn(),weft=yarn()
  return furnishing('woven cloth',256,(x,y)=>{
    const i=x>>2,j=y>>2,over=(i+j)&1
    const thread=over?warp[i]:weft[j],rib=(over?x:y)%4
    return 230+thread+(rib===0?-20:rib===2?15:4)+22*(r()-.5)
  })
}

function timber(){
  const r=stream(9891),{sin,PI}=Math
  // Wavering grain under uneven stain, without panel seams or anchor holes.
  const fibers=Array.from({length:512},()=>r()*25)
  return furnishing('worn timber',512,(x,y)=>{
    const u=x*PI/256,v=y*PI/256
    const g=y+1.5*sin(2*u+sin(v*5))+.6*sin(u*5+v*3)
    const wash=sin(u*2-v*4)*sin(v*7+u)
    return 232+15*wash+10*sin(g*PI/32)-fibers[Math.floor(g)&511]-33*sin(g*PI/16)**16+33*(r()-.5)
  })
}

let maps
export function surfaces(){
  return maps??={shell:painted('shell',741),floor:painted('floor',2252),wall:painted('wall',3046),
    cloth:homespun(),timber:timber()}
}

// One periodic mask shared by the old mine, the fort and the moving rig.
// Red is flaked enamel, green is vertical runoff, blue is a broad wash.
// Project in part space so the chips move with the cutter and its grab.
let wear
export function wearTexture(){return wear??=wearMask()}
function wearMask(){
 const r=stream(4047),chip=new Float32Array(N*N),stain=new Float32Array(N*N),wash=new Float32Array(N*N)
 for(const [n,s] of [[64,.48],[24,.4],[8,.35],[3,.28],[1,.17]])octave(chip,r,n,n,s)
 for(const [w,h,s] of [[32,192,.56],[8,96,.41],[2,48,.24]])octave(stain,r,w,h,s)
 octave(wash,r,128,128,.88)
 octave(wash,r,32,32,.34)
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=N
 const ctx=canvas.getContext('2d'),im=ctx.createImageData(N,N)
 for(let i=0,j=0;i<chip.length;i++,j+=4){
   im.data[j]=255*(.5+chip[i])
   im.data[j+1]=255*(.5+stain[i])
   im.data[j+2]=255*(.5+wash[i])
   im.data[j+3]=255
 }
 ctx.putImageData(im,0,0)
 const tex=new CanvasTexture(canvas)
 tex.wrapS=tex.wrapT=RepeatWrapping
 return tex
}
// The red bands share the projection of the concrete underneath. Abrade
// the pigment before lighting so the casting seams continue through it.
export function sandScoured(material,base){
 const wear=wearTexture()
 material.customProgramCacheKey=()=>'sand-scoured'
 material.onBeforeCompile=shader=>{
   shader.uniforms.wearMap={value:wear}
   shader.uniforms.baseY={value:base}
   shader.fragmentShader='uniform sampler2D wearMap; uniform float baseY;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
     vec3 wash=texture2D(wearMap,vMapUv*.73).rgb;
     vec3 grit=texture2D(wearMap,vMapUv*2.11).rgb;
     float h=vMapUv.y*6.-baseY;
     float dust=1.-smoothstep(.14,.53,h+.58*(wash.b-.5)+.32*(grit.r-.5));
     float streak=smoothstep(.5,.83,wash.g+.36*(grit.g-.5));
     float scuff=.67*grit.r+.33*wash.r+.25*(wash.b-.5);
     vec3 castColor=diffuseColor.rgb*vec3(.395,.323,.229);
     #include <color_fragment>
     if(vColor.r>2.*vColor.g){
       float bare=smoothstep(.602,.657,scuff);
       float faded=smoothstep(.33,.64,scuff)*.32;
       diffuseColor.rgb=mix(diffuseColor.rgb,castColor,max(bare,faded));
     }
     diffuseColor.rgb*=.99+.52*(wash.b-.5)+.29*(grit.b-.5)-streak*vec3(.35,.51,.62);
     diffuseColor.rgb=mix(diffuseColor.rgb,castColor*vec3(1.43,1.15,.94),.69*dust);
     diffuseColor.rgb*=.68+.32*smoothstep(.07,.28,h);
   `)
 }
 return material
}

export function weathered(material,paint=true,porchY=null){
 const wear=wearTexture()
 const key=paint?'worn-paint':'worn-cast'
 material.customProgramCacheKey=()=>porchY==null?key:key+'-rain'
 material.onBeforeCompile=shader=>{
   shader.uniforms.wearMap={value:wear}
   const attr='varying vec4 vWear;\n'
   shader.vertexShader=attr+shader.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
     vec3 a=abs(normal);
     vWear=vec4(a.y>max(a.x,a.z)?position.xz:a.x>a.z?position.zy:position.xy, max(normal.y,0.),position.y);
   `)
   shader.fragmentShader=attr+'uniform sampler2D wearMap;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
     #include <map_fragment>
     vec3 wear=texture2D(wearMap,vWear.xy/6.9).rgb;
     float soot=texture2D(wearMap,vWear.xy/17.4).b;
     float streak=smoothstep(.51,.88,wear.g)*(1.-vWear.z);
     vec3 body=diffuseColor.rgb;
     float chip=wear.r+.22*(streak+soot-.65);
     body*=.94+.25*(wear.b-.5)+.21*(soot-.5)-.32*streak;
     vec3 oxide=mix(vec3(.22,.075,.028),vec3(.052,.034,.025),smoothstep(.68,.87,chip));
     body=mix(body,oxide,${paint?'0.69':'0.22'}*smoothstep(.64,.72,chip));
     float sand=vWear.z*smoothstep(.27,.94,soot+.38*(wear.b-.5));
     diffuseColor.rgb=mix(body,vec3(.44,.305,.172),.27*sand);
   `)
   if(porchY!=null){
     // Runoff on upright panels, with mottled damp and moss rising from
     // the plinth. Keep the horizontal walking surfaces clear.
     shader.uniforms.porchY={value:porchY}
     shader.fragmentShader='uniform float porchY;\n'+shader.fragmentShader.replace('#include <alphamap_fragment>',`
       float foot=vWear.w-porchY+.52*(wear.b-.5)+.25*(wear.r-.5);
       float damp=(1.-smoothstep(-.5,.22,foot))*(1.-vWear.z);
       float runoff=smoothstep(.49,.79,wear.g+.28*(soot-.5))*(1.-vWear.z);
       diffuseColor.rgb*=1.-.37*damp-runoff*vec3(.24,.32,.4);
       float moss=smoothstep(.46,.65,wear.r+.55*(wear.b-.5))*damp;
       diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.115,.127,.041),.83*moss);
       #include <alphamap_fragment>
     `)
   }
 }
 return material
}
