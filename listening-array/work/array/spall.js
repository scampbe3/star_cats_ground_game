// Small, non-blocking rubble. Shared world-space batches, including the
// loose paperwork, drink tins and splintered concrete on the old shore.
export function spall(k,x,y,z,rx,rz,count,size,trash=0){
 const {sin,cos,PI}=Math,{face,beam,mul}=k
 let seed=(x*57347+z*39211)|1
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 for(let i=0;i<count;i++){
   const a=rand()*PI*2,r=Math.sqrt(rand()),t=rand()*PI*2
   const X=x+rx*r*cos(a),Z=z+rz*r*sin(a)
   const p=(u,v,h)=>[X+cos(t)*u-sin(t)*v,y+h,Z+sin(t)*u+cos(t)*v]
   if(rand()<trash){
     if(rand()>.46){
       // Dented cans with a faded paper band.
       const color=[0xb44329,0xcd983e,0x427370,0x958876][i%4]
       beam(p(-.14,0,.085),p(.14,0,.085),.086,0x8c8981,'iron',7,true)
       beam(p(-.115,0,.085),p(.112,0,.085),.09,color,'iron',7)
       beam(p(-.068,0,.085),p(-.027,0,.085),.093,0xe9dcc0,'iron',7)
     }else{
       const c=i%2?0xe4cdaa:0xb9af8d,h=.028+rand()*.055
       face([p(-.18,-.105,.012),p(-.17,.14,.018),p(.04,.12,h),p(.07,-.13,h)],c,'iron')
       face([p(.07,-.13,h),p(.04,.12,h),p(.16,.125,.017),p(.18,-.12,.012)],0x938878,'iron')
     }
     continue
   }
   const d=size*(.12+.88*rand()**2),h=d*(.23+rand()*.67)
   const stone=[0xc3a47d,0x958574,0x746b61,0xd1c09c,0x837b70][i%5]
   let last
   const peak=p(.3*d,-.22*d,h)
   for(let j=0;j<=5;j++){
     const b=2*PI*(j%5)/5
     const next=p(d*cos(b),d*.66*sin(b),-.012)
     if(j)face([last,peak,next],mul(stone,.56+rand()*.67),'shell')
     last=next
   }
 }
}
