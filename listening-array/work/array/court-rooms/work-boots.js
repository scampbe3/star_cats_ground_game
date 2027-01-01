// A pair left toe-out under the bench. The welt, padded collar and
// recessed lining follow the same last so the openings stay hollow.
export function workBoots({face,rod,mul}){
 const rubber=0x24222a,hide=0x994526,welt=0xd49049,lace=0xffdb8c
 for(const side of [-1,1]){
   const yaw=side<0?-.252:.117,c=Math.cos(yaw),s=Math.sin(yaw)
   const pt=(x,y,z)=>[side*.152+c*x+s*z,y,side*.018+c*z-s*x]
   const lean=y=>side*Math.max(y-.15,0)*.081
   let last
   function band(y,w,toe,heel,tone,tilt=0){
     const profile=[[.53,1],[-.53,1],[-.91,.89],[-1,.65],[-.88,.13],
       [-.56,0],[.56,0],[.88,.13],[1,.65],[.91,.89]]
     const ring=profile.map(([x,z])=>pt(x*w+lean(y),y+tilt*x*side,heel+(toe-heel)*z))
     if(last)for(let i=0;i<10;i++){
       const j=(i+1)%10
       face([last[i],ring[i],ring[j],last[j]],tone)
     }
     last=ring
   }
   band(0,.114,.229,-.219)
   band(.037,.119,.236,-.22,rubber)
   band(.052,.118,.234,-.218,welt)
   band(.073,.112,.226,-.21,0x4c3026)
   band(.111,.107,.216,-.207,0x834026)
   band(.134,.101,.166,-.205,0xb35c2e)
   band(.163,.097,.069,-.198,0xc37542)
   band(.212,.096,.032,-.198,hide)
   band(.299,.099,.012,-.202,0xb05a30,.008)
   band(.316,.105,.013,-.21,0xde8034,.009)
   band(.355,.113,.019,-.218,0x51322a,.013)
   band(.368,.083,-.002,-.193,0x955839,.014)
   band(.304,.068,-.021,-.176,0x372725)
   face(last.reverse(),0x150f17)
   // Brass eyelets and alternating diagonals on the front of the tongue.
   const rows=[[.17,.065],[.211,.036],[.252,.027],[.293,.018]]
   for(const [i,[y,z]] of rows.entries())for(const d of [-1,1]){
     const x=lean(y)+d*.043
     face(Array.from({length:6},(_,j)=>{
       const a=j*Math.PI/3
       return pt(x+.014*Math.cos(a),y+.013*Math.sin(a),z-.004*Math.sin(a))
     }),0xd7974c)
     if(i===rows.length-1)continue
     const [v,t]=rows[i+1],lift=d===1?.011:.005
     rod(pt(x,y,z+lift),pt(lean(v)-d*.043,v,t+lift),.007,lace,4)
   }
   // Short contrasting pull tab folded over the back of each cuff.
   face([pt(-.021,.345,-.169),pt(.021,.345,-.169),
     pt(.021,.397,-.212),pt(-.021,.397,-.212)],0xc54b29)
   face([pt(-.021,.397,-.212),pt(.021,.397,-.212),
     pt(.021,.305,-.222),pt(-.021,.305,-.222)],0x97391f)
   for(let i=-2;i<=2;i++){
     const x=i*.023
     face([pt(x-.006,0,.23),pt(x+.006,0,.23),pt(x+.009,.033,.2365),pt(x-.009,.033,.2365)],0x100f14)
     const y=.096+.011*Math.sin(7*i+side),z=.227-(y-.073)*.263
     face([pt(x-.012,y,z),pt(x+.009,y+.003,z-.00079),pt(x-.002,y+.009,z-.00237)],mul(welt,.89))
   }
 }
}
