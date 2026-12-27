import {exchange} from './tide-exchange.js'
import {cape,southCape} from './tide-cape.js'
import {stadium} from './tide-stadium.js'
import {cut} from './tide-cut.js'

export function tide(solid,k,ivy,scene){
 cape(solid,k,ivy)
 southCape(solid,k,ivy)
 const bowl=stadium(solid,k,ivy,scene)
 const pool=cut(solid,k,ivy,scene)
 const flood=exchange(solid,k,ivy,scene)
 if(k)return (t,cam)=>{bowl?.(t,cam);pool(t,cam);flood(t,cam)}
}
