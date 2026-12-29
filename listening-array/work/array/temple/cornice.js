import * as T from 'three'
import {well} from './skylight.js'

// Sweep the armour around the room as one continuous section. Each station
// is the intersection of the two adjoining offset walls, even at a return.
export function cornice({arch,mat,toolkit,perim}){
  const {mesh,flare}=toolkit(arch,mat)
  const drop=[3.46,4.68,3.86,3.28,4.28,3.94,4.31,3.66]
  const n=perim.length
  const axes=perim.map(([x,z],i)=>{
    const [a,b]=perim[(i+1)%n]
    return new T.Vector2(a-x,b-z).normalize()
  })
  const normals=axes.map(u=>new T.Vector2(-u.y,u.x))
  const miters=normals.map((a,i)=>{
    const b=normals[(i+n-1)%n]
    return a.clone().add(b).divideScalar(1+a.dot(b))
  })
  function station(i,d,y){
    const [x,z]=perim[i], m=miters[i]
    return [x+d*m.x, well.y+(y===null?.02:y-drop[i]), z+d*m.y]
  }
  const buffers={}
  function tri(m,a,b,c){
    ;(buffers[m]??=[]).push(...a,...b,...c)
  }
  function quad(m,a,b,c,d){
    tri(m,a,b,c);tri(m,c,d,a)
  }
  // [inset from wall, rise from the sloping lower arris, finish above]
  const section=[
    [-.035,0,'seal'],[.61,0,'metal'],[1.12,.19,'copper'],[1.12,.232,'blade'],
    [1.12,.97,'edge'],[1.035,1.055,'seal'],[.79,1.055,'wall'],
    [.79,2.28,'seal'],[1.12,2.28,'metal'],[1.46,2.47,'edge'],
    [1.46,2.54,'wall'],[1.46,null]
  ]
  // Sparse, tapered inlays terminate within a single plate, keeping
  // the shadow line and the folded edges unbroken across the corners.
  const wine={0:[.32,.84],2:[.43,.9],4:[.14,.69],6:[.21,.87]}
  const lamps={0:[.755,6],1:[.3,4],3:[.63,5],5:[.28,4],7:[.42,5]}
  for(let i=0;i<n;i++){
    const j=(i+1)%n,u=axes[i],normal=normals[i]
    for(let k=0;k<section.length-1;k++){
      const [d,y,m]=section[k], [e,h]=section[k+1]
      const a=station(i,d,y), b=station(j,d,y), c=station(j,e,h), f=station(i,e,h)
      const light=k===3&&lamps[i], enamel=k===6&&wine[i]
      if(!light&&!enamel){quad(m,a,b,c,f);continue}
      // Work in metres along the true mitered face. Cut a hole in the
      // plating, then fold its edges in to meet the recessed insert.
      const width=Math.hypot(b[0]-a[0],b[2]-a[2]), rise=h-y
      const point=([s,t],recess=0)=>[
        a[0]+s*u.x-recess*normal.x,
        a[1]+(b[1]-a[1])*s/width+t,
        a[2]+s*u.y-recess*normal.y
      ]
      let opening,inner
      const slot=(x,w,b,t,r)=>[[x+r,b],[x+w,b],[x+w-r,t],[x,t]]
      if(light){
        const [pos,count]=light, x=pos*width, l=.556*count+.38
        opening=slot(x-l/2,l,.129,.552,.201)
        inner=slot(x-l/2+.083,l-.166,.181,.5,.146)
      }else{
        const start=width*enamel[0], end=width*enamel[1]
        opening=[[start,.923],[end-.68,.126],[end,.126],[end-.61,1.091],[start+.36,1.091]]
        inner=[[start+.48,.937],[end-.67,.229],[end-.202,.229],[end-.67,.983],[start+.57,.983]]
      }
      const vec=p=>new T.Vector2(...p)
      const rect=[[0,0],[width,0],[width,rise],[0,rise]].map(vec)
      const tris=T.ShapeUtils.triangulateShape(rect,[opening.map(vec)])
      const points=[a,b,c,f,...opening.map(p=>point(p))]
      for(const [l,r,t] of tris)tri(m,points[l],points[r],points[t])
      const depth=light?.087:.116
      const back=inner.map(p=>point(p,depth))
      for(let l=0;l<opening.length;l++){
        const r=(l+1)%opening.length
        quad('seal',points[l+4],points[r+4],back[r],back[l])
      }
      for(const [l,r,t] of T.ShapeUtils.triangulateShape(inner.map(vec),[]))
        tri(light?'deep':'wine',back[l],back[r],back[t])
      if(light){
        const [pos,count]=light, x=pos*width
        for(let l=0;l<count;l++){
          const p=x+(l-count*.5)*.556+.057
          quad(i===0?'light':'ember',...slot(p,.442,.277,.379,.043).map(v=>point(v,.069)))
        }
        flare(...point([x,.331],-.015),count*.79,1.34,0xff7419,i===0?.28:.16)
        const glow=arch.children[arch.children.length-1]
        glow.rotation.y=-Math.atan2(u.y,u.x)
        glow.rotateZ(Math.atan2(b[1]-a[1],width))
      }
    }
  }
  return Object.entries(buffers).map(([key,positions])=>{
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
    geo.computeVertexNormals()
    const part=mesh(geo,key)
    part.name='Crosscut cornice · '+key
    return part
  })
}

