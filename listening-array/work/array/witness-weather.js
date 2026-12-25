import {DataTexture,RepeatWrapping,LinearFilter,LinearMipmapLinearFilter} from 'three'

// One shared salt / mineral / runoff tile, projected in local space so the
// weathering on each shutter travels with the metal when the doors part.
export function saltAir(){
 const n=384,data=new Uint8Array(n*n*4)
 let seed=940231
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const table=Float32Array.from({length:128*128},rnd)
 function field(x,y,w,h=w){
   const X=x*w/n,Y=y*h/n,l=Math.floor(X),b=Math.floor(Y),u=X-l,v=Y-b
   const i=(l+1)%w,j=(b+1)%h
   return (1-v)*((1-u)*table[128*b+l]+u*table[128*b+i])+v*((1-u)*table[128*j+l]+u*table[128*j+i])
 }
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
   const a=(y*n+x)*4,fine=rnd()
   data[a]=255*(.29*field(x,y,6)+.21*field(x,y,15)+.18*field(x,y,35)+.15*field(x,y,88)+.17*fine)
   data[a+1]=255*(.42*field(x,y,17,3)+.29*field(x,y,61,8)+.29*field(x,y,128,4))
   data[a+2]=255*(.64*field(x,y,4)+.22*field(x,y,22)+.14*fine)
   data[a+3]=255*fine
 }
 const map=new DataTexture(data,n,n)
 map.wrapS=map.wrapT=RepeatWrapping
 map.generateMipmaps=true;map.minFilter=LinearMipmapLinearFilter;map.magFilter=LinearFilter
 map.needsUpdate=true
 return map
}

export const patina=`
 vec4 grain=texture2D(saltAir,stoneCoord);
 vec4 runoff=texture2D(saltAir,stoneCoord*vec2(.46,.38)+.32);
 float exposed=1.-smoothstep(-80.5,-78.8,foyer.z);
 float damp=1.-smoothstep(1.42,2.1,foyer.y);
 float trails=smoothstep(.54,.77,grain.g+.26*(runoff.g-.5));
 float worn=grain.r+.065*trails+.062*damp+.21*(runoff.g-.48);
 float scar=smoothstep(.625,.693,worn);
 vec3 mineral=mix(vec3(.088,.038,.018),vec3(.033,.067,.054),smoothstep(.4,.69,grain.b));
 float strength=.54+.46*exposed;
 outgoingLight*=1.-strength*(.07+.31*trails+.26*damp+.14*grain.a+.18*runoff.r);
 outgoingLight=mix(outgoingLight,mineral*(.58+grain.a*.62),scar*.87*strength);
 outgoingLight+=vec3(.12,.097,.073)*strength*smoothstep(.74,.78,worn);
`

// Pieces of the fallen grille and fragments of coping washed into corners.
// Triangles share the same static material batches as the structure.
export function spall({face,mul},x,y,z,spread,seed){
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 for(let i=0;i<29;i++){
   const u=x+(rand()-.5)*spread,v=z+(rand()-.5)*spread*.78
   const r=spread*(.018+.123*rand()**3),h=y+.016
   const crown=[u+.18*r,h+r*(.27+.61*rand()),v-.27*r]
   const c=[0x8e785f,0x62493b,0xc5b39c,0x47513b,0xaf5332][i%5]
   const corner=j=>[u+r*Math.sin(j*1.257+i),h,v+r*.8*Math.cos(j*1.257+i)]
   for(let j=0;j<5;j++)face([corner(j),corner(j+1),crown],mul(c,.78+rand()*.39),'wall')
 }
}
