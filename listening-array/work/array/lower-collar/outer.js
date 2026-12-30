import {mid,outside,path} from './layout.js'

// Offset the three faces of the original pipe wall. The columns stay
// at d=0, with open gaps between them and a clear drop on either side.
const k=Math.SQRT1_2, mitre=Math.SQRT2-1
// The upper ledge faces roughly 12–15 m of open air before the pipe
// casings. Keep a comparable span behind them and the full 5 m deck.
export const gap=14, setback=gap+5
const endX=path[0][0],pipeLine=[[endX,-45],[21,-45],[44,-22],[44,5]]
const [, [west,north],[east,south],[,landing]]=pipeLine
const diagonal=east-south
export const strip=d=>[[east+d,landing],[east+d,south-d*mitre],
                       [west+d*mitre,north-d],[endX,north-d]]
export const outerWall={x:east+setback,z:north-setback,diagonal:diagonal*k+setback}

// One pier on the angle bisector replaces the adjacent ends of the
// diagonal and east ranks. Measure both rows outwards from that pier.
const diagonalRun=Math.hypot(east-west,south-north)
const pitch=(diagonalRun+landing-south)/5
function rank(x,z,nx,nz,offsets,freestanding=true){
 const columns=offsets.map(([offset,base,projection=2])=>({offset,base,projection}))
 return {x,z,nx,nz,columns,freestanding}
}
// The last east pier sits just in front of the solid end wall.
const wallStart=east-5, endBay=(wallStart-path[3][0])/2
export const pipeRanks=[
 rank(endX,north,0,1,[[(west-endX)/2,-2]]),
 rank(west,north,-k,k,[[diagonalRun-2*pitch,-5],[diagonalRun-pitch,-3]]),
 rank(east,south,-Math.cos(Math.PI/8),Math.sin(Math.PI/8),[[0,-1,5]]),
 rank(east,south,-1,0,[[pitch,-8],[2*pitch,-6]]),
 rank(wallStart,landing,0,-1,[[endBay/2,-1],[1.5*endBay,-9]],false)
]

// s follows the bridge from the ring. After the bend, t=(x-z)/sqrt(2)
// runs uphill to a level, mitred landing facing the gallery.
export const grade=.103,run=10.25,rise=grade*run,bendHalf=2.21
const [x,z]=strip((gap+setback)/2)[0]
export const landingLength=4.4
export const turn=(x+z+landingLength)*k-outside,end=(x-z-landingLength)*k
// Lengthening the hall keeps the landing at the service line elevation.
export const climbStart=bendHalf,climbEnd=end-1.4,climbGrade=3.07/(climbEnd-climbStart)
export const climbAt=t=>rise+climbGrade*Math.max(0,Math.min(t,climbEnd)-climbStart)
export const walkY=mid+climbAt(end)
export const farGate={x,z,y:walkY,thick:.22,nx:0,nz:-1}
export const rampEnd=d=>end+mitre*d
export const landingEnd=d=>z+landingLength+mitre*d
export function onLanding(px,pz){
 return Math.abs(px-x)<=bendHalf && pz>=z && pz<=landingEnd(px-x)+.001
}

export function onFarWalk(x,z){
 const offset=Math.max(x-east,north-z,(x-z-diagonal)*k)
 return x>=endX && z<=landing && offset>=gap && offset<=setback
}
