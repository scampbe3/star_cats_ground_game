import * as T from 'three'
import {dockFinish,dockFog} from '../dry-dock/finishes.js'
import {weatherTexture} from '../coast-air.js'
export {edges} from '../crosscut/finish.js'

// Read the dry dock's own sRGB swatches. Hand-lit architecture consumes
// sRGB values, while the hardware uses Three's linear Phong pipeline.
let seed=477
export let field, dock, matte
export function initFinishes(){
 if(field)return
 field=weatherTexture(()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296))
 const finishes=dockFinish(field,new T.Vector3())
 const colors=group=>Object.fromEntries(Object.entries(group).map(([name,m])=>[name,m.color.getHex()]))
 dock=colors(finishes.armor)
 matte=colors(finishes.matte)
}
export const fog=dockFog()
// The rack hall is deeper than the dock. Preserve optical depth per room.
fog.density*=.43
export const swatch=val=>new T.Vector3(val>>16,(val>>8)&255,val&255)

// Project the dry dock's oxide, grain and fine wear at the scale of a ship.
export const weatherGLSL=`
uniform sampler2D field;
vec3 weather(vec2 uv){
  vec3 oxide=texture2D(field,uv*vec2(.083,.119)).rgb;
  vec3 grain=texture2D(field,uv*mat2(.28,.16,-.16,.28)).rgb;
  vec3 fine=texture2D(field,uv*vec2(.8,1.27)).rgb;
  return vec3(oxide.r,grain.g,fine.r);
}
float patina(vec3 grit){
  return dot(grit-.5,vec3(.78,.71,.52));
}
`
