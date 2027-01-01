import {line} from './plan.js'

// Salvaged observation plates sit on one shoulder of the firing step.
// Leave the middle of the step open, and the sight slot clear for shots.
export const plates=[[-59,1],[-7,-1],[11,1],[78,-1]].map(([station,side])=>{
 const x=line(station)-2.25,z=station+side*1.07
 // Local [bottom,top,left,right,thickness] in the plane of the plate.
 const parts=[[-.14,.25,-.58,.58,.15],[.65,.92,-.58,.58,.09],
   [.25,.65,-.58,-.435,.15],[.25,.65,.435,.58,.15]]
 // Packed shoulders alongside the uprights, just below the slot.
 const cheeks=[[-.19,.46,-.73,-.49,.39],[-.19,.46,.49,.73,.39]]
 return {x,z,parts,cheeks}
})
