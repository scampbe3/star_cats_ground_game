// Layout and art make separate synchronous passes through the same builders.
// Scope both to the prop, even when helpers close over solid() or the kit.
// Nested parts restore their parent's state before the next wall or floor.
export let buildingForeground=false
export function foreground(build){
 const previous=buildingForeground
 buildingForeground=true
 try{return build()}finally{buildingForeground=previous}
}
