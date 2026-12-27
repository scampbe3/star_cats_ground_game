import {crossings} from './wastes-land.js'

// Match the wind-scoured shelves in the ground shader and the few
// tussocks that can catch in them. The survey runs along -turf.x.
export function driftAt(s,t){
 return Math.sin(.63*t-.29*s)+.72*Math.sin(.92*s+.39*t)+.4*Math.cos(1.3*t-.43*s)
}

// Reuse the grain sampled for the rock. Restrict fine dirt to sheltered,
// upward-facing steps so the bare bedding still dominates from afar.
const end=crossings[1]-10
export const dustLedges=`
 if(turf.y>8.5 && abs(N.y)>.68 && -turf.x<${end.toFixed(1)}){
   float lee=sin(.63*turf.z+.29*turf.x)+.72*sin(-.92*turf.x+.39*turf.z)+.4*cos(1.3*turf.z+.43*turf.x);
   float catchment=smoothstep(1.10,1.77,lee+.82*(grit.g-.5)+.46*(fleck.r-.5));
   float ledge=smoothstep(.68,.94,abs(N.y))*smoothstep(8.5,11.,turf.y);
   vec3 silt=mix(vec3(.39,.28,.16),vec3(.8,.62,.34),grit.r)*(.68+.5*fleck.b);
   diffuseColor.rgb=mix(diffuseColor.rgb,silt,.56*catchment*ledge*dry*exposed*(1.-smoothstep(${(end-30).toFixed(1)},${end.toFixed(1)},-turf.x)));
 }
`
