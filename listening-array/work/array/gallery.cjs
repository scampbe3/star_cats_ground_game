// Package the camera views into a portable, offline contact sheet.
const fs=require('node:fs'),path=require('node:path')
const dir=path.resolve(__dirname,'../../outputs')
const tour=[
 ['Tide Lens','The southern trail','A flight of sixty steps drops from the windbreak to the causeway.'],
 ['Tide Lens - Offshore','The offshore ring','A view over the open crown, 208 metres across.'],
 ['Tide Lens - Passage','Gatehouse','The passage under the north stand lines up with the entrance to the Exchange.'],
 ['Arena Stadium - Aerial','Arena Stadium','Two footbridges cross the circuit. The track continues underneath both of them.'],
 ['Arena Stadium','The eastern stand','The broken casing of the old relay faces the grandstand.'],
 ['Skimmer Cut','Skimmer Cut','A stranded racer sits in the shallows below the timekeepers’ windows.'],
 ['Skimmer Cut - Starting Lights','The starting grid','Two amber lights still burn on the far bend.'],
 ['Drowned Exchange - Island','The central island','The north bridge leads straight into the shell of the Exchange.'],
 ['Drowned Exchange','Drowned Exchange','The level crossing passes between two fallen screen banks. Side stairs lead up to the transformers and down into the flood.'],
 ['Drowned Exchange - Refuge','A place to sleep','Someone left a lantern burning on the first dry landing.'],
 ['Drowned Exchange - Flood','Below the screens','From the basin, the lowest flight of steps leads back to the crossing.']
]
const coast=[
 ["Bluff Path","Bluff Path","Below Cableway Court, take the stairs on the right and turn right again at the foot of the steps. The flagstones lead away from Rain Gate."],
 ["Cableway Court - Overlook","The Rain Gate overlook","Walk to the western rail of Cableway Court for a clear view of both falls."],
 ["Cableway Court - Bluff Steps","The seaward stair","Facing Rain Gate on the upper terrace, turn right and descend twenty steps to the trail."],
 ["Bluff Path - Relay","The signal post","One small receiver stands beside the pine. The silhouette behind it belongs to the island’s much larger dish."],
 ["Bluff Path - Intake","High above the path","The plant rooms look down through the gap in the bluff. Two copper pipes run up the dark stair tower."],
 ["Cracked Cove - Waterline","In the shallows","Step off the paving to wade through the breakers. The sand continues under the water."],
 ["Cracked Cove","Cracked Cove","The trail slips beneath the inland shoulder of the arch. Follow the shoreline through the spray and back up to the meadow."],
 ["Bluff Path - Research Station","Research Island","A quarter turn left from the kitchen brings the whole crossing into view. The lab occupies the top floor below the dish."],
 ["Weather Room - Station","From the Weather Room","Back on Rain Gate, the same missing reflector panels are visible against the evening sky."],
 ["Rain Gate - Ladder","The first ladder","On the Lantern Court side, the faded yellow ladder starts just beside the illuminated passage."],
 ["Rain Gate - On the Ladder","On the ladder","Press E to mount. Use W and S to move, Shift to climb faster and Space to jump off."],
 ["Rain Gate - Landing","The first landing","Follow the yellow edges around the tower. The first short gap leads to a suspended service deck."],
 ["Rain Gate - Span","Under the bridge","Exposed steel marks the first hanging slab. The next landing has a broken rail facing the gap."],
 ["Rain Gate - Crossing","Across the falls","Use a second jump to reach the higher slab, then turn left toward the far pier."],
 ["Rain Gate - Top Flight","The last climb","Around the corner, the last ladder rises beside the waterfall."],
 ["Weather Room - Exterior","Above Rain Gate","Step through the open door onto the upper floor of the old control booth."],
 ["Weather Room","The Weather Room","Rose keeps a telescope and binoculars by the window above the sea."],
 ["Weather Room - Bunk","Home for the night","A bunk, a lamp and a kettle occupy the sheltered side of the room."],
 ["West Cut - East Portal","The inland threshold","Both sides of the old entrance meet the bluff beside the trail from Cloudbank."],
 ["West Cut - West Portal","The seaward threshold","At the far end the service cut opens onto the promenade."],
 ["Patchwork Arcade","Patchwork Arcade","Under the yellow shutters, brass scales sit between stacks of supplies and a salvaged radio. Look for the price tags on the counter."],
 ["The Last Tap - Wheel","The pump house","The control booth sits high above the stairs. Both broken outlets line up with holes in the concrete."],
 ["The Last Tap - Walk","The wheel gallery","Take the two short steps off the stair landing to walk beside the rim."],
 ["The Last Tap - Outlet","Beneath the pipes","Two broken outlets hang over recessed grates. Only the centre pipe still feeds the water station."],
 ["Cloudbank - Bank","The new inlet","Look over the west rail of the low bridge. The water reaches all the way back to the cliff below the apartments."],
 ["Cloudbank - Sea Cut","Beneath the crossing","The corner rail ends at the pump house quay. The channel runs underneath the bridge and out to sea."],
 ["Cableway Court - Arcade","Under the arcade","Follow the string lights past the old shutters to find the occupied bays."],
 ["Cableway Court - Kitchen","The tea counter","Bamboo steamers sit beside the bowls. Order slips still hang from the crossbar."],
 ["Cableway Court - Berth","A bed for one","Follow the row of landscape prints to the camera on the bedside chest."],
 ["Cableway Court - Nursery","The nursery","Trellises and irrigation pipes turn a pair of old chillers into vegetable beds."],
 ["Cableway Court - Radio Camp","Under the blue canvas","Water drums and strapped cases flank the field camp near the stairs."],
 ["Cableway Court - Receiver","The radio bench","Someone has marked a route on the chart above the receiver."],
 ["Rain Gate - Return","The intake","Look for the red maple by the pipe road. A short flight of steps climbs from here to the shop."],
 ["Rain Gate - Cell Swap","Cell Swap 06","Follow the stairs around the maple. Spent cells sit outside a buckled shutter. A charged pack glows at the back of the shop."],
 ["Rain Gate - Maple Walk","The corner walk","Facing the storefront, turn right. The walk wraps around the wall and descends to the maple beside the pipe road."],
 ["Rain Gate - Pipes","Rain Gate pipework","Look beneath the maintenance platform to see the pipe elbow between its two supports."],
 ["Clock Hall - Clock","The stopped clock","Turn back from Cloudbank to find the shattered clock over the entrance."],
 ["Clock Hall - Tree","The yellow tree","Yellow leaves drift across the tiles beneath the broken roof."],
 ["Clock Hall - Breach","The fallen arch","The roof has come down where the window wall meets the meadow."],
 ['West Cut','West Cut','Turn west just before the paths split at Cloudbank. The paved spur runs through the gap in the ridge.'],
 ['West Cut - Promenade','The promenade','The golden tree marks the courtyard just outside the tunnel. Follow the ochre line past the pines for Rain Gate.'],
 ['West Cut - Courtyard','The fallen floor','Step down into the rubble. The broken slab leads to the room behind the shattered window.'],
 ['West Cut - Return','Seaward relay','The old shutters face a sheltered terrace on the other side of the ridge.'],
 ['Lantern Court - Quay','Lantern Court','The shorter quay ends at the first waterfall. The two halves of a broken walkway frame the water.'],
 ['Lantern Court','The residential steps','A few lit homes face the maple and the quay.'],
 ['Rain Gate','Rain Gate','The illuminated passage at the base of the near tower leads to Lantern Court.'],
 ['Cableway Court - Ramp','The plaza ramp','Walk up the incline to reach the gallery above the plaza.'],
 ['The Last Tap','The Last Tap','The water station sits just below the pump wheel.'],
 ['Cableway Court - Tram Walk','Tram platform','A straight diagonal leads from the upper gallery to the maple at the end of the platform.'],
 ["Cloudbank - Lower Bridge","Lower crossing","From Cableway Court, cross to the grass path at the foot of the apartments."],
 ["Cloudbank - Passage","Beneath the apartments","The steel ribs frame the path to the lower crossing."],
 ["Cloudbank - Parapet","On the parapet","Jump onto the left ledge of the first stair. Walk up to the landing and turn left to reach the second flight."],
 ['Cloudbank','Cloudbank','The first stair climbs to the apartment with the blue balcony. Shots pass through the broken panes.'],
 ['Clock Hall - Gallery','Tram gallery','Double jump across the broken walkway to reach the platform.'],
 ['Clock Hall','Clock Hall','The stair rises along the cliff wall while the main path continues below.'],
 ['Clock Hall - Tram','Offshore platform','Both ends of the line are broken. The car is open.'],
 ['Clock Hall - Track','Above the waves','The viaduct follows the shoreline on forked concrete piers.'],
 ['Clock Hall - Arena','The stadium approach','Look for the open doors below the broken windows.'],
 ['Coastal Paving','The southern path','Follow the weathered service panels to the crest above Tide Lens.'],
 tour[4],tour[8],tour[10]
]
function gallery(views,name){
const photos=views.map(([file,title,caption],i)=>{
 const data=fs.readFileSync(path.join(dir,file+' - In Game.jpg')).toString('base64')
 return '<figure '+(i?'hidden':'')+'><img alt="'+title+'" src="data:image/jpeg;base64,'+data+'"><figcaption><h1>'+title+'</h1><p>'+caption+'</p></figcaption></figure>'
}).join('\n')
const page=`<!doctype html>
<html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${name} · The Listening Array</title>
<style>
*{box-sizing:border-box}
body{margin:0;background:#101b1d;color:#faf0d6;font-family:"Segoe UI",Arial,sans-serif}
main{width:min(94vw,1660px,calc((100svh - 180px) * 1.77778));margin:0 auto;padding-top:clamp(12px,2.7vh,40px)}
header,nav,figcaption,footer{display:flex;align-items:center;gap:18px;justify-content:space-between}
header{margin-bottom:16px}
b,output,footer{font:600 clamp(11px,1.15vw,15px) Consolas,monospace;letter-spacing:.11em;text-transform:uppercase}
b{color:#ffc47c} b:before{content:"";display:inline-block;background:repeating-linear-gradient(90deg,#f37849 0 6px,transparent 6px 9px);transform:skew(-22deg);width:25px;height:1em;vertical-align:-.12em;margin-right:14px}
nav{gap:8px}output{font-variant-numeric:tabular-nums;margin-right:8px}
button{font-size:20px;color:inherit;border:1px solid #67736d;background:none;min-width:42px;height:36px;cursor:pointer}
button:hover,button:focus-visible{background:#ffc47c;color:#101b1d}
figure{margin:0}img{width:100%;aspect-ratio:16/9;display:block;object-fit:contain;background:#0a1416}
figcaption{padding:12px 0;justify-content:flex-start;align-items:baseline}
h1,p{margin:0}h1{font-size:clamp(22px,2.1vw,35px);font-weight:600;letter-spacing:-.03em}
p{color:#c9d4cb;font-size:clamp(14px,1.12vw,18px)}
footer{border-top:1px solid #435455;padding:10px 0;color:#90aca2;font-size:11px}
a{color:#ffc47c;text-decoration:none}a:hover{text-decoration:underline}
@media(max-width:900px),(max-height:520px){main{width:94vw}figcaption{display:block}p{margin-top:6px}b{letter-spacing:.04em}nav{gap:4px}header{gap:6px}}
</style>
<main>
<header><b>Star Cats &ensp; / &ensp; The Listening Array</b><nav aria-label="Photo controls">
<output aria-live="polite">01 / ${views.length}</output><button aria-label="Previous view">←</button><button aria-label="Next view">→</button></nav></header>
${photos}
<footer><span>In-game views &nbsp; / &nbsp; ${name}</span><a href="Star%20Cats%20-%20The%20Listening%20Array.html">Play &nbsp; ↗</a></footer>
</main>
<script>
const frames=[...document.querySelectorAll('figure')],counter=document.querySelector('output')
let i=0
function show(j){
 frames[i].hidden=true
 i=(j+frames.length)%frames.length
 frames[i].hidden=false
 counter.textContent=String(i+1).padStart(2,'0')+' / '+frames.length
 history.replaceState(null,'','#'+(i+1))
}
const [prev,next]=document.querySelectorAll('button')
prev.onclick=()=>show(i-1)
next.onclick=()=>show(i+1)
document.addEventListener('keydown',e=>{
 if(e.key==='ArrowLeft')prev.click()
 if(e.key==='ArrowRight')next.click()
 if(e.key==='Home')show(0)
 if(e.key==='End')show(frames.length-1)
})
const start=Number(location.hash.slice(1))-1
if(Number.isInteger(start)&&start>=0&&start<frames.length)show(start)
</script></html>`
fs.writeFileSync(path.join(dir,name+' - In Game Gallery.html'),page)
}
gallery(tour,'Tide Lens')
gallery(coast,'West Cut')
const island=[
 ["Bluff Path","Bluff Path","Below Cableway Court, take the stairs on the right and turn right again at the foot of the steps. The flagstones lead away from Rain Gate."],
 ["Cableway Court - Cliff","The cliff stair","The rock meets the back of the buildings at the head of the stair. A narrow shelf below leads to the meadow."],
 ["Cableway Court - Turn","At the bend","Look for the vent beneath the trailing ivy. The stairs here lead down to Bluff Path."],
 ["Lantern Court - Piers","Beneath Lantern Court","Deep ribs follow the rake of the Water Gate supports. Open channels run beneath the quay."],
 ["Rain Gate - From the Bluff","Through the falls","Look between the two curtains of water to see the vines along the rim of Lantern Court."],
 ["Bluff Path - Relay","The signal post","One small receiver stands between the pines. The silhouette behind it belongs to the island’s much larger dish."],
 ["Bluff Path - Intake","High above the path","The plant rooms look down through the gap in the bluff. Two copper pipes run up the dark stair tower."],
 ["Cracked Cove","Cracked Cove","The trail slips beneath the inland shoulder of the arch. Follow the shoreline through the spray and back up to the meadow."],
 ["Cracked Cove - Arch","Under the arch","The old pump station sits in a recess where the trail meets the beach."],
 ["Cracked Cove - Far Shore","Across the channel","The Flooded Archive stands above broken shelves of limestone on the opposite shore."],
 ["Cracked Cove - Pump Shed","The pump station","Pass through the gap beside the damaged shutter to explore the two unlit pump bays."],
 ["Cracked Cove - Waterline","In the shallows","Step off the paving to wade through the breakers. The sand continues under the water."],
 ["Bluff Path - Meadow","The far bluff","The long climb swings out toward the channel, past the red maples and through a meadow of sea oats."],
 ["Bluff Path - Knolls","Among the sea oats","On the uphill side of the bend, the meadow slopes gently up from the flagstones. Ferns grow against the rock."],
 ["Solar Kitchen","Solar Kitchen","The roof has fallen away, leaving just the front lintel and broken beams. Turn left at the steps to face the island."],
 ["Solar Kitchen - Cooker","A temporary camp","A bedroll and a folding cooker sit behind the broken windows. The door beyond them leads out over the water."],
 ["Solar Kitchen - Balcony","The seaward door","Step through the cracked back wall to reach a small balcony above the inlet."],
 ["Solar Kitchen - Garden Steps","The garden steps","Two short steps lead from the sea oats beside the pine to the kitchen balcony."],
 ["Bluff Path - Research Station","Research Island","A quarter turn left from the kitchen brings the whole crossing into view. The lab occupies the top floor below the dish."],
 ["Research Island - Viaduct","The lost viaduct","Four broken arches rise out of the channel. Only the crowns and a few sections of deck have survived."],
 ["Research Island - Parapet","A broken corner","The wall turns after the first opening. Two bent rods project from the broken lintel above the steps."],
 ["Research Island - First Flight","Down to the crossing","The old retaining walls follow the stairs down to the first stretch of deck."],
 ["Research Island - Shelves","Below the bluff","The grass grows right to the lip of the limestone shelves. You can land on them from the bridge."],
 ["Research Island - Crossing","Two ways across","Start on the lower slabs to the left for a sideways leap or take the higher slabs to the right for a shortcut. Both meet at the broad central pier."],
 ["Research Island - Piers","The sideways jump","On the lower route, turn right to jump across to the next arch. A missed jump returns Rose to the last safe landing."],
 ["Research Island - Arch Rib","On the arch","Rose can land on the exposed ribs. Follow this one uphill and boost back onto the high route."],
 ["Research Island - Return","Looking back","On the way back to the kitchen, aim for the broad slab across the gap. The long, narrow beam lies beyond it."],
 ["Research Island - Outlet","At the river mouth","Rock ledges flank the lip of the waterfall. Patches of moss and grass cling to their upper faces."],
 ["Research Island - Aerial","The research compound","The main walk runs from the broken bridge to the dome. Branches lead west to the lab, archive and Seed Bank, and east to the baths and spillway."],
 ["Research Island - Junction","The broken paving","Follow the gaps in the old red line. A pine has sprung up beside the crossing to the Spillway."],
 ["Research Island - Receiver","The receiver stair","Take the first turn left after the bridge. Two flights of stairs wrap around the tower and lead to the laboratory."],
 ["Research Island - Ladder","The short ladder","Press E at the end of the platform, then use W and S to climb. The walk passes around the receiver."],
 ["Research Island - Rear","Behind the tower","Ivy spills over the ventilation slots where the stairs turn behind the receiver."],
 ["Research Island - Soundings","The sounding table","The last depth readings hover above the console beneath the damaged reflector."],
 ["Research Island - Seed Bank","Seed Bank","The stair follows the curve of the outer wall to a gallery above the nursery."],
 ["Seed Bank - Nursery","The nursery","The seed cylinder stands upright beneath the skylight. The planters leave room to walk all the way around it."],
 ["Seed Bank - Ladder","The pepper beds","The folding ladder stands in the outer aisle, clear of the planted curve and the central drain."],
 ["Seed Bank - Maple","The courtyard maple","The maple stands to one side of the open passage at the far end of the greenhouse."],
 ["Research Island - Archive","The records entrance","Follow the paving west past the Seed Bank. The stairs lead up to the only dry floor in the archive."],
 ["Flooded Archive","Flooded Archive","The overhead carriage has stopped above a flooded aisle. The dry service deck runs the length of the hall."],
 ["Flooded Archive - Case","The last six plates","A metal transit case keeps the plates and their readers together on the dry side of the stairs."],
 ["Flooded Archive - Walkway","The service walk","Follow the lit railing to the breach. At the far end, take the steps down to the water."],
 ["Flooded Archive - Floor","Under the carriage","Wade back through the stacks. The second staircase leads up beside the transit case."],
 ["Flooded Archive - Breach","The breach","Step over the low centre of the broken wall to go outside. The tree has taken root among the fallen blocks."],
 ["Resonator Hall - Approach","Resonator Hall","From the main walk, look through the doorway under the dome for a glimpse of the tuning fork."],
 ["Resonator Hall","The instrument","Sunlight falls through the oculus onto a single tuning fork. The red line on the ramp leads up to the observation booth."],
 ["Resonator Hall - Helix","The broken ramp","Two jumps interrupt the climb. If Rose falls into the basin, the broad stair below the main entrance leads back up."],
 ["Resonator Hall - Break","Above the basin","The red inlay resumes on the other side. Aim the jump along the curve of the ramp."],
 ["Resonator Hall - Booth","The upper landing","The old booth looks out over the coast. Follow the windows around to the left for a view of the Seed Bank."],
 ["Resonator Hall - Windows","The side windows","From the operator’s side you can see the dish tower beyond the greenhouse roof."],
 ["Resonator Hall - Desk","The listening desk","The controls face the tuning fork. Loose cables hang under the cracked display."],
 ["Thermal Baths","Thermal Baths","Two rain chains flank the entrance. The outer pool lies under faded privacy screens."],
 ["Thermal Baths - Terrace","The terrace pool","A few puddles reflect the sky between the cracked tiles. Follow the blue drain back to the changing room."],
 ["Thermal Baths - Skylight","The inner pool","The skylight has lost several panes. Below, plants grow through broken joints around the drained pool."],
 ["Thermal Baths - Bench","The old seats","Beyond the edge of the inner pool sits a rusted row of seats. Weeds have taken root in the joints."],
 ["Thermal Baths - Lockers","The changing room","Sunlight comes through the broken roof. The lockers hold only scraps of fabric."],
 ["Research Island - River Valley","From mountain to sea","Follow the water from the twin cataracts past the old mill, beneath the red arch and over the cliff beside the viaduct."],
 ["Research Island - Sea Fall","The sea fall","The stream reaches the channel beside the broken viaduct. Look right as you land on Research Island."],
 ["Research Island - Crossings","Looking upstream","Follow the bank to the red arch. Across the bridge, turn right for the baths or head upriver to the mill."],
 ["Research Island - Lower Channel","Below the red arch","The river runs between two grassy banks to the waterfall beside the viaduct."],
 ["Research Island - West Track","Between the two trees","The old station paving runs out between the maple and pine. The dirt path leads to the dam stairs."],
 ["Research Island - East Track","The mill track","On the far bank, follow the worn track around the bend in the river."],
 ["Research Island - Limestone Ridge","The limestone ridge","A bank of wildflowers climbs into the limestone where the slope meets Resonator Hall."],
 ["Research Island - Mill Hub","The mill hub","The shaft broke just outside the bolted plate. Cross the ford downstream to reach the opposite bank."],
 ["Research Island - Gully","The limestone gully","Beyond the mill, a pair of pines grows in a fold of ground below the east lookout."],
 ["Spillway - River Walk","Along the west bank","The last paving stones give way to bare earth near the foot of the stairs."],
 ["Research Island - Spillway","The Spillway","The two mountain streams pass under the dam walk and fall again on either side of the pillbox."],
 ["Spillway - Lilies","At the waterline","Pink lilies float in the shallows. Walk down the grassy bank to wade among them."],
 ["Spillway - Lower Pool","The lower pool","The two falls meet below the dam. Little clusters of mossy rock break the surface."],
 ["Spillway - Pillbox","Between the falls","A broad hipped roof protects the observation slit. The entrance is up on the dam."],
 ["Spillway - Jump","The broken rail","Jump the missing section of the walk. If you fall into the pool, wade back to the base of the stairs."],
 ["Spillway - Breach","Through the wall","Take the opening on the left beyond the broken walk. Turn right at the landing to find the stairs."],
 ["Spillway - Inner Stair","Up to daylight","The stair runs inside the retaining wall and emerges beside the old turbine room."],
 ["Dam - Intakes","Above the Spillway","Three concrete dividers project over each fall. A stairwell descends between the two channels."],
 ["Dam - Headwaters","The headwaters","Water spills from two clefts at different heights in the back wall of the gorge."],
 ["Dam - Crest","Across the crest","Looking west toward the turbine room, you can see where the water passes under the walkway."],
 ["Dam - Turbine","The turbine room","A section of the rotor has lost its blades. Walk around the housing to see the shaft and pipework."],
 ["Dam - Stairwell","The return stair","Walk down toward the droplet on the far wall. Turn back at the landing to reach the room below the dam."],
 ["Spillway - Passage","Under the dam","Two banks of instruments flank a wide aisle leading out to the pillbox."],
 ["Spillway - Chart","The last reading","A surge runs across the paper chart. Behind the recorder, loose cables hang from an open section of the switchboard."],
 ["Spillway - Gauges","Inside the gauging room","The dials and paired pipes in the old control station once tracked the two channels overhead."],
 ["Spillway - View","The pillbox view","Look back along the valley toward the receiver on the other side of the island."],
 ["Dam - Observatory","The east lookout","A ribbed walkway reaches across the cliff to the wind station. The mountain trail starts behind you."],
 ["Dam - Instruments","Behind the glass","Walk past the suspended instrument to the telescope at the corner window."],
 ["Dam - Sea Window","The sea window","Walk to the east window to look along the coast beyond Fern Trail."],
 ["Fern Trail","Fern Trail","The worn slabs of the dam road give way to stone steps just beyond the lookout."],
 ["Fern Trail - Grove","The pine grove","The ground rises in short flights of steps between the pines. Keep the rock face on your left."],
 ["Fern Trail - Arch","The natural arch","Walk beneath the hanging vines as the trail rounds the mountain."],
 ["Fern Trail - Boulder Climb","The boulder climb","Follow the ledges along the cliff to the high balcony. If you miss a jump, follow the lower shelf back to the first rock."],
 ["Mountain Grotto - Balcony","The high balcony","The far end of the climb opens onto a wide shelf overlooking the sea."],
 ["Mountain Grotto","The grotto","Walk across the open balcony. The arms of the grotto frame the fig and the spring."],
 ["Mountain Grotto - Spring","The spring","A fig grows in the shelter of the cliff. Wade around its roots in the shallow pool."],
 ["Mountain Grotto - Skylight","The skylight","Sunlight falls on the fig through an opening high above the spring."],
 ["Mountain Grotto - Outlook","Facing the sea","Look between the balcony trees toward the sea."],
 ["Weather Room - Station","From the Weather Room","Back on Rain Gate, the same missing reflector panels are visible against the evening sky."]
]
gallery(island,'Research Island')
// One short tour follows the bridge, turns back to the shop, then
// descends from the Cloudbank rail to the sea below the span.
const view=file=>[...island,...coast].find(row=>row[0]===file)
const stairShelter=["Cableway Court - Patched Canvas","Patched canvas","Two faded olive sheets form a patched shelter under the stairs."]
gallery([
 ...['Kitchen','Berth','Nursery','Radio Camp','Receiver'].map(stop=>view('Cableway Court - '+stop)),
 stairShelter
],'Cableway Court')

gallery([
 view('Research Island - Parapet'),
 ['Research Island - Footing','On the grass shelf','Rose landed on this patch of grass below the broken rail. She can walk along the sloping rock toward the next shelf.'],
 view('Research Island - Arch Rib'),view('Research Island - Outlet'),
 view('Bluff Path - Intake'),view('Rain Gate - Cell Swap'),view('Rain Gate - Maple Walk'),
 view('Cloudbank - Sea Cut'),view('Cloudbank - Bank'),
 ['Cloudbank - Waterline','Looking out to sea','From the foot of the cliff, the water runs past the pump house piers and out beneath the lower crossing.']
],'Coastal Changes')

gallery([
 ["Rolling Plains - The Pass","The wind pass","Choose Rolling Plains, or turn right at the top of the Tide Lens stairs and follow the trail through the poppies."],
 ["Rolling Plains - From the East","Between the pines","From the opposite slope, look between the pine above the stair rail and the smaller pine at the foot of the cliff."],
 ["Rolling Plains - Stairhead","Back toward the Array","The slope beside the stairs now meets the surrounding meadow. The old paved route still leads downhill to the entrance."],
 ["Rolling Plains - Grassland","Beyond the cliffs","The grass gives way to a worn track. It bends right around the hollow toward a red maple."],
 ["Rolling Plains - The Wind Station","The first wind station","Two red streamers fly from a brass ring. The concrete casing carries the same red band as the stair wall."],
 ["Rolling Plains - The Way Home","Looking back","From the next rise, the first station lines up with the cut in the rock."],
 ["Rolling Plains - Open Country","Open country","The track crosses a series of low ridges. Cut across the grass for a quicker route to the far hills."],
 ["Rolling Plains - South Ridge","The southern ridge","The second instrument stands just inside the limestone ridge. The trail winds between the pines."],
 ["Rolling Plains - The Lens","Across the strait","From the ridge above the second flag, look back toward the bridge to Tide Lens."],
 ["Rolling Plains - Long Shadows","The last dial","As Rose rounds the bend, the light warms. The third station stands on the last long climb."],
 ["Rolling Plains - Afterglow","The outer track","Beyond the last wind station, lower hills give way to the level fields of Long Common."],
 ["Rolling Plains - The Sound","Past the settlement","Low shelves of limestone follow the fields out past Long Common."]
],'Rolling Plains')

gallery([
 ["Headland - Turn","The long turn","From the hill between the first two wind stations, the trail turns left to follow the stadium across the water."],
 ["Headland - Hilltop","Between the flags","The second station is on the crest ahead. Keep the stadium on your left to reach Long Common."],
 ["Headland - Channel","The grandstand","A channel separates the grandstand from the long gray cliffs on the outer shore."],
 ["Headland - Promenade","From the promenade","Gray limestone curves around the bay from Whispering Hall to the grassy ridge of the plains."],
 ["Headland - Abutments","Lantern Court","The quay rests on the same sloping concrete ribs as Water Gate. There are open channels between the piers."],
 ["Outer Fields - lived","Long Common","Choose Long Common to start on the lane between the last working market and a house with the lights on."],
 ["Outer Fields - Water Gate","Water Gate coast","The widened meadow runs between the wind stations and the low limestone ridge. Look back toward the pass from the saddle."],
 ["Outer Fields - pillar","Across the poppies","From the old cliff line, walk through the oats to the low passes between the limestone shelves."],
 ["Outer Fields - Stadium","Above the second flag","A row of grassy limestone hills screens the sea from the trail."],
 ["Outer Fields - Open Water","Around the bend","The exposed rock forms a scalloped wall below the grass. Small stone shelves catch the surf."],
 ["Outer Fields - Saddle","The last climb","The third wind station marks the end of the high ridges. Follow the trail here for Long Common."],
 ["Outer Fields - trail","Outer Fields","Start at Outer Fields to walk the gentler stretch. The trail threads through the poppies."],
 ["Outer Fields - sky","The outer plots","A long grass track links the rolling hills to the cottages and the market roof beyond."],
 ["Outer Fields - The Eastern Garden","Irrigation day","A raised channel feeds seven rows of vegetables. One of the pipes still runs through an almost empty bed."],
 ["Outer Fields - The Square","Market square","The old cart sits beside the wheel tracks. Shoots of grass are coming up at the edges of the lane."],
 ["Outer Fields - House","A light in the window","Six of the thirteen homes still have warm windows, rooftop gardens and canvas shades."],
 ["Outer Fields - Well","Water for the village","A brass tap feeds the open basin. The pump still runs beside the market steps."],
 ["Outer Fields - Market","Under the canopy","Take either flight of steps to walk among the produce stalls. Laundry hangs across the far end of the hall."],
 ["Long Common - Produce","Market day","Produce fills the slatted bins under the shades. One vendor weighs fruit on a salvaged dial scale."],
 ["Long Common - Shutter","The raised shutter","Walk between the two sets of shelves to reach the packing room. The loading steps lead out to the back lane."],
 ["Long Common - Packing","Packing room","Long counters face shelves of jars and empty crates. Filter drums line the far wall."],
 ["Long Common - Dew","Dew Court","Three stitched nets catch mist over the washhouse. Water collects in the pipes along the lower edge."],
 ["Long Common - Drop","One drop at a time","The left tap drips into a bottle beside two empty jugs. The open lane leads around to the filter room."],
 ["Long Common - Steps","The cistern stairs","Climb past the terraced beds to the inspection rail around the top of the tank."],
 ["Long Common - Clinic","Night Dispensary","Take the ramp under the porch. The waiting bench faces the gardens, with a glazed ward on the right."],
 ["Long Common - Ward","Inside the ward","Tall fins screen the treatment room from the late sun."],
 ["Long Common - Garden","The growing beds","A side door in the clinic leads into a greenhouse. Herbs grow in raised beds against the curved glass."],
 ["Long Common - Garage","Field Garage","Follow the track past the last houses to the open repair bay. Spare batteries are stacked under the awning."],
 ["Long Common - Hoist","Wheel change","The tractor stands on jacks under the gantry. Walk past the wheel to look behind the machine."],
 ["Long Common - Tarp","In the side bay","Find the bike beside the battery lockers. Press E to pull the canvas off, then E again to ride."],
 ["Outer Fields - atnight","Last house","Look back along the lane to see warm windows among the shuttered houses."],
 ["Outer Fields - Sunset","Beyond the fields","Follow the thinning track out past the last cottage at sunset."],
 ["Dry Season - Pasture","Far Pasture","Poppies line the track beyond Long Common. The last few stands of pine give way to bare branches."],
 ["Dry Season - Ochre","From grass to clay","Pale ledges rise among clumps of dry grass. Follow the sandy track between them into the wash."],
 ["Dry Season - Wash","The dry wash","Choose Badlands to start here. The light sand between the banks marks the route."],
 ["Dry Season - Basin","Across the basin","Pale bands of sandstone trace the curves of the mesas on either side of the wash."],
 ["Dry Season - Cape","From the far cape","Look back up the wash. Patches of flowering aloe grow among the stones on the lower banks."]
],'Outer Fields')

gallery([
 view('Research Island - Mill Hub'),
 ['Research Island - Mill Pipes','The mill pipes','Walk around the hub to the grassy side. Two teal pipes turn down into the concrete base, just past the orange collars.'],
 ['Research Island - Mill Returns','From the dam side','The shorter pipe drops close to the wall. Both pipes keep their eight flat sides all the way around the bends.'],
 ['Dam - Turret Roof','Between the falls','From the west side of the pool, follow the red ribs from the eaves to the cap of the pillbox.'],
 ['Dam - Turbine Aisle','The service aisle','Walk around the turbine to the cabinets along the back wall. The narrow shaft leaves room to pass underneath.'],
 ['Dam - Conduits','Above the stairs','Three pipes follow each wall high above the steps, then turn down into the brass fittings.'],
 ['Spillway - Turret Ceiling','Inside the pillbox','Beyond the two gauges, a low lintel frames the view of the receiver across the island.'],
 ['Dam - Landing','The return flight','The orange handrail follows the inside edge of the concrete stair all the way to the crest.'],
 ['Dam - Below the Lookout','The channel below','Look down between the east beam and the cliff for a clear view of the water.'],
 ['Fern Trail - Junction','The last slabs','The painted lines of the dam road fade across the worn paving. Fern Trail begins at the far end of the lookout.'],
 ['Mountain Grotto - Arrival','Onto the balcony','At the last jump, turn past the grey rock face for a direct walk to the spring.'],
 ['Fern Trail - Living Rock','The climbing ledges','Trailing ivy clings to the rock faces below the landing spots.'],
 ['Mountain Grotto - Roof','Light over the spring','From the balcony you can see the whole fig against the curve of the limestone.']
],'Dam and Mountain')

gallery([
 ['Rain Gate - Maple Roots','Roots in the road','By the pipe road, the roots of the maple have split the concrete. The stairs behind it lead to the battery shop.'],
 view('Rain Gate - Cell Swap'),
 ['Rain Gate - Winding Station','The charging bench','Most of the old packs have gone dark. The one between the gauges has four blue lights.'],
 ['Rain Gate - Charging Bench','A spare for Rose','Press E at the bench to fit a spare cell. It restores stamina once when the meter drops to 20% or less. Return for another after use.'],
 view('Patchwork Arcade'),
 ['Cableway Court - Lower Stairs','Under the stairs','Walk past the photo stall toward the steps. The open space below the return flight leads back to a makeshift shelter.'],
 ['Cableway Court - Shelter','One lamp left','Of the three sockets on the spliced wire, one is empty, one is dark and one still lights the patched tarp.'],
 ['Cloudbank - Worn Paving','From the bridge','Worn concrete slabs lead through the underpass. Grass and dirt encroach on the old joints.'],
 ['Clock Hall - Grass Verge','Along the bluff','The path follows the curve of the headland. Along its seaward edge, the paving meets the grass on a gentler slope.']
],'Shops and Paths')

gallery([
 ['Bluff Path - Stair Return','At the foot of the stairs','Look over the right rail on the way down from Cableway Court. A seam of limestone runs under the grass and meets the stair foundation.'],
 ['Weather Room - Bluff','From the Weather Room','Across the inlet, the path curves between the pines above a series of rocky ledges. Follow the stairs on the right back up to Cableway Court.'],
 ['Bluff Path - Sea Cliffs','The outer face','At the bend, tufts of grass and trailing ivy grow in pockets above the darker bands of wet rock.'],
 ['Cracked Cove - Through the Arch','Through the arch','The pine on the seaward side frames the descent. The right side opens onto a view of the far meadow.'],
 ['Cracked Cove - Meadow Bend','Looking back','Walk uphill from the red maple and turn toward the pump station. The meadow follows the path down toward the cove.'],
 ['Cracked Cove - Meadow Profile','Below the ridge','A view across the water shows the slope from the cliff to the path.'],
 ['Receiver - Landing','The receiver landing','At the top of the stairs, the bent handrail follows the corner back to the wall beside the lab door.'],
 ['Spillway - Pine Roots','Beside the falls','On the east bank of the lower pool, the pine takes root in a narrow seam of rock beside the retaining wall.']
],'Bluff and Falls')

gallery([
 ["Fern Trail - Above the Bay","Above the bay","On Fern Trail, a long root disappears into the downhill side of the bank. Look past the ferns for the receiver on Research Island."],
 ["Mountain Grotto - Rim","From the balcony","Daylight reaches the crown and falls across the spring. Ivy hangs from the high ledges on both sides."],
 ["Mountain Grotto - From Above","Over the grotto","Only the back half of the roof remains. It shades the trees at the far side of the pool."],
 stairShelter,
 ["Cableway Court - End Wall","Past the awning","The concrete wall runs all the way from the shelter to the shutter beside the boiler."],
 ["Cableway Court - Boiler","At the boiler","From the floor of Cableway Court, follow the red pipe down to the corner where the concrete meets the shutter."],
 ["Cableway Court - Bench","A place to rest","The pack and bedroll sit on a bench between two pillars near the bridge to Cloudbank."],
 ["Lantern Court - Stair Gallery","Under the stairs","Eight lanterns hang beneath the gallery. Wider gaps let you see the steps climbing behind them."],
 ["Lantern Court - Amber Screens","Evening at home","The warm light through the screens follows the same pattern on both sides. The blue curtain marks the way to the balcony."],
 ["Lantern Court - Upper Screens","One floor up","Across the water, the maple fills the doorway of the second apartment."],
 ["Rain Gate - Piers","Below the bridge","Look down from Rain Gate toward the maple stairs. Ivy spills from the concrete joints and turns the corners of the bridge piers."],
 ["Rain Gate - The Waterline","Marks of the tide","Above the dark edge of the water, vines grow in the seams of the retaining wall. The longest strands hang from the deck."],
 ["Mountain - Twilight","The mountain at dusk","From Rain Gate, the summit and its lower peaks step down toward the receiver."],
 ["Mountain - The Far Ridge","From the Weather Room","In the clearer air above the gate, the forested ledges and the saddle between the peaks come into view."],
 ["Mountain - Waterfalls","Daylight on the falls","From Research Island, look over the dome toward the two waterfalls and the broken ridge above them."]
],'Mountain and Courts')

gallery([
 ["Bluff Path - On the Limestone","The stair landing","Rose can walk straight from the broad limestone ledge onto the grass or turn toward the smaller outcrop by the stairs."],
 ["Bluff Path - Turn in the Grass","The grassy turn","From Cableway Court, cross the grass at the foot of the steps. The first flagstones lie beside the pine."],
 ["Bluff Path - Stair Shoulder","Looking out to sea","The two ledges meet just beyond the end of the handrail. Ivy trails down the sheltered side of the rock."],
 ["Bluff Path - Open View","The signal post","Look past the small dish toward Research Island. The larger receiver rises above the stone arch."],
 ["Cracked Cove - Sea Shelf","Above the breakers","The grey ledges slope toward the surf. Rose can follow the edge here and walk back onto the trail."],
 ["Cracked Cove - Inland Pine","Through the arch","Beyond the cove, look to the right of the winding path for the pine halfway up the meadow."],
 ["Cracked Cove - Meadow Pine","The meadow pine","The bent trunk leans into the slope among the ferns, well back from the path."],
 ["Flooded Archive - Across the Inlet","Across the inlet","From the shore, look between the limestone stacks for the red stripe on the Flooded Archive."],
 ["Flooded Archive - Eastern Corner","The eastern corner","The light concrete corner meets the dark band just below the roof."],
 ["Receiver - Stair Bench","A seat by the avenue","The bench sits in the grass where the path to the Seed Bank meets the avenue."],
 ["Receiver - Lawn","Beneath the receiver","Short grasses and poppies follow the line of supports under the stairs."],
 ["Rain Gate - Pump Riser","Rain Gate","The main pipe climbs over the passage and enters the pump station through a bolted collar."],
],'Bluff and Island')

gallery([
 ["Lantern Court - Balcony Solar","The apartments at sunset","Three rows of solar panels tilt out over the court. The lower row ends just before the stairs."],
 ["Lantern Court - Solar Racks","Along the concrete edge","Steel brackets hold the panels beyond the railing. Vines trail through the gaps between them."],
 ["Lantern Court - Along the Balcony","From the walkway","Look toward the sunset from the middle floor. The lanterns hang from the ceiling above the walk."],
 ["Cableway Court - High Guard","Blade up","Press 1 to draw the sword and click the middle mouse button to block. Click again to lower the blade."],
 ["Cableway Court - Guard Stance","Feet planted","Rose keeps both boots planted and holds her usual forward tilt as she brings the blade across her chest."],
 ["Cableway Court - Moving Guard","On the move","Walk or sidestep with the blade raised. Press C to crouch."]
],'Solar and Guard')

gallery([
 ["Rain Gate - Twin Falls","From the Weather Room","Look down the length of Rain Gate. The two streams emerge beneath the gates on either side of the maintenance walk."],
 ["Rain Gate - At the Lip","At the lip","Ripples break into foam just as the current rolls over the sill."],
 ["Rain Gate - Near Return","The lower balcony","Below the suspended crossing, the return pipe bends back into the concrete pier."],
 ["Rain Gate - Pipe Walk","A running start","Follow the crown of the pipe. Jump from the straight section to reach the balcony beside the falls."],
 ["Rain Gate - Weather Return","The far pier","Below the Weather Room, the other pipe runs toward the ladder landing. Aim for the gap in the rail."],
 ["Receiver - Stair Bench","The Seed Bank turn","Look for the bench at the corner of the lawn, beneath the receiver stairs."],
 ["Research Island - Lower Channel","The open channel","From the red bridge, look downriver between the maples to the broken viaduct."],
 ["Thermal Baths - Approach","A turn for the baths","Cross the red bridge and turn right. A short stretch of worn paving joins the walk to the terrace."],
 ["Fern Trail - Beneath the Arch","Beneath the limestone","On the climb to the mountain, pass under the broad central slab and its hanging vines."],
 ["Fern Trail - Under the Span","Looking back","Turn around on the far side to see how the smaller ledges fit under the span."]
],'Rain Gate and Island')

gallery([
 ["Fern Trail - Sunrise Three","Sunrise Three","About 95 metres past the arch on Fern Trail, take the right fork through the ferns. Cinna’s cabin sits on the headland."],
 ["Ridge Cabin - Fork","The fork","The side path ends at the kitchen garden. The flagstones on the left continue up the mountain toward the boulder climb."],
 ["Ridge Cabin - Roof","The solar roof","Three banks of solar cells sit between the seams of the green roof. Two strips of old flight suit fly from the aerial."],
 ["Ridge Cabin - Porch","Under the eaves","The sunburst borrows its shape from the round gates on Research Island. The amber screens are the kind found in Lantern Court."],
 ["Ridge Cabin - Arrival","Inside the cabin","Climb the porch steps and walk in. Cinna hangs herbs to dry above the window, just out of reach of the stove."],
 ["Ridge Cabin - Gable","The sleeping alcove","Books and a reading lamp fit under the low side of the roof. The high side leaves room for the radio bench."],
 ["Ridge Cabin - Radio","The dawn broadcast","Watch the green trace on the scope. Cinna opens each broadcast with the cloud height and takes orders for lettuce."],
 ["Ridge Cabin - Hearth","By the stove","The enamel range keeps the kettle warm. The flue goes straight up through the metal roof."],
 ["Fern Trail - Weathered Chalk","Back on Fern Trail","Past the cabin, the path bends inland. The weathered grain of the balcony cliff appears again on the rocks on both sides."],
 ["Boulder Climb - Ledges","The climb","Look for the sloping beds of limestone under the moss. Six jumps take you from the trail to the balcony."],
 ["Cableway Court - Ready Blade","At rest","Draw the katana with 1 and stand still. Notice the height of Rose’s ears against the pipe behind her."],
 ["Cableway Court - Still Guard","Standing guard","Click the middle mouse button. Rose raises the blade while keeping the same head angle and stance. Click again to lower it."]
],'Ridge Cabin')

gallery([
 ["Open Grotto - The Fig","The mountain fig","Choose Mountain grotto. Walk between the flowers on the balcony to reach the spring."],
 ["Open Grotto - Crescent","The open roof","The stone curves around the far bank. The opening above the tree runs all the way to the sea side."],
 ["Open Grotto - Grove","The grove","Follow the right wall from the last jump. A pair of younger trees marks the near bank."],
 ["Open Grotto - Ledges","Hanging gardens","Ferns grow on ledges where the limestone has split. Thin green trails follow the water down the stone."],
 ["Open Grotto - Waterline","Into the spring","The water is shallow enough to wade in. Look for the pair of flat stones just in front of the fig."],
 ["Open Grotto - Buttress Roots","At water level","The roots divide at the waterline. Tiny ferns grow in the forks just above the ripples."],
 ["Mountain Grotto - Skylight","Under the crown","Look up between the aerial roots. Clusters of ripe figs grow directly from the branches."],
 ["Open Grotto - Seaward","Facing the balcony","Turn back toward the sea. The sun is visible between the trees on the outer rim."],
 ["Ridge Cabin - Poppy Bank","The poppy bank","On Fern Trail, take the fork to Sunrise Three. Rose can cross the grass from the trail to the far side of the porch."],
 ["Ridge Cabin - Open Windows","Cross breeze","Beyond the stove and the bunk, two raised windows let the air move across Cinna’s workbench."],
 ["Ridge Cabin - Through the Gable","The rear window","Step up to the radio and look past the keyboard toward the ridge."],
 ["Ridge Cabin - East Window","The east window","From the other window you can see the sea between the poppies."],
 ["Research Island - Mill Pipes","The mill hub","Down on Research Island, the pair of green return pipes turns into the concrete beside the mill."],
 ["Research Island - Mill Returns","Looking back at the mill","Walk around the plinth to see how the short run fits between the wall and the base."]
],'Open Grotto')
