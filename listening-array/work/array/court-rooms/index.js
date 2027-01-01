import {structure} from './structure.js'
import {laundryWalk} from './north.js'
import {eastWalk} from './east.js'
import {crewLanding} from './crew.js'
import {waiting} from './waiting.js'
import {kitchen} from './kitchen.js'
import {roost} from './roost.js'
import {sleeping} from './sleeping.js'
import {boilerRoom} from './boiler.js'
import {washingStation} from './wash.js'

export function courtRooms(solid,k,ivy,volume,deck,rail){
 const previous=k?.group('cableRooms')
 const kit={solid,k,ivy,volume,deck,rail,...structure(solid,k,volume)}
 laundryWalk(kit)
 eastWalk(kit)
 crewLanding(solid,k)
 waiting(solid,k,ivy)
 kitchen(solid,k,ivy)
 boilerRoom(solid,k)
 washingStation(solid,k)
 roost(solid,k,ivy)
 sleeping(kit)
 k?.group(previous)
}
