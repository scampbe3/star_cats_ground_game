import * as T from 'three'
const {sin,cos,min,max}=Math
const ease=T.MathUtils.smoothstep

// From the cabin turn to the last ledge the trail climbs west. Bow the
// boundary across the trail so the two verges change at different times.
// A strip of sheltered ground holds its colour just past the first grove.
export function dryness(x,z){
 if(x>=342||z>=-632)return 0
 const wind=sin(.24*x-.41*z+1.4*sin(.15*z))+.48*cos(.51*x+.26*z)
 const ripple=sin(1.31*x+.79*z)+.6*cos(.87*x-1.38*z)
 const d=342-x+(5.7*wind+1.32*ripple)*ease(342-x,0,12)
 const rise=.29*ease(d,0,32)+.24*ease(d,21,39)+.29*ease(d,46,71)+.18*ease(d,63,103)
 const hollow=1-ease(((x-298)/12)**2+((z+687)/6)**2,0,1)
 const edge=ease(-z,632,672)
 return min(1,max(0,rise-.28*hollow))*edge
}

// Leave some crowns intact inside each thinning grove. The variation
// belongs to the tips of whole shoots, never to individual triangles.
export function fanScale(x,y,z){
 const d=dryness(x,z)
 if(d<.25)return 1
 const seed=.5+.5*sin(1.89*x+4.71*y+.72*z)
 return (1-.41*ease(d,.3,.86))*(1-ease(d+.3*seed,.81,1.02))
}

export function dryCrown(color,x,z){
 const d=dryness(x,z)
 if(!d)return color
 const c=color.isColor?color.clone():new T.Color(color)
 const l=.29*c.r+.6*c.g+.11*c.b
 const autumn=ease(d,0,.61),ash=ease(d,.46,.94)
 const target=new T.Color(1.7,.8,.2).lerp(new T.Color(.81,.49,.29),ash)
 return c.lerp(target.multiplyScalar(l),autumn)
}

function tintStone(geometry){
 const {position:p,color:c,outcrop}=geometry.attributes
 for(let i=0;i<p.count;i++){
   // Painted turf and moss only. Leave bare limestone, paving, and
   // the cool mineral seams untouched, even on a shared triangle.
   const g=c.getY(i)
   if(outcrop?.getX(i)||g<=1.05*c.getX(i)||g<=1.5*c.getZ(i)||p.getY(i)<48)continue
   const d=dryness(p.getX(i),p.getZ(i))*ease(p.getY(i),48,74)
   if(!d)continue
   const f=ease(d,.36,1)
   c.setXYZ(i,c.getX(i)*(1-d)+g*d*(1.24-.15*f),
     g*(1-d*(.04+.18*f)),c.getZ(i)*(1-d)+g*d*(.19+.09*f))
 }
}

// Bake one byte of exposure per vertex. Recolour the planted cards
// after sampling the atlas, before the normal shadow and fog passes.
const foliage=`
 varying float trailDry;
 vec3 weatherLeaf(vec3 leaf){
   float l=dot(leaf,vec3(.34,.50,.16));
   vec3 straw=mix(vec3(1.75,.89,.25),vec3(1.19,.79,.39),smoothstep(.48,.96,trailDry));
   return mix(leaf,l*straw,.86*smoothstep(.035,.73,trailDry));
 }
`
function weatherMaterial(mat,fern){
 const local=mat.clone()
 if(!fern){
   // Keep the same atlas, clock and depth map as the greener banks.
   local.uniforms.sheet=mat.uniforms.sheet
   local.uniforms.clock=mat.uniforms.clock
   local.defaultAttributeValues=mat.defaultAttributeValues
   local.map=mat.map
   local.alphaTest=mat.alphaTest
 }
 local.customProgramCacheKey=()=>fern?'ridge-fern':'ridge-leaves'
 local.onBeforeCompile=o=>{
   o.vertexShader='attribute float exposure; varying float trailDry;\n'+o.vertexShader
     .replace(/void main\(\)\s*\{/,'void main(){\n trailDry=exposure;')
   o.fragmentShader=foliage+(fern?
     o.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n diffuseColor.rgb=weatherLeaf(diffuseColor.rgb);'):
     o.fragmentShader.replace('tint*brush.rgb','tint*weatherLeaf(brush.rgb)'))
 }
 return local
}

export function weatherTrail(scene){
 const stone=['green vault','spring limestone','mountain strata','scattered boulders','lost paving','fern walk']
 let cards,fronds
 for(const m of scene.children){
   if(!m.name.startsWith('Highland · '))continue
   const name=m.name.slice('Highland · '.length)
   if(stone.includes(name)){tintStone(m.geometry);continue}
   const fern=name==='maidenhair beds'
   if(!fern&&name!=='mountain meadow'&&name!=='grotto and hanging gardens')continue
   const g=m.geometry,p=g.attributes.position
   if(!g.boundingBox)g.computeBoundingBox()
   if(g.boundingBox.min.x>=342||g.boundingBox.min.z>=-632)continue
   const weights=new Uint8Array(p.count)
   for(let i=0;i<p.count;i++)weights[i]=Math.round(255*dryness(p.getX(i),p.getZ(i)))
   g.setAttribute('exposure',new T.Uint8BufferAttribute(weights,1,true))
   if(fern)m.material=fronds??=weatherMaterial(m.material,true)
   else m.material=cards??=weatherMaterial(m.material,false)
 }
}
