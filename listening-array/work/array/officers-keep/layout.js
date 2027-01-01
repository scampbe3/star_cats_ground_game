// Leave a full bay for the far stair and its landing between the cabin
// rows and the fixed captain's walk. Both ends use the same stair section.
export const count=12, pitch=6, farEnd=-6
export const length=count*pitch, nearEnd=farEnd+length
export const mid=farEnd+length/2
export const cabinZ=i=>nearEnd-pitch*(i+.5)
// Each end starts at local z=12 and faces away from the centre.
export const entryShift=nearEnd-12
export const farShift=farEnd+12
export const captainWalk=-11.7
export const keepEntry=[-.825,nearEnd+10.61,0,-.042,2.4]
