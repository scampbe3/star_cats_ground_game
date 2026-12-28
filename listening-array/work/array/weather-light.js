import * as T from 'three'

// Bake the window streaks and the two amber storm lights into one shader
// variant used only by the station. No extra dynamic lights for the coast.
export function weatherLight(runs,direct,lampPower){
 const variants=new Map()
 for(const [mesh,group] of runs){
   if(group!=='weather'||!mesh.material.isMeshLambertMaterial)continue
   const source=mesh.material
   if(!variants.has(source)){
     const mat=source.clone()
     mat.onBeforeCompile=shader=>{
       shader.uniforms.directSun=direct
       shader.uniforms.lampPower=lampPower
       shader.vertexShader='varying vec3 weatherPos;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        weatherPos=position+vec3(94.,-38.53,277.7);
       `)
       shader.fragmentShader='uniform float directSun,lampPower; varying vec3 weatherPos;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
        vec3 p=weatherPos;
        vec3 nrm=normalize(inverseTransformDirection(normal,viewMatrix));
        vec3 lightA=vec3(2.1,1.25,1.96)-p;
        vec3 lightB=vec3(4.69,1.23,8.1)-p;
        float amber=(.26+max(0.,dot(nrm,normalize(lightA))))/(.19+dot(lightA,lightA))
                   +(.26+max(0.,dot(nrm,normalize(lightB))))/(.2+dot(lightB,lightB));
        float haze=max(0.,1.-.117*p.z);
        float sun=max(0.,dot(nrm,normalize(vec3(.18,.32,-1.))))+.11;
        float bar=p.x+.18*p.z;
        float shadow=min(min(abs(bar+3.62),abs(bar+1.88)),min(abs(bar-.37),abs(bar-3.28)));
        float glint=directSun*smoothstep(.02,.06,shadow);
        float ripple=sin(11.*p.z+sin(3.6*p.x)+sin(p.z*2.1+2.*p.x))*.17;
        float wet=(.58+ripple)*max(0.,1.-abs(bar-1.43)*.5)*step(p.y,.07);
        vec3 gold=lampPower*vec3(1.,.44,.115);
        outgoingLight+=gold*amber*.93*(diffuseColor.rgb+.016);
        outgoingLight+=vec3(1.,.52,.27)*sun*haze*glint*(diffuseColor.rgb*1.39+.018);
        outgoingLight+=haze*glint*wet*vec3(.215,.084,.043);
        float shine=max(0.,dot(reflect(normalize(-lightA),nrm),normalize(cameraPosition-(p-vec3(94.,-38.53,277.7)))));
        outgoingLight+=gold*pow(shine,26.)*amber*.27;
        #include <opaque_fragment>
       `)
     }
     variants.set(source,mat)
   }
   mesh.material=variants.get(source)
 }
}

// Broken panes are transparent fragments at the edges of open bays.
// One indexed draw for all pieces and their thin amber, sunlit fractures.
export function glazing(scene,point,rand){
 const pos=[],rgba=[],idx=[]
 const tint=new T.Color()
 function face(v,c,alpha){
   const b=pos.length/3
   tint.setHex(c)
   for(const p of v){
     pos.push(...point(p))
     rgba.push(tint.r,tint.g,tint.b,alpha)
   }
   for(let i=1;i<v.length-1;i++)idx.push(b,b+i,b+i+1)
 }
 function light(a,b,low,high,side,broken){
   const pt=(u,v)=>{
     const x=a+(b-a)*u,h=low+v*(high-low)
     return side?[5.28,h,x]:[x,h,1.14-.19*h]
   }
   if(!broken)face([pt(0,0),pt(1,0),pt(1,1),pt(0,1)],0x9398d9,.21)
   else{
     const volt=high-low<1?.677:.139
     const rim=[[0,1],[0,.58],[rand()*.19,.78],[.13,1-volt*rand()],[.31,.9],[.38,1]]
     if(broken===2)rim.push([.58,.96],[.73,.9],[.9,.77],[1,.41],[1,1])
     // Thin irregular wedge per segment avoids a fan over concave shards.
     for(let j=1;j<rim.length;j++){
       const [x,y]=rim[j-1],[X,Y]=rim[j]
       face([pt(x,1),pt(x,y),pt(X,Y),pt(X,1)],0x8287c2,.31)
       face([pt(x,y),pt(X,Y),pt(X,Y+.006),pt(x,y+.006)],0xffcd8b,.73)
     }
     face([pt(.015,0),pt(.011,.19),pt(.099,.08),pt(.063,0)],0x898ab5,.36)
   }
   if(!broken||broken===2){
     const x=.08+.04*rand()
     face([pt(x,.83),pt(x+.076,.978),pt(x+.11,.981),pt(x+.023,.84)],0xffcfb8,.19)
   }
 }
 const xs=[-5.35,-3.62,-1.88,.37,3.28,5.35]
 for(let i=0;i<5;i++){
   const a=xs[i],b=xs[i+1]
   light(a,b,1.18,3.96,false,[0,2,1,2,0][i])
   light(a,b,3.96,4.8,false,i===2?2:0)
 }
 for(const a of [.8,3.5,6.2]){
   light(a,a+2.7,1.18,3.96,true,a===3.5?2:0)
   light(a,a+2.7,3.96,4.8,true,0)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(rgba,4))
 geo.setIndex(idx)
 const mat=new T.MeshBasicMaterial({transparent:true,side:T.DoubleSide,vertexColors:true,depthWrite:false})
 mat.forceSinglePass=true
 const glass=new T.Mesh(geo,mat)
 glass.name='Weather Room • salt glass'
 scene.add(glass)
 return (t,cam)=>{glass.visible=cam.position.z< -138}
}
