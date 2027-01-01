# Star Cats · The Listening Array

**[Download the playable game (ZIP)](https://raw.githubusercontent.com/scampbe3/star_cats_ground_game/main/outputs/Listening%20Array%20-%20Play.zip)** · [Build from source](#source-build)

Extract the ZIP before opening the game. The image galleries described below can be generated from source with `node array/shots.cjs` and `node array/gallery.cjs` after building.

Open **Star Cats - The Listening Array.html** in Chrome or Edge with WebGL 2 enabled. The 46 Explore starts lead into one continuous offline level. The Dry Dock, Launch Vault, War Table, Officers’ Keep and Lower Collar are separate Crosscut test rooms.

## Harbor interiors

These three Explore shortcuts open in the same coastal level. The rooms are unoccupied and their props are scenery.

- **Ticket Booth** starts on the west promenade, facing the service window set into the cliff just left of the striped West Cut gate.
- **Seaside Workshop** starts in the middle apartment at Lantern Court. Walk through the red curtains to reach the solar balcony and stairs.
- **Dockside Bunker** starts on the Lantern Docks apron. Walk through the open folding door beside the repair bench to reach the bunks and kitchenette.

After a test build, run `node array/harbor-test.cjs` from the work directory to check all three approaches at 30, 60 and 120 Hz.

## Six places to visit

These are part of the continuous world. Use the named Explore starts to find them. The equipment is scenery.

* **Lantern Court** — Cross from the red maple to the lamps beneath the apartment stairs. Follow the gold thread from the spool to the half-mended net.
* **Drowned Exchange** — Walk a few steps toward the water and look left for the parts case and logbook. The only blue picture on the broken monitor bank shows a stairwell.
* **Research Island** — Take the first left and climb the switchback stairs to the receiver lab. Look beside the hologram for the drafting desk. Sheets hang around the cot under the clock on the far wall.
* **Bluff Path** — Descend the stairs and follow the flagstones to the pine beside the small signal dish. The ochre canopy shelters a bedroll, a raincoat and a coil of rope.
* **Rolling Plains** — Go past the second wind vane. Take the narrow right fork lined with poppies and follow it through the hills to the stone steps beside the terraced garden.
* **Split Wash · Bike** — Take the right fork past the toll booth and follow the high road toward the suspension bridge. Before the first cables, turn right and climb the sloping rock shelf to Volt’s cave on foot. The radio bench overlooks the crossing.

After a test build, run `node array/places-test.cjs` from the work directory to check walking routes, shot collision and camera clearance in all six locations.

## Crosscut Launch Vault

Choose **Crosscut · Launch Vault** from the main menu. Rose starts on the overlook facing the launch gate. Walk left or right for the stairs down to the hangar deck. Stay close to the wall with the circular door to reach the upper galleries.

The vault starts with 57 ships in storage and one on the second carrier from the left. Watch it settle into a top berth and the platform close above it. The four carriers then collect 38 more ships from their own lift shafts, adding one ship roughly every 56 seconds. All racks fill from the bottom up. The last delivery normally lands at 35 minutes 54 seconds. The cranes park and the racks stay full until a restart or a new visit.

Rose can cross between the shafts and the first racks. A fall returns her to the overlook. A carrier waits if she is on its empty platform. Look for the spare engine and wing plates along the left wall, coolant and cable on the right, and service equipment beside the outer racks. The gates stay sealed. Press **P** or **Esc** and choose **Main menu** to leave.

After a test build, run `node array/launch-vault-test.cjs` from the work directory to check the racks, carrier, walkways, recovery and scene isolation.

## Crosscut Lower Collar

Choose **Lower Collar · Rim** to start above the shaft or **Lower Collar · Ring** to start on the walkway 11.2 metres below. Turn around at the rim start to see the entrance behind Rose. Follow the rim to the upper door on the right. It opens as you approach. Turn left outside and follow the ledge around the chasm to the control booth. Both doors open from either side. Watch the drill through the glass and compare its movement with the chart recorder and the four gauges on the back wall. The lever is decorative.

To reach the lower ring, step off directly below the observation window onto the broad landing by the lower door. Cross the bridge on the southeast face of the ring. Follow the hall to its left turn, then climb the long ramp. The door at the top opens onto the far side of the same chasm. Follow the copper edge behind the pipe columns to the pressure regulator. Return through the same sliding door. The door below the observation window and the rim entrance stay sealed.

If you miss a landing, Rose returns to the level she last stood on. Press **P** or **Esc** and choose **Restart** to return to your original start, or **Main menu** to leave.

## Crosscut Officers’ Keep

Choose **Crosscut · Officers’ Keep** from the main menu. Walk to either end of the entrance balcony and descend to the quarters. Each side has twelve cabins. Facing the captain’s door, cabins **01** and **08** on the left and **15** and **23** on the right stand open. The other twenty cabins stay shut.

Both lower walkways run the full length of the shaft. Take either staircase down, cross the bridge halfway along if you want to switch sides, then climb the stairs at the far end to the captain’s walk.

The hatches at the two ends of the lower bridge open automatically. Each leads under the cabins to a different part of the Keep, with a return passage to the captain’s walk.

- On the left, follow the tray symbol to the ration counter. Climb the broad steps opposite it and pass through the duty office.
- On the right, follow the two arrows to the mess and lift well. Stand on the platform and press **E** to ride. If the lift is at the other landing, press **E** beside the call post. The stairs along the inside wall connect the same decks.

Press **E** near the captain’s door to open or close it from either side. Inside, take the stairs on the left past the chart room to the captain’s private quarters and observation window. The high watchtowers, enclosed skybridge and circular entrance remain inaccessible.

A fall into the shaft returns Rose to the balcony. Press **P** or **Esc** and choose **Restart** to reset the captain’s door or **Main menu** to leave.

## Crosscut war table

Choose **Crosscut · War Table (test)** to start on the upper steps overlooking the hologram. Descend to the table or take the stairs on either side to the console galleries. Rose can climb onto the plinth with **E**. The projected landscape lets her and her shots pass through. The far door stays sealed. Press **P** or **Esc** and choose **Restart** to return to the steps or **Main menu** to leave.

## Crosscut dry dock

Choose **Crosscut · Dry Dock (test)** from the main menu. Turn around to see the large bay door behind Rose. The line cycles every 52 seconds. Watch the far left ship climb into the ceiling, then follow the other ships around the room as each advances one berth. The near right supports turn their ship through 180° so the right piston can fit the first engine. The left piston handles the two cross-room transfers in sequence and locks in the second engine.

To cross a front pit, wait for a low hull. Sprint toward the middle of the ship, jump at the rim, then tap **Space** again near the top of your jump. Repeat from the opposite edge of the hull. Rose can ride the transfers. If she stays aboard during launch, she returns to the last safe deck position before the ship enters the ceiling.

Falling into any pit returns Rose to her last safe position on the deck. Press **P** or **Esc** and choose **Restart** to reset the room or **Main menu** to leave. The mountain grotto gate stays sealed.

## Time of day

Each outing starts at **15:00**. One minute passes in the world for every second of play, so a full day takes 24 minutes. The sun sets at **18:00** and rises at **06:00**. Walking, climbing, riding the bike and piloting Kestrel all use the same clock.

Press **P** or **Esc** to pause. Drag **Time of day** to preview the light. Check **Hold time** to keep that light as you explore. Uncheck it to let time advance from there. Adjusting the sky leaves weapon timers, lifts, water and other animations on their own schedules. Restarting or choosing another start resets the clock.

At dusk, working streetlights and building lights fade on. At dawn they fade out. Look for warm windows in occupied homes and pools of lamplight along the main road in **Long Common**. Broken fixtures stay dark.

The **hoverbike headlight** comes on automatically when you ride after dusk. Its beam follows the front of the bike as you steer and ride over slopes. You can look around without moving the beam. Parking switches it off.

For a view of sunset, look west across the water at Lantern Docks around **17:40**. Try **00:00** in Long Common to see the lamps and windows under the stars.

## Crosscut Summit

Choose **Mountain grotto** and walk across the dry basin to the amber seam. Press **E** on the apron to start the scan. The locks release and the pressure doors slide apart. Rose steps inside automatically. The screen briefly fades to black as the temple loads.

Inside Crosscut, three open chasms surround the white tree. From the center dais, follow the left ledge to the ivy-covered doorway, follow the curved gold edge on the right to the switchback above the pit, or turn back toward the entry balcony and follow the descending ramp to the lower door. All three passages end at closed gates for now. A fall returns Rose to the entry balcony.

To return to the summit, face the lip of the entry balcony and press **E** to climb up. Walk to the amber seam in the center of the back wall and press **E**. Your gear and time of day carry across, and parked vehicles stay outside.

A low limestone rim marks the exposed side of Fern Trail, including the lawn at Sunrise Three. It catches a walking step and can be jumped. The broken grey rock faces below the rim share the cliff profiles of the plains and follow the exposed shore down to the tide line. On the climb from Sunrise Three, look for the changes along the trail. Ferns persist in a sheltered bend as the exposed bank turns gold. The grass thins and the pines lose their needles before the six jumps.

## West docks

Choose **Boat Lift** to start beside the sea steps at the damaged receiving bed. The long stair along the wall leads up to Ruined Quay. You can wade between the rusted cradle arms and climb the short steps at the inland end. The fenced transformers and the broken cradle are scenery.

**Lantern Docks** starts on the middle pier facing the sea steps. All three piers meet at the foot of the wall. Follow the switchback stairs up to Lantern Court, or press **E** beside the piston lift to call it. Step onto the grating and press **E** to ride. The lift stops if you walk underneath it. Step clear to let it finish descending.

**Kestrel** floats across the foot of the middle sea steps, bow to your right. Walk down the steps and press **E** beside the saddle to board. Use **W / S** for throttle and reverse, **A / D** to steer while moving, **Space** to brake and **Shift** for a burst. Left-click or press **X** to draw the katana. The next two left clicks cut forward on the right and then the left. Press **X** to sheathe it. Pull alongside an open dock edge and press **E** to step ashore. Restart from the pause menu to return the skimmer to the middle steps.

The water between the docks is open. Use the Rain Gate passage above to cross between the courts. If you fall into deep water beside a pier, Rose returns to that side's dock.

## Ruined Quay

Select **Ruined Quay** beside **Lantern Court** to start on the opposite bank of Rain Gate. Walk right along the outside of the flooded pit. The fallen slabs at the near corner lead down into shallow water. Wade beneath the high end of the ramp or around its foot. Cross the flooded threshold and take the stairs on the left to the raised walkway. A second flight leads back into the water. The grate at the far end is closed.

The switchback beside the empty building leads to its lower gallery. The next flight has collapsed. Take the separate stair on the east side and walk through the raised shutter. Follow the damaged passage around the two corners inside the pier to reach the lower Rain Gate platform. Its ladder leads up to the next landing. You can take the same path back to the quay. Choose **Restart** from the pause menu to return to the quay spawn.

## Long Common and the Outer Fields

Long Common sits in the middle of the wide plain that curves around the arena. Choose **Long Common** to start beside the cart at the village square. Six of the thirteen houses have lit windows, laundry and planted roofs. Two stand empty and five are ruins. Occupancy is visible through the buildings and their contents. The exploration build has no resident characters or trading.

* Walk past the market stalls and through the raised shutter. The packing room opens onto the lane behind the market.
* Look for the three high nets at **Dew Court**. A leaky tap fills a bottle beside the open filter room. The garden stairs lead up to the cistern.
* Take the ramp into the **Night Dispensary**. The greenhouse and the ward open off the same corridor.
* At the **Field Garage**, look beside the battery lockers in the open side bay. Press **E** once to uncover the bike and again to ride. On the first ride it lifts off the red stand. Turn left as you leave the garage to head for the pasture.
* Hold **W** to accelerate. **A** and **D** steer, **S** brakes and reverses, and **Space** brakes to a stop. Use the mouse to look around. The camera follows the turn when you ride on. Tap **Shift** for two short bursts of power. Give the motor 12 seconds to recover.
* On foot, press **1** to switch between shotgun and katana. Press **3** to draw the pistol and **3** again to return to your previous weapon. Scroll down to cycle through all three primaries. Press **2** or scroll up to change secondary equipment.
* You can switch to a gun during the last 75 milliseconds of an on-foot katana swing. Switching cancels any queued follow-up cuts.
* **Left-click** once per pistol shot. The pistol fires on press, carries 12 rounds and reaches 75 metres. **Middle-click** toggles aim. Press **R** to reload early or let Rose reload automatically when the magazine empties. A reload takes one second. Each gun keeps its own ammo count.
* On foot, **left-click** with empty hands to draw the selected primary. Click again to shoot or strike. **X** still stows or draws the weapon, and selecting a weapon draws it.
* On the bike or Kestrel, **left-click** or press **X** to draw the katana. Press **X** to sheathe it. Rose keeps her left hand on the bars. **Left-click** to cut forward on her right and finish with the blade pointing back on her left. **Left-click again** to cut forward on her left and return to her right guard. You can queue both clicks during the draw. Stepping off restores her previous weapon on foot.
* The bike can climb slightly steeper banks than Rose can walk up. It slows under load and eases back when the climb is too steep. Steer across the bank or reverse to take a different line.
* Ride off a ledge to carry your momentum onto lower ground. If you hit deep water, Rose and the bike return to the last safe stretch of the approach. Release the throttle before setting off again.
* Press **E** to brake, lower the three landing legs and step off. Find gentler ground if the feet or Rose need more room. The bike stays where you park it until a restart or a new outing. Press **E** nearby to climb back on.

Choose **Outer Fields** to approach on foot. Beyond the third wind station the hills taper into a broad shelf of grass. Follow the poppies and the round lights to the square. Look for the irrigation channel and vegetable rows near the first cottages.

Beyond the village, the trail curves east to **Far Pasture**. At the junction, turn north to cross the water to the stadium’s south stairs. You can walk through the stadium to Tide Lens and follow the Rolling Plains trail back to Long Common.

The **Far Pasture** start faces the first of four old wind stations beyond the village. Follow the trail east and watch for the other three on the approach to the Badlands, in the canyon country and across the drawbridge on the dusty plain. The last is little more than a stump. Pale ledges emerge as the grass thins and the trail becomes a dry wash. Choose **Badlands** to start between the first sandstone mesas. Follow the pale sand past low boulders to a fork in the wash.

## Through the Badlands

**Split Wash · Bike** starts beside the hoverbike at the fork. The gullies stretch for 780 metres. The right fork passes the wrecked toll booth under the stone arch. Four of the eleven red-banded markers still glow. The rock wall on the left funnels the trail under the arch. Continue on the high road to the suspension bridge. The deck and the gate at the cable house both have 8.1 metres of clear width. Its rear stairs lead up to the watch room overlooking the bridge.

The left fork passes a dead tree and the rubble of an old toll station. Beyond the channel under the suspension bridge, the walls of the Ore Works checkpoint climb both sides of the wash. Ride through the centre. Climb the rear stairs to reach its watch room, or continue through the canyon to the last gate before the drawbridge. The walls meet the rock on both sides. The lane stays open under the portcullis. On the bridge side, two flights of stairs lead to the high watch room.

**Ore Works** starts at the yard. The loading claw still moves over the sorter. Follow the striped conveyor out of the mine to the rollers where it bends into the separator wall. Follow the tyre tracks under the cyan lamps to reach the cutter. Loose ore has collected along the edges of the conveyor. The angled teal box marks the abandoned entrance. A crosscut leads to the abandoned workings. Stairs at both ends of the separator walkway lead to the yard. The two lit cabinets sit below the walkway. You can walk under the yellow pipes outside the fort wall. The shutoff wheels are just inside it. The switchbacks lead to the fort’s lower gate. One light survives on the outside of the tight bend.

From the mine, follow the broken railing to the lower gate. Just inside on the right, step around the slanted barrier into the guard cave. The radio desk looks out through the gate. A striped awning marks the kitchen a few steps farther on. The sleeping quarters are just past it, set against the cliff. The terrace extends seven metres farther out over the canyon. To visit the lookout on your left, walk around to its far side and press **E** at the yellow ladder. About 65 metres inside the gate, look left for the remains of the winch shed. Across from the shed, the striped lamp post sits in the rock beside the return stair. Past the sleeping bags and the cold cookfire, a broken pipe runs along the cliff to the torn teal tank. A cable reel sits at the near end of the shed. Look for the spare tires and bundled pipes just beyond it. Follow the low wall past the break to find a field pack, a tool tray and a red valve beside the collapsed orange tank. Its lid rests on the sand next to the broken platform. A break in the low wall above the road gives you a one-way drop.

For the main gate, make a tight right turn opposite the ruined shed. Double back up the two flights behind the sleeping quarters. At the turn, walk straight out to the ruined lookout or turn left onto the last flight. Turn left again for the fort. The flattened railing opposite the stair leads out onto the rock above the mine. The climb gains 18 metres. Take the turns slowly on the bike.

**Bandit Fort · Bike** starts beside the hoverbike on the upper landing, facing the main gate. Press **E** to mount and ride straight into the courtyard. Follow the cat emblems from the gate to the captain’s tower. Under the striped awning, the bandits have a Tarn S7 on the lift. One of its impellers is on the tool cart. Pass behind it to see the workbench under the catwalk, or ride around the left of the awning to reach the broken bungalow against the wall. The stairs on the left have collapsed all the way to the ground. Walk between the two piles of broken concrete or ride over the flattened yellow rails. Take the stairs on the right, cross the catwalk and climb the last flight to the captain’s overlook. Inside, the crew has marked up an old haul map beside a salvaged radar screen. Press **E** at the console by the open corner. The winch lowers both bridge decks. Move or turn to leave the overlook view early. The crossing stays open for the rest of that outing. Facing out of the fort, look to the right of the gate opening and press **E** at the yellow ladder. A second ladder on the gate walk leads up to the crow’s nest. Jump up the stack of cargo cases beside the radio building to reach its roof.

<details>
<summary>Alternate entrance to the fort</summary>

In the disused tunnel, look for the inspection cable behind the wrecked machine near the blocked end. Follow it to the freight lift. Press **E** at a closed gate to call the cage. On foot, step aboard and press **E** to travel. The 33-metre ride takes about 16 seconds, including the gates. Exit on the opposite side into the courtyard. You can return by the same lift. A turret placed on the deck travels with the cage. Grenades bounce off the deck and ride with it once they settle.

To take the bike, park it on the deck and dismount. Walk up to the yellow control panel and press **E**. To remount, step away from the panel and press **E** beside the bike. You can remount while the lift is moving.

</details>

**Drawbridge · Bike** puts you on the near bank with the decks raised. You’ll need to visit the fort before you can cross. The canyon road descends to the last checkpoint and levels off before the bridge. Cross the steel decks and follow the ruts across the 345-metre plain. Just before the crater, a side track leads right through sparse crabgrass to the two ruined houses. Sagging cables link them to a wind pump. Stay on the main track to reach the low lip above the impact basin. Turn right along the near wall and follow the sandy bends down to the dry salt bed, 73 metres below the plain. Four survey stakes survive. Take the same route to climb out.

**Forward Camp** starts at the intact front line halfway across the plain. Follow the duckboards along 194 metres of trench to find fourteen covered dugouts, including the signals post, bunk shelter, field kitchen, supply store and repair workshop. Climb the firing steps for a view over the earthworks. The road stays clear for the bike.

The [destroyed camp snapshot](<../Saved assets/Forward Camp - Destroyed.md>) is stored separately for later use.

**Forward Camp**, **Lost Homesteads** and **Crater Rim** start beyond the gorge with the bridge already down, so you can walk back.

After a test build, run `node array/camp-test.cjs` from the work directory to check the trench, crossings, shelters and bike route at 30, 60 and 120 Hz.

**Outer Fields - In Game Gallery.html** includes 37 views of the coast, the settlement, the pasture and the badlands.

## Rolling Plains

From **Tide Lens**, face the stairs down to the stadium and turn right. Look for a gap between two pines, a little inland from the end of the stair rail. Walk across the grass or take the worn track. You can cross the whole meadow on foot without a jump.

Three working wind stations mark the Rolling Plains route. After the red maple by the first station, the track curves left at the three pines. Limestone ridges line both coasts. Climb the ridge near the second station to see the stadium across the channel. The last looks across the Outer Fields.

From the third station, turn right across the grass. Look for a low saddle in the limestone beyond the red maple to walk up to the sea view.

**Rolling Plains - In Game Gallery.html** has 12 views, including both sides of the stairhead and the view from the far ridge. The wind instruments are landmarks. They have no controls.

## Places to revisit

Open **Open Grotto - In Game Gallery.html** for 14 earlier views of the spring, Sunrise Three and the mill hub.

* The gallery shows the grotto before Crosscut arrived. In the game the overhang now reaches across the balcony.
* From **Fern Trail**, follow the fork to Sunrise Three. Cross the grassy bank in front of the porch, then look out through the rear and east windows by the radio. Both stay open.
* At the **Research Island** mill, circle the concrete base of the hub. The teal return pipes now turn through four continuous bends.

Open **Ridge Cabin - In Game Gallery.html** for 12 views of the house, the climb and Rose’s katana stance.

* Choose **Fern Trail** and walk under the limestone arch. About 95 metres farther on, a dirt path branches to the right. Follow it past three beds of greens and climb the porch steps into **Sunrise Three**, Cinna’s radio cabin. The kitchen, sleeping alcove and radio share one room. The signal trace and two strips of cloth on the aerial move while you explore.
* Back at the fork, keep climbing toward the grotto. The ledges, boulders and adjacent cliff faces share the streaked chalk of the upper balcony.
* In the last two views, use the arrow keys to compare Rose at rest and blocking from the same angle.

Open **Rain Gate and Island - In Game Gallery.html** for ten views of the falls, the two lower pipes, the island and the arch on Fern Trail.

* From the **Weather Room**, look along the upper walkway to see both streams roll over the edge. Below the suspended crossing, follow either curved pipe toward the waterfall and jump to the maintenance balcony.
* On **Research Island**, the lower channel is open for wading. For a dry route to the **Thermal Baths**, cross the red arch and take the short paved turn on the right.
* On **Fern Trail**, look up as you walk under the arch. Vines hang from the lower faces of the limestone.

Open **Solar and Guard - In Game Gallery.html** for six views of the Lantern Court apartments and Rose blocking in Cableway Court.

* At **Lantern Court**, look up from the courtyard to see the solar panels hanging off all three concrete edges. The supports leave space for the trailing planters and the approach to the stairs.
* Press **1** to draw the blade. Click the middle mouse button to block, then click again to return to low ready. When standing still, Rose keeps the same forward tilt and head height as she raises the blade. When moving, she keeps her stride. Use **C** to crouch.

Open **Bluff and Island - In Game Gallery.html** for 12 views of the landing, Cracked Cove, the archive, the receiver and Rain Gate.

* Start at **Bluff Path** and go down the stairs. Walk across the grass and onto the limestone at the outer corner. The flagstones start by the pine on the way to the signal post.
* At **Cracked Cove**, the shoulders of the grey rocks follow the descent toward the surf. Look through the arch for the pine on the right side of the meadow. From the shore, look back across the water for the pale corner of the **Flooded Archive**.
* On **Research Island**, look for the bench on the grassy corner where the Seed Bank path meets the avenue. Look under the stairs for grass and poppies around the supports.
* From the **Rain Gate** bridge, follow the main pipe toward Cableway Court. It now bends up into the pump station above the passage.
* On the pipe side of the **Rain Gate** bridge, hold **E** at the yellow ladder below the crane. Cross the landing to the second ladder to reach the turntable deck. The crane turns slowly on its own.

Open **Mountain and Courts - In Game Gallery.html** for 15 views of the mountain, Cableway Court, Lantern Court and Rain Gate.

* On **Fern Trail**, look back toward the receiver from the pine above the bay. On the **Mountain grotto** balcony, look up at the underside of the twin blades.
* At **Cableway Court**, look for the tea counter, the photographer’s berth and the nursery under the gallery. The radio camp has a blue canopy, and the shelter under the stairs has a patched olive roof. The concrete wall runs all the way to the shutter behind the boiler. Look between the pillars at the Cloudbank bridge for the bench.
* At **Lantern Court**, eight lanterns mark the stair gallery. Walk inside any of the three apartments to see the amber screens facing the water.
* From the high landing at **Rain Gate**, look down for ivy on the walls and piers. At dusk, turn toward the dish for a view of the mountain ridge.

Open **Bluff and Falls - In Game Gallery.html** for eight views of the repaired bluff, the meadow above Cracked Cove, the receiver landing and the pine by the lower falls.

* From **Bluff Path**, look over the right-hand rail as you descend to the path. The Weather Room window looks back across the inlet at the new ledges. Follow the flagstones past the remaining pine under the arch and into the meadow.
* On **Research Island**, take the first left to the receiver lab. The bent rails mark the corner at the top of its staircase. From **Spillway**, look up at the pine growing from the rock on the eastern bank.

Open **Shops and Paths - In Game Gallery.html** for nine views of the market and coastal paths.

* At **Rain Gate**, take the stairs behind the maple growing through the pavement. Round the corner to **Cell Swap 06**. Walk up to the glowing battery and press **E** to fit a spare. Four blue marks beside the stamina meter show that it is ready. At or below 20% stamina it restores the meter once. Return for another after use. Restarting clears it.
* At **Patchwork Arcade**, look for the BUY / SELL board. The scales, radio, tools and secondhand supplies are scenery. There is no trading menu.
* At **Cableway Court**, walk past the photo stall to the bottom of the stairs to see the shelter under the second flight. Cross the low bridge toward Cloudbank to follow the worn paving back to the hall.

Open **Dam and Mountain - In Game Gallery.html** for thirteen views of the mill, turret, turbine room, waterdrop stairs, lookout and mountain.

Open **Coastal Changes - In Game Gallery.html** for ten views of the broken bridge, the island cliffs, the battery workshop and the new inlet.

Open **Research Island - In Game Gallery.html** for a 95-view tour of the coast and island. The new valley and mountain route begins at view 57. The West Cut gallery has 56 views, including the deep inlet at view 25 and the battery workshop at view 31. The Tide Lens gallery has 11. Use the arrow keys to change views. **Play** opens the local game.

| Start | What to try |
| --- | --- |
| Badlands | Follow the dry wash through the sandstone mesas to the fork. |
| Split Wash · Bike | Take the high road through the arch and cable house or the low road through three checkpoints. |
| Ore Works | Explore both galleries and ride the lift into the fort. |
| Bandit Fort · Bike | Walk or ride through the main gate. In the courtyard, climb on the right and cross the catwalk to the captain’s stairs. Press **E** at the console. |
| Drawbridge · Bike | Visit the fort on the ridge, then ride across the lowered span. |
| Forward Camp | Explore the dugouts and firing steps along the working front line on the Dusty Plain. |
| Lost Homesteads | Explore two ruined homes beside a toppled cistern. |
| Crater Rim | Follow the near wall down to the salt bed and central outcrop. |
| Far Pasture | Walk through the last grassland toward the red hills. |
| Long Common | Start at the edge of the square, beside the cart. |
| Outer Fields | Follow the trail toward the village with the cliffs to your right. |
| Rolling Plains | Follow the grass track from the top of the Tide Lens stairs out to the three wind stations. |
| Bluff Path | Face Rain Gate and take the stairs on the right. At the bottom, turn right again and follow the flagstones into Cracked Cove. |
| Cracked Cove | Walk into the two abandoned pump bays carved into the arch, then wade along the shore. Continue uphill to the red maples. |
| Solar Kitchen | Walk through the campsite to the balcony, then turn right and take the two steps down to the garden. Turn left at the kitchen entrance for the viaduct. |
| Research Island | From the landing, turn left to reach the receiver. Press E at the short end of the platform to mount the ladder, then use W or S. |
| Seed Bank | Circle the central seed cylinder, take the curved stair up to the gallery, or walk out past the red maple. |
| Flooded Archive | Follow the service walk to the breach. Take the stairs into the water, walk out between the broken wall fragments and wade back to the steps beside the metal transit case. |
| Resonator Hall | Jump the two breaks on the spiral ramp. The old control desk looks out over the instrument. Walk behind the desk for views through the corner windows. |
| Thermal Baths | Cross the drained pools, follow the tilework to the old lockers and look for the bench under the cracked skylight. |
| Spillway | Climb the stairs on the left and jump the broken catwalk. Turn left through the breach, then right up the stairs. |
| Dam crest | Visit the old turbine room and cliff lookout. Find the stairs between the intakes. Go down to the gauging room and look through the slit between the falls. |
| Fern Trail | Follow the flagstones past the pines and under the natural arch. Take the right fork to Sunrise Three or stay left to climb toward the grotto. |
| Boulder climb | Take the five mossy ledges up to the balcony. A lower shelf gives you a way back if you slip. |
| Mountain grotto | Walk straight ahead to the sealed entrance beneath the overhang. |
| Rain Gate climb | Cross five gaps underneath the bridge and climb the final ladder into Rose's home. |
| Weather Room | Walk up to the windows beside the brass telescope. The damaged dish on the horizon is the same one you see from Cracked Cove. |
| Cloudbank | Turn left to find West Cut. Climb to the blue balcony for a view over the inlet, or take the lower crossing to Cableway Court. |
| Cableway Court | Climb both flights to the upper gallery and follow the diagonal walkway to the tram platform beside the maple. |
| The Last Tap | Take the stairs to the right of the red wheel. Turn left onto its gallery. Walk beneath the plaza arcade across the square to find the tea counter and sleeping alcove. |
| Rain Gate | From the red maple beside the pipe road, take the steps around the corner to visit the battery workshop. Walk past the capped pipes to the passage through the near pier. Continue to the shorter quay at Lantern Court and look up at the matching broken spans. |
| Clock Hall | Follow either side of the three yellow trees toward Cloudbank or climb the broad staircase on the left. Look for the broken seats along the windows. |
| Tram gallery | Step into the dispatch booth to see the gearing in its broken clock wall. The flat footbridge leads to the tram. |
| Arena Stadium | Use the rail-free stairs or walk along the seating rows. You can jump over the seats. |
| Drowned Exchange | Walk the central crossing past both hanging displays. Check the cables and vent blocks from the water below. |

## Cross to Research Island

1. From **Bluff Path**, take the stair to the right of the Rain Gate view. Turn right at the bottom. The small signal dish marks the descent to the arch. Walk along the inside of the rock face and follow the climb through the meadow. You can leave the path to explore the grass and shallows. Deep water returns Rose to safe ground.
2. At the end of the meadow, the broken rafters frame a small camp. Facing the kitchen, turn 90 degrees left to look over the channel. Follow the broken parapet down the stairs to the bridge. Look over the side to see the lower grass shelves where you can land.
3. Choose a route at the first break. The lower route on the left has seven jumps, including a sideways leap to the right. The higher route on the right has six. They meet at a wide pier before the narrow beam. The exposed arches are solid. If you land on the high rib, follow it uphill and jump back onto the slabs. Tap **Space** again in the air for longer jumps. On the way back to the kitchen, take a short sprint with **Shift** before jumping from the middle pier up to the upper deck. The lower route works both ways with walking double jumps. Falling into the channel returns Rose to the last safe landing.
4. Follow the paved paths around the island. The first left leads to the receiver lab. The second left goes to the Seed Bank and continues west to the Flooded Archive. Turn right onto the red bridge for the Thermal Baths or the mill. For the dam, take the dirt path between the maple and pine or follow the mill track. Straight ahead is Resonator Hall.
5. In Resonator Hall, follow the red stripe over two breaks. The broad steps at the entrance let you climb out of the pool.

## From the sea fall to the mountain grotto

1. Look right from the island end of the ruined bridge. The stream drops over the cliff next to the landing. Follow the near bank upstream to the red bridge. To visit the baths, cross and turn right onto the short path to the terrace.
2. At the red bridge you can wade beneath the arch or walk across it to find the mill track. Follow the fading paving to the broken axle on the mill wall. Cross the ford by the hub to join the other track. If you’re coming from Resonator Hall, the west track runs between a maple and a pine and takes you straight to the stairs.
3. Climb the stairs on the left. Use a double jump to cross the gap. Turn left through the broken doorway, cross the landing and turn right up the steps to the dam. To take a different way down, drop through the break in the railing and wade past the lily pads to the grassy bank.
4. At the top, turn left for the turbine room. Turn right to cross the dam between the upper and lower falls. On the mountain side halfway across, follow the cables down to the water drop at the landing. Take the return flight to the gauging room. Look for the surge on the paper chart and compare the dials beside the observation slit.
5. Return to the crest. A walkway leads to the cliff lookout, where the side window faces the sea. Follow the worn concrete alongside the lookout to the last pier. The stone path starts here and winds for about 387 metres to the foot of the boulders.
6. Jump to the first ledge, then take each jump from near the edge. Press **Space** a second time in the air on the longer jumps. The sixth jump lands on a natural balcony about 85 metres above the island paths. From the balcony, turn toward the amber seam under the overhang to find Crosscut.

## Climb to the Weather Room

1. On the Lantern Court side of Rain Gate, look for a faded yellow ladder beside the lit passage. Press **E** to mount. Use **W** and **S** to climb or descend, **Shift** to move faster and **Space** to jump off. Holding **E** continues the climb in the starting direction.
2. At the top, turn left and follow the edge markings. Jump onto the service deck, cross the first hanging slab and reach the middle landing. Turn right and double jump toward the higher slab. Jump left from it to the last deck. The concrete pieces hang in fixed positions.
3. Walk around the pier and climb from the waterfall platform to the Weather Room. Use the same route in reverse to get back. The other ladder from the waterfall platform leads down to a maintenance ledge.
4. Falling into the water below the crossing returns Rose to the last safe landing. These recovery points last only for the current visit.

Rose's bunk, telescope and kitchenette are decorative. The island visible in the distance is the same one you can reach from the Solar Kitchen.

## Walk to Tide Lens

1. Choose **Explore the coast**, turn away from the Listening Array and follow the paving uphill. **Tide Lens** starts at the crest, looking across the strait. Go down the steps, cross the causeway and climb through the gatehouse.
2. From the tunnel, walk along either side of the **Arena Stadium** concourse. Follow a radial aisle to the upper gallery and the sea overlooks. Walk along the rows or either cross-aisle to reach a stair. Jump to clear a seat back. The stadium start faces the island from the eastern stand. The south gate leads down the stairs and over a second causeway to Far Pasture.
3. At either end of the east–west diameter, take the stairs down from the concourse to **Skimmer Cut**. The 17-metre-wide track runs under both island bridges. Look for the wreck in the flooded bend under the timekeepers' box. The lights on the far bend mark the start line. The skimmer is a wreck and cannot be driven.
4. Cross the bridge facing the main tunnel to the **Drowned Exchange**. Inside the portal, turn left to the lamp and cot. The level central crossing continues between the two fallen screen banks. Take the stairs off one side to the flooded floor or the other to the transformer deck. The far doorway leads to the second bridge back to the stands. You can retrace the whole route on foot.

To visit Cloudbank directly, choose **Start at Cloudbank**. On foot, follow the path through Clock Hall or take the paved fork along the sea wall. The paths meet again below the pines.

The left fork climbs to the lower terrace. To balance on the parapet, jump onto the left side of the first stair, walk up the slope and turn left at the landing. Turn right for the corner apartment and its blue-tiled balcony. Continue up the open stairwell for the roof garden and the upper apartments. The right fork runs under the apartments to a headland overlooking the water. Some of the units on the cliff face are closed.

## Walk from Cloudbank to Lantern Court

**Via West Cut.** From the Cloudbank start, turn left toward the gap between the pines. Follow the grey service panels through the cliff and turn right at the water. Look left for the golden tree before the first pine. Step down into the ruined courtyard and walk up the fallen slab to reach the upper room.

Back on the promenade, follow the ochre line past the pines. The yellow shutters opposite the bench mark the secondhand stall at Patchwork Arcade. Turn right at the end, then left through the arcade under the pump house to meet the Rain Gate road.

**Via Cableway Court**

1. From the tunnel under Cloudbank, stay on the paved path and cross the low bridge directly into the plaza.
2. The red pump wheel marks **the Last Tap**. Turn from the filter and look past the pump stairs to see **Cableway Court**, with the hanging banner, red maple and blue shelter across the square. The two menu starts are different views of this same place. The rail beside the pump now overlooks a deep inlet. Follow the rail around the corner to see the channel continue beneath the low bridge.
3. Facing the pump, turn left. The ochre line along the waterfront bends through the arcade under the pump house and meets the road to **Rain Gate**. From the plaza, take the road between the pump stairs and the shuttered bays for a shorter route.
4. Follow the road beside the waterfalls through the illuminated opening in the near tower. **Lantern Court** is on the other side. The porch steps lead to three apartments and their exterior stairs. The quay ends at the first waterfall. All three return routes work on foot.

## Clock Hall and the coastal tram

From **Explore the coast**, follow the paving to the teal doors below the torn roof. The broad stair in the left wall climbs nine metres to the dispatch booth and the two broken lifts. Turn right at the top and cross the level bridge to the parked tram. You can board the car and walk between the cabs. The track follows the coastal slopes and levels out at the platform. Both ends of the line are broken.

For the broken clock, start at Cloudbank and turn back toward the coast path. The two open doorways frame three yellow trees. The forked tree stands at the edge of the gallery. The middle tree leans toward the stairs, and the last marks the breach where the meadow meets the station floor.

At the top of the stairs, look ahead into the lift shaft. A direct hit during the Fall tore through the arch and roof above the hoist. The broken sill marks the edge of the landing.

On the gallery, follow the worn tram stencil to the bridge or use the side entrance to explore the old dispatch room. The exposed clockwork fills the back wall beside the route console. In the passage along the opposite side of the booth, a smaller counter faces the near lift and a faded tram emblem faces the far one.

Use WASD and the mouse, Shift to sprint and Space to jump. Tap Space again in the air for a boost. H hides Rose for a clean view. Press P or Esc to pause and see the remaining controls. F3 toggles a live report of frame rate, drawing buffer size, draw calls and triangles.

### The two coastal termini

At **Cableway Court**, climb both sets of stairs to the high gallery. Take the branch beside the curve and follow it around the tower to the maple and the damaged platform. The faded three-bar roundel marks the end of the track.

At **Tide Lens**, cross the causeway from the coast and climb the main Arena stairs. Take the opening on the right as you enter the hall. The two flights share one landing. The tram above is open for boarding. Neither terminus has power, and the broken spans still separate them from Clock Hall.

## Scope

This independent environment test keeps Rose's movement and equipment. It has no enemy encounters, story objectives, or level editor. The coastal shelf, architecture and plants are generated locally in JavaScript. The game needs no connection to the Basin release or to the concept images.

## Source build

From the repository root, change to `listening-array/work`. With Node.js 24 and npm, run the following commands.

    npm ci
    node array/build.cjs

The build writes the offline HTML into the adjacent outputs folder. It also generates work/array/test.html with test hooks. The build draws the existing player routines from game.js and imports only their dependencies along with the new scene. This archive carries that version of game.js for compatibility. The old level itself is saved separately.

## Layout and rendering

* array/clock-hall/station.js assembles the station and viaduct. The same builders run for the collision grid and the rendered scene. The original hall and chamber modules remain available for reuse outside the active map.
* array/heights.js supplies the same triangles for the visible land, foot contact and grass. The west cliff meets the hall directly. Its footprint also controls collision at both approaches and cuts away the buried meadow. The coastal sky, sea and distant cliffs use simplified geometry and materials.
* The roof silhouette and the ray and movement bounds follow the broken edges in array/clock-hall/canopy.js and array/clock-hall/shaft-breach.js. The station floor is at 1.4 metres. The gallery, bridge and platform share the 10.4-metre deck level.
* array/incline.js describes the heights along sloping rails. The movement code samples the height under Rose's boots while keeping side contact with the railing. The Seed Bank and Resonator Hall use the angle around each building to follow their curved rails.
* array/cloud-plan.js lays out the Cloudbank terraces, stairs, balcony rails, windows and doors for both rendering and collision. Projectile rays test the frames and individual panes, including their broken edges. The plants, pines and rock outcrops are static batches. The path uses the existing paving texture on the terrain mesh.
* array/district.js builds the crossings and plaza. The two passes of the same construction functions create visible geometry and collision shapes. The upper walkway uses a continuous curved guard for movement. The camera passes freely over the handrails. The west route in array/cliff-cut.js meets the original waterfront beneath the pump house.
* array/cableway.js, corner-shop.js, last-tap.js, rain-gate.js and lantern.js build the waterfront. The battery workshop is in cell-works.js and cell-paint.js. The other market stall is in patchwork.js and the shelter under the stairs is in stair-camp.js. The rain curtains, spray and wet road share one draw. Lantern reflections use a surface shader. The pump wheel stays still. Segmented collision shapes follow its rim, hub and spokes. The route beneath the bridge and its two suspended stones are in array/underpass.js. The shelters under the arcade are in array/arcade.js.
* array/climb-route.js and array/ladder-pose.js handle ladder entry, climbing, dismounts and fall recovery. array/weather-room.js builds Rose's home. array/receiver.js builds the damaged dish and its tower.
* array/bluff-plan.js provides the ground triangles used for the path, plant roots and player motion. array/bluff-rock.js joins the grass at the foot of the stairs to the limestone face below and uses the same ledge outlines for rendering and collision. array/bluff.js generates the rock formations, flagstones and surf. The pines and instruments are in array/bluff-details.js. array/breakers.js animates the surf in a single particle batch. array/crosswater.js connects the recessed pump station in array/pump-cut.js, the roofless kitchen in array/sunhouse.js and the branching crossing in array/viaduct.js. They share rubble geometry from array/spall.js.
* array/research.js ties together the island buildings and their collision geometry. array/campus.js builds the gardens, pathways and receiver laboratory. array/botanical.js builds the Seed Bank and both baths. array/sluice.js and array/resonator.js contain the optional jump routes. array/vault.js and array/archive-water.js create the flooded archive with approximate reflections computed in its water shader. Rain is off by default. Setting scene.userData.raining or scene.userData.residualRain to true enables dripping through the open roofs. Archive impacts share the individual drops’ positions and timing under the skylight. The baths use the same puddle boundaries for rendering and footsteps.
* array/shore.js uses the same limestone rims for the cliff mesh and Rose’s footing. The arched supports use short collision sections along the curves, with a continuous slope for foot contact. The sides and undersides approximate the bevels.
* array/river-plan.js defines the same stream sections for the riverbed, water and movement. array/river.js builds the red bridge, remaining hub and sea fall. The two return pipes share a ring of eight vertices across each bend. array/river-stone.js sets the extent of the dirt tracks and the shape of the limestone. array/basin.js builds the shoals, moss and flowering lilies in the lower pool. array/headwaters.js and array/feeders.js provide the rock formation and upper cascades. array/summit.js, array/gauging-room.js and array/lookout.js connect the dam crest, turbine room, weather instruments and pillbox.
* array/highland-plan.js supplies trail elevations, the cabin headland and recovery points. array/ridge-house.js builds the cabin, radio equipment, garden and collision shapes. array/highland.js, array/highland-stone.js and array/highland-garden.js build the mountain, the rock shelves and the dry spring bed. array/grotto-rock.js builds the limestone. array/crosscut/ builds the hull, the shutter mechanisms, the gate and its scan, the underside of the cliff and the damage to the balcony. The dead tree and stump use the bark and branches from array/grotto-trees.js. array/highland-foliage.js controls the patchy change in plant cover, moss and leaf colour from the cabin to the grotto. array/crosscut/collision.js covers the platform, sealed door, roof and debris. The pine overlooking the dish samples the ground height beneath each root. The summit crags use a separate random seed to preserve the rocks along the trail. The trail is divided into sections so distant grass and groves can be skipped. Near the boulders and grotto the ridge hides the lower coast. The buildings and their planting are skipped there and return on the open western rim.
* model.js keeps one set of weapons on Rose. weapon-exchange.js guides her hands between the shotgun sling, katana sheath and pistol holster. array/shoulder.js checks both sides of the camera path as Rose turns on foot. The camera eases in ahead of solid corners. In array/layout.js, cameraPass: true is a hint for low rails and slender supports. Use cameraPass: 'open' only for genuinely open structures like cage bars and mesh screens. For freestanding props, wrap the matching geometry and collision builders with foreground(build) from array/foreground.js. This marks just their faces within a shared mesh. Foreground props fade to 20% opacity near Rose. The fade extends toward the crosshair in both normal and aimed views and tapers off at the edges. Walls, floors and moving platforms keep their camera collision. Solid equipment still blocks walking, shots and attempts to board a vehicle through it. Rose and her gear fade together when a solid wall forces a close-up.
* array/fabric.js merges static geometry by material and visibility. array/surfaces.js creates tiled, mipmapped concrete maps once. The meadow uses a shared atlas, frustum tests and distance-based draw ranges.
* Use the clean, light-responsive `prop` material for new small objects and furnishings. Reserve the large `wall`, `shell` and `floor` textures for architecture. Their grain, cracks and panel seams can make paint, cloth and paper look like wood or concrete. Shape the silhouette and model details at the scale of the object. Check it at player height both up close and from the approach.
* array/plains-bend.js maps the settlement and the downstream stretch of the road into two separate coordinate systems. Its inverse lets terrain and player movement share the same elevation grid. array/common-bend.js shapes the rounded inlet, the pasture, the south landing and the trail junction. array/hall-ridge.js breaks up the back of the ridge above the plains. array/plains-plan.js defines the grass track and three wind stations. array/plains-cliff.js shapes the banks and limestone shelves along both coasts. array/plains-cove.js builds their seaward faces and samples the same triangles for ground contact. They share a metre grid with the meadow for rendering and foot contact. array/plains-land.js builds the surface, coastal foam outline and distant islands. array/plains.js places the trees and ground cover. Field grass thins in stages out to 252 metres. The dry wash keeps its shorter range. array/plains-vane.js builds the instruments and animates their streamers.
* array/long-common.js places the settlement. array/common-plan.js describes the sites, paths and occupancy. Each building module supplies both geometry and collision volumes. The entire settlement turns as a unit, including the water, lamps and slopes.
* array/badlands-plan.js defines the transition out of the pasture, patches of dry grass, the wash and the eroded mesas. array/badlands.js builds the boulders and their collision surfaces. array/badlands-dust.js places pockets of sand and dry grass on sheltered rock.
* array/wastes-land.js defines the high road, gully floors, elevated camp, homesteads, dusty plain and crater trail. array/badlands-bridges.js builds the suspension span and moving drawbridge. array/freight-deck.js paints the two steel decks. array/bridge-control.js runs the winch, camera and switch. array/badlands-sites.js builds the upper fort and both ruined houses. array/fort-refuse.js adds the scrap piles, drain repairs and courtyard scuffs. array/fort-watch.js furnishes the captain’s tower and draws the marked survey map. array/fort-tier.js builds the lower terrace, ruined winch shed and return stairs. array/fort-supplies.js places the gear along the lower perimeter and shares the tractor tires with the field garage. array/guard-cut.js cuts the guard recess below the stair landing. array/fort-rock.js shapes the ledges and draws the branching cracks on the gate and stair walls. array/badlands-quarters.js furnishes the four occupied service bays. array/mine-plan.js defines the tunnel survey. array/mine-lift.js builds the two-stop freight lift and moves its grilles, hoist cables and collision surfaces. array/badlands-ropeway.js builds the mines and animates the machinery. array/mine-plan.js shares the roof survey between terrain and collision. array/mine-floor.js adds the powered gallery’s tyre marks and debris. array/wastes-traces.js places the low route lights and survey stakes. array/badlands-posts.js builds both toll stations, the Ore Works checkpoint, the cable house and the drawbridge gatehouse.
* array/badlands-arch.js and array/badlands-ropeway.js build the two gully landmarks and their collision surfaces. array/badlands-wind.js animates the drifting dust and whirlwinds.
* array/tide-cape.js connects the path to the 208-metre offshore shell. array/tide-stadium.js generates the shell, press gallery and seating. The seating banks use a shared cutout atlas. Curved seat backs block radial movement between rows, with 15 stair aisles and two level cross-aisles. The outer skin, roof and timing equipment are scenery.
* array/tide-cut.js places the circuit around the island and keeps a square opening beneath the flooded building. The timekeepers' box, gantry, weathering and plants live in array/tide-race.js. The skimmer in array/skimmer.js has its own collision shapes.
* array/tide-exchange.js builds the damaged relay, twin monitor banks, catwalk, submerged floor, transformers and refuge. The shallow flood uses a single water surface with approximate reflections. The light shafts share one additive mesh.
* array/daylight.js sets the sun and moon directions, light levels, fog color and surface tints from the Explore clock. Local fog density still varies with terrain and altitude. In array/coast-air.js the sky, ocean and receiving bed use the same solar direction. The cloud layers tile a whole number of times around the sky and use wrapped texture gradients at the join.
* Streetlights, windows, halos, reflections and the bike share the solar elevation fade in array/daylight.js. In array/fabric.js use the lamp or window material for powered faces. Both share the regular lit material batch with fixed accents and indicators. The bike uses one unshadowed spotlight and the grass samples its cone in the vertex shader.
* Two cached shadow maps cover a 448-metre square around the camera. Sunlight blends between them as the clock advances, including on grass. About four times per second, the map that has faded out is reused for the next sun angle. The grid pivots around a local point and moves in whole texels after 48 metres of travel. The sun stops casting shadows at night. Rose has a moving contact shadow. Distant vegetation uses textured cutouts. Overhead views can reveal the flat silhouettes.
* Adaptive resolution preserves the HUD's native resolution and steps the scene resolution down under sustained load. A short timing check during loading identifies a 30 Hz browser cap so steady 30 Hz playback can keep its full resolution.

## Checks

With desktop Chrome installed, run these from work after building.

    node array/route.cjs
    node array/west-test.cjs
    node array/cloud-test.cjs
    node array/district-test.cjs
    node array/docks-test.cjs
    node array/kestrel-test.cjs
    node array/pistol-test.cjs
    node array/foil-drive-test.cjs
    node array/tide-test.cjs
    node array/bend-test.cjs
    node array/wash-test.cjs
    node array/shoulder-test.cjs
    node array/bike-test.cjs
    node array/lift-test.cjs
    node array/interaction-test.cjs
    node array/crossing-test.cjs
    node array/camera-test.cjs
    node array/bluff-test.cjs
    node array/campus-test.cjs
    node array/receiver-test.cjs
    node array/botanical-test.cjs
    node array/resonator-test.cjs
    node array/sluice-test.cjs
    node array/river-test.cjs
    node array/summit-test.cjs
    node array/highland-test.cjs
    node array/banks-test.cjs
    node array/rail-test.cjs
    node array/tram-test.cjs
    node array/war-table-test.cjs
    node array/perf.cjs 1920 3 1.8
    node array/timing.cjs
    node array/see.cjs --release
    node array/shots.cjs
    node array/gallery.cjs

The lamps test covers twilight transitions, held time, the Long Common fixtures, steering, road illumination and parking.

The daylight test covers sunrise, noon, sunset, midnight, the old lighting boundaries, shared sky and water uniforms, pixel comparisons across the sky seam and moving shadow edges, shadow alignment during travel, pause, time adjustment and holding time during play.

The route test walks Clock Hall in both directions, crosses the breach and tests the stair, both lift aisles, booth, clock gallery, flat bridge, tram entry, sloping rail, recovery and return path at 30, 60 and 120 steps per second. The west cliff test checks both corners on foot, sprinting, dashing and double jumping, as well as the interior aisle. The Cloudbank test walks the coast, all four stair flights, the balconies, roof terrace and lower passage in both directions at 30, 60 and 120 simulation steps per second.

The district test walks the new west cut, both crossings, the pump stairs, the seaward arcade, the battery workshop and its stairs, the gate passage, the Lantern Court balconies and the return routes at the same three rates. It checks the reserve cell, covers 192 waypoints per rate, including stops at the counter and the shelter, and runs along each rail while turning the camera. No jumps or teleports are used along the routes. Separate checks walk both aisles beside the bench and enter and leave all three Lantern Court apartments. They also check contact with the seat and the concrete return beside the boiler.

The bend test walks the loop through Long Common and the stadium in both directions, using the waypoints in bend-roads.json. The wash test walks to the dusty plain and back, checking the winch and both bridge states. The shoulder test tries to pass behind the outer Badlands ridge on foot and on the bike. Each runs at 30, 60 and 120 simulation steps per second.

The Tide Lens test walks from the original spawn, across both bridges and through the Exchange in both directions. It checks the lower water route, both side stands, both pit stairs and full laps in each direction. The two trips include 428 checkpoints per simulation rate. The plains test in the same script measures the rise by the stairhead, traverses both margins and the centre of the opening, follows the winding trail past all three stations in both directions, and checks the direct starts and fall recovery. It crosses the former shoreline and follows the inland side of the limestone ridge on the return walk. It samples the slope of each triangle across the main fields and walks through the settlement at 30, 60 and 120 simulation steps per second. It also checks contact on both cliff faces, clearance through the stadium channel and passage along the wash. The route tests cover both forks, the upper and lower paths at the suspension bridge, both mine tunnels, all five checkpoints, the lower fort terrace, the lookout, lift calls and rides in both directions, the captain’s switch, the drawbridge, the homesteads and both directions on the crater trail. The mine test takes Rose up and down both separator stairs, along the passage under the walkway and across both mine roof seams under the yellow pipes in each direction. The walking route checks the view of the gate from the stool, rounds the diagonal barrier, passes under the awning and continues through the sleeping quarters. It also crosses the landing above the cave and visits the ruined overlook. The bike also follows the inside of the kitchen bend and turns through the rubble in both directions. The fort test closes the lower gate, the far half of the yard and each set of stairs in turn to search for shortcuts, then tries to reach the broken landing with a running double jump. The side wash test checks both shoulders of the rock that seals the former route to the coast. The checkpoint test samples the ground across the front and back shutters of the last gate. The bike test crosses the broken stairs in both directions and at an angle, starts on a fallen slab and rides over three stones in the wash. It checks that a large boulder and a standing rail still stop the bike. The bike test checks Rose’s grip and the direction and timing of both cuts after two left clicks. It tries to ride around the walls at Ore Works and the drawbridge and up the rock beside the fort. It takes the parked bike up and down the lift, checks remounting, rides the switchbacks and loading stairs in both directions, crosses the fallen rail, checks the standing guard at the top, drops through the gap above the road, descends the crater and returns to the rim. It checks both directions through the checkpoints and on the suspended and lowered decks, both approaches to the raised bridge and a continuous ride from the wash to the crater approach and back. Separate checks cover the torn collector, the bore of the hanging wheel and the tractor roof. Separate walks circle the well, enter a ruined house, cross the packing room, climb the cistern stairs, visit the clinic greenhouse and pass behind the tractor. The interaction test checks the back passage, cable, ramp, stadium aisles and rows, the inlet floor, both parapets, the grassy rim, clearance under the bridge, the wheel gallery, shots against the wheel and the clear path through the shelters.

The crossing test climbs the three Rain Gate ladders and crosses the five jumps in both directions. It tests all three fort ladders and the four unboosted jumps onto the radio roof. It also lands Rose on each lower pipe, follows the curved surface, jumps to both balconies and checks the rails and the space beside the pier. The camera test backs Rose against the repair bay gauge at 30, 60 and 120 Hz, checks both faces of the tool rack and verifies shot and boarding collisions. It pans both ways beside the winch shed post, the kitchen awning and the solid lower gate pier at 30, 60 and 120 Hz. It checks the view during forward and sideways movement along the lower fort wall, shots through missing panels, wall clearance, visibility through the character during zoom and weapon changes, and restoration of the original materials. At 30, 60 and 120 steps per second it also checks Rose’s boot, hip, hand and head positions as she raises the blade, holds a block, releases it, walks, sidesteps and crouches. The bluff test walks and sprints down the new steps, through the low section and back again at three simulation rates.

The bluff test takes Rose along 25 lines across the limestone, grass and old pine location. It tests both directions at walking and sprint speeds, for 300 crossings across the three simulation rates. The test also checks 3,494 points on the rock face at the foot of the stairs. It lands Rose on four new ledges and takes her through the gap where the pine stood and across the meadow at walking and sprint speeds. It covers both branches of the viaduct in both directions. It also checks direct landings on all four arches, movement up a rib, a jump back to the deck and clearance below the arch. The campus tests check the pump bays, shallows, meadow, kitchen balcony, lab stairs, archive breach and rain effects, plus recovery from a missed bridge jump. The camera tracks the archive corner across 41 viewpoints to check for flicker. The receiver test climbs the short ladder both ways, checks the railings, walks around the receiver and under the deck, then checks the paths beside the bench and the height of its seat. The botanical, resonator and sluice tests cover the tank and its gallery, the maple exit, dry bath tiles and puddles, the desk and windows, both broken ramp sections, the wading route through the lower pool, the gully and the rocks below the lookout.

The river test walks across the red bridge, wades under the arch and across the lower channel, crosses the ford, checks the broken axle, both pipe meshes and both dirt paths, then reaches the cliff outlet. The summit test checks the crest, all six spillway stops, the lookout, turbine room clearances, the six stair pipes, the pillbox ceiling and the entire switchback through the gauging room to the pillbox and back. The highland test checks the undersides of the arch, crosses the paved junction and walks the trail. It follows the fork into the cabin and back, crosses the grass in front of the porch, samples 70 points on the repaired slope, tests both window openings and checks contact with the walls, bed and radio bench. It checks that the house stays visible from the upper trail. It checks all six jumps in both directions and the corner beside the grey wall. It checks the rock shelf, walks Rose from the Mountain grotto start to the sealed gate, tests the tree, stump and trail vegetation and verifies the inspection sweep on approach and return. It also checks recovery after a fall. These tests run at 30, 60 and 120 simulation steps per second. The highland test also checks that buildings and ground return when the camera moves out from behind the ridge.

The rail test covers 44 straight and five curved sections in both directions at 30, 60 and 120 simulation steps per second. It also jumps onto the first Cloudbank parapet, walks around the landing, then reverses direction. The banks test walks and sprints past the pump column, checks contact on both sides of the hanging shutter, climbs the garden steps and checks the meadow and the slope behind the Seed Bank. It also checks footing on the limestone shelves at both ends of the viaduct and the return wall beside the stair.

The galleries and the measurements in measurements.json and render-cost.json predate the southern bend. Use the playable level for the current terrain and the tests above for new measurements. The performance log in measurements.json covers 37 routes. The five plains samples cover Rolling Plains, Outer Fields, Long Common, Far Pasture and Badlands. Each uses a fresh offline Chrome page at 1920 × 1080, with a 1.8-second warmup followed by three seconds of movement. These five runs averaged 58.35 to 60 fps on the Radeon 780M at full resolution. The Bluff and Island build recorded samples of Cableway Court, Rain Gate, Weather Room, Bluff Path, Cracked Cove, Solar Kitchen, Research Island and Flooded Archive. Each sample ran in a separate offline Chrome page for three seconds after a 1.8-second warmup. The eight routes averaged between 59.98 and 60.01 fps at 1920 × 1080 on the Radeon 780M. All eight held full resolution. The other 24 routes retain earlier measurements.

On low battery, both Chrome and Edge supplied about 30 animation callbacks per second even on a blank page. The same machine returned to 60 when plugged in. The level follows browser timing. Press F3 to check the frame rate and resolution while you play.

For a separate estimate of rendering cost, run timing.cjs. See render-cost.json for the results. The test advances the simulation in 1/60-second steps, with a GPU readback every ten frames. It measures the time spent updating and drawing the scene without waiting for the display. On that build the 16 views averaged 3.17 to 8.64 ms per frame in this test. Neither test guarantees a particular frame rate during a full playthrough.

The galleries show the actual meshes and lighting. Four views show Rose guarding in Cableway Court. Another shows her ready stance for comparison, and three show her inside the cabin, on the poppy bank and looking toward the fig before the arrival of Crosscut. Eight more show her at the charging bench, on the lower return pipe, on the Rain Gate ladder, on the Cloudbank parapet, on a grass shelf, on a rib of the broken viaduct and on two limestone ledges along Bluff Path. The Outer Fields gallery includes Rose in the meadow, on the trail, at the square and in the dry wash. Landscape views use a free camera with Rose hidden.
