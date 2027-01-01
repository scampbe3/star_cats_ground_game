import {turned} from '../court-props.js'
import {spall} from '../spall.js'
import {conduit,rustEdge} from './structure.js'

// The old domestic hot-water plant at the blind end below the kitchen.
// The burner faces the door end of the passage (-X).
export function boilerRoom(solid,k){
 solid?.(29.8,32.36,8,11.42,-252.82,-250.46)
 solid?.(30.65,32.36,8,10.63,-250.46,-248.7)
 solid?.(26.97,29.18,8,10.58,-249.01,-248.44)
 if(!k)return
 const {beam,slab,line}=k,spin=turned(k)
 const dark=0x242d33,iron=0x536069,oxide=0x944530,teal=0x557878,steel=0x92948c,cream=0xcdbf9d
 const x=31.1,z=-251.66
 slab(29.86,32.29,8,8.18,-252.82,-250.49,0x928772)
 spin(x,8.18,z,.96,3.19,[[.86,0],[.86,.05],[1,.06],[1,.1],[.95,.1],[.95,.27],[1,.28],
   [1,.305],[.97,.31],[.97,.86],[1,.86],[1,.89],[.94,.9],[.84,.955],[.56,.99],[.35,1]],
   [dark,iron,oxide,dark,iron,steel,iron,dark,teal,iron,steel,dark,teal,teal,iron,dark],24,'iron')
 // Corrosion follows the lower folded seam and runs from the top band.
 for(const top of [false,true])rustEdge(k,(u,v)=>{
   const a=top?4.6-u:1.68+u
   return [x+.936*Math.cos(a),top?10.92-v*1.64:9.18+v,z+.936*Math.sin(a)]
 },2.92,top?986:718)
 // Flue to the wall and two supply branches up to the existing header.
 conduit(k,[[x,11.24,z],[x,11.68,z],[31.47,12,z],[32.39,12,z]],.254,iron)
 for(const X of [31.62,32.23])beam([X,12,z],[X+.14,12,z],.29,dark,'iron',10,true)
 for(const [X,Z,c,h] of [[30.84,-249.11,oxide,10.41],[30.99,-249.54,iron,9.56]]){
   conduit(k,[[X,h,-250.88],[X,h,Z-.24],[X,h+.24,Z],[X,12.08,Z]],.094,c)
   for(const H of [h+.39,11.83])beam([X,H,Z],[X,H+.121,Z],.133,steel,'iron',8,true)
 }
 // An inspection dial with the needle almost resting against its stop.
 slab(30.03,30.27,9.71,10.51,z-.49,z+.49,dark,'iron')
 slab(29.99,30.03,9.76,10.46,z-.45,z+.45,0xa39e84,'iron')
 const dial=(X,r,c)=>beam([X+.065,10.11,z],[X,10.11,z],r,c,'prop',20,true)
 dial(29.938,.288,dark);dial(29.924,.249,cream)
 const mark=(a,r)=>[29.915,10.11+r*Math.cos(a),z+r*Math.sin(a)]
 for(let j=-5;j<=5;j++)beam(mark(j*.43,.158),mark(j*.43,.217),.014,j>3?oxide:dark,'prop')
 beam(mark(0,0),mark(-1.86,.185),.025,oxide,'prop')
 beam([29.919,10.11,z],[29.892,10.11,z],.04,dark,'iron',8,true)
 // Deep burner throat. Only the narrow gaps in its guard show the flame.
 slab(29.87,30.36,8.33,9.17,z-.58,z+.58,dark,'iron')
 slab(29.82,29.87,8.44,9.06,z-.49,z+.49,oxide,'iron')
 slab(29.79,29.82,8.54,8.93,z-.405,z+.405,0x372316,'prop')
 for(let j=0;j<7;j++){
   const Z=z-.38+.117*j
   slab(29.74,29.79,8.51,8.958,Z,Z+.056,dark,'iron')
 }
 for(const Z of [z-.54,z+.54])for(const y of [8.39,9.1])
   beam([29.87,y,Z],[29.824,y,Z],.037,steel,'iron',6,true)
 // A smaller expansion vessel on a rusted support with a return line.
 for(const Z of [-249.91,-249.15])slab(30.93,31.96,8,8.48,Z,Z+.087,oxide,'iron')
 slab(30.82,32.13,8.48,8.56,-250.08,-248.88,iron,'iron')
 spin(31.64,8.56,-249.46,.462,1.77,[[.66,0],[.92,.06],[1,.16],[1,.51],[1.05,.53],
   [1.05,.56],[1,.57],[1,.89],[.84,.96],[.52,1]],[iron,oxide,oxide,dark,iron,dark,oxide,oxide,oxide,dark],14,'iron')
 conduit(k,[[31.64,10.3,-249.46],[31.64,10.97,-249.46],[31.64,11.14,-249.29],[31.64,11.14,-248.39]],.064,iron)
 // A stripped fuse cabinet, snapped cover, old fuses and hanging leads.
 slab(27.05,29.08,8.84,10.55,-248.68,-248.44,iron,'iron')
 slab(27.12,29,8.91,10.48,-248.696,-248.68,dark,'wall')
 for(let j=0;j<5;j++){
   const X=27.26+j*.344
   slab(X,X+.24,9.78,10.28,-248.79,-248.69,0x726658,'iron')
   if(j!==2)beam([X+.12,9.86,-248.824],[X+.12,10.19,-248.824],.071,cream,'iron',8,true)
   const Z=-248.79-j*.022
   line([[X+.12,9.78,Z],[X+.09,9.33,Z],[X+.18,8.98,Z],[X+.36,9.01,Z],[X+.4,9.37,Z]],.022,j%2?oxide:0x181c21)
 }
 for(const X of [27.24,28.9])conduit(k,[[X,10.55,-248.59],[X,11.17,-248.59],[X,11.38,-248.38]],.066,iron)
 slab(27.46,28.83,8.01,8.074,-249.71,-248.85,0x526360,'iron')
 for(let j=0;j<6;j++)slab(27.6+j*.108,27.66+j*.108,8.074,8.087,-249.52,-249.05,dark,'iron')
 spall(k,28.93,8,-249.89,1.41,.94,22,.18,.19)
 spall(k,29.44,8,-252.71,.77,.82,14,.23)
}
