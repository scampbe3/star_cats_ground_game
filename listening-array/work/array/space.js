// Only the active space handles player and equipment queries. The coast
// remains intact (including parked vehicles and machinery) between visits.
export let interior=null
export function setInterior(space){interior=space}
