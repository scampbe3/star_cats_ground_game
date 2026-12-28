// X increases toward the lock. The two quays mirror across Z = -246.
export const quayEntry=[-184.92,-266.6,-1.4,-.28,4]
export const poolY=-4, bedY=-4.44, walkY=-2.88
export const rampX=-177.7, rampToe=-275.1, rampLip=-261
// Look across the cradle or down the middle sea steps. Both dry spots
// are the return points if a player falls off the service decks.
export const cradleEntry=[-225.2,-260,-1.12,.12,-12.8]
export const berthsEntry=[-225.1,-214,Math.PI/2,-.56,-12.8]
export const inQuay=(x,z)=>x>=-191&&x<=-130&&z>=-301&&z<=-255
export const inSump=(x,z)=>x>=-183&&x<=-155&&z>=-279&&z<=-261||
 x>=-155&&x<=-132&&z>=-270&&z<=-263

