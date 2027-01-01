// Above local sea datum. One upper floor all the way from the clock to the car.
export const hallY=1.4,deckY=10.4,soffitY=deckY+6
// Keep the axis of the narrower Arena end through the wider clock foyer.
export const arenaDoorX=(-16+5)/2,clockDoorX=arenaDoorX,clockEndZ=-79.52
// The rock and the collision backing both step behind the west stair return.
export const stairBay={west:-21,east:-14.08,front:-11.1,back:-62,foot:-21.4,top:-54.5}
// The exposed well goes back to the dividing wall between the lifts.
export const shaftEnd=-71.4
// The west row leaves a 2.48 m lift aisle. The east row stands out in
// the wider window bay. Both rows share the same three crossbeams.
export const pierX=[-11,6]
export const spanCentre=(pierX[0]+pierX[1])/2
// Equal setbacks, each bed centred in its own bay.
export const planter={x:arenaDoorX,z:-26.54,w:1.6,d:3.88,r:1.06}
export const clockPlanter={...planter,x:spanCentre,z:clockEndZ-planter.z}
export const middlePlanter={...planter,x:(planter.x+clockPlanter.x)/2,z:(planter.z+clockPlanter.z)/2}
export const hallPlanters=[planter,middlePlanter,clockPlanter]
const firstPier=stairBay.top-.9
export const pierZ=[firstPier,(firstPier+shaftEnd)/2,shaftEnd]
