// Render clean environment views using the normal game scene and lights.
const {chromium}=require('playwright-core'),path=require('node:path'),{pathToFileURL}=require('node:url')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--enable-gpu','--enable-unsafe-swiftshader','--mute-audio']})
 try{
   const p=await b.newPage({viewport:{width:1680,height:945},offline:true})
   p.on('pageerror',e=>console.error(e.message.slice(0,150)))
   await p.goto(pathToFileURL(path.resolve(__dirname,'test.html')).href+'?mute=1')
   await p.waitForFunction(()=>window.ok)
   await p.evaluate(()=>{qa.start(0);qa.state.g.hideHero=true;window.requestAnimationFrame=()=>{}})
   await p.waitForTimeout(165)
   for(const [name,position,look,fov,trigger] of [
     ["Headland - Turn",[-69,89,25],[-171,5,192],67],
     ["Headland - Channel",[-111,16,152],[-156,8,285],62],
     ["Headland - Abutments",[-74,5,-150],[-134,1,-200],31],
     ["Long Common - Dew",[-430,12.5,-7.2],[-418,12.86,-20],59],
     ["Long Common - Drop",[-417.29,8.75,-13.51],[-416.79,8.24,-16.19],53],
     ["Long Common - Filters",[-421.35,9.15,-16],[-422,8.94,-25],56],
     ["Long Common - Clinic",[-503,10.45,-4.5],[-496,10.2,-21.4],45],
     ["Long Common - Garden",[-498,10,-25],[-503,9.85,-23],70],
     ["Long Common - Ward",[-495,10,-24],[-489,9.3,-22],70],
     ["Long Common - Tarp",[-498.45,9.19,37.98],[-499.45,8.25,41.69],55],
     ["Long Common - Garage",[-516,13.5,20],[-510,11.4,42],43],
     ["Long Common - Hoist",[-515.53,9.97,33.44],[-512,9.14,42],63],
     ["Long Common - Produce",[-459.1,9.76,0.82],[-462.3,9.53,-1.31],61],
     ["Long Common - Packing",[-459.87,9.7,-11],[-453.41,9.3,-14.13],69],
     ["Long Common - Shutter",[-459.5,9.51,-6.5],[-458,9.4,-12],61],
     ["Dry Season - Pasture",[-670,13.2,12],[-742,7,8],58],
     ["Dry Season - Ochre",[-746,15.5,18],[-791,8,19],57],
     ["Dry Season - Wash",null,null,56,[-894,13.951,0.6192]],
     ["Dry Season - Basin",[-951,41,14],[-1030,6,0],62],
     ["Dry Season - Cape",[-1070,16,6],[-1006,9,17],58],
     ["Long Common - Steps",[-404,13,-9],[-415,11.2,-21],62],
     ["Headland - Promenade",[-57.7,6.08,-114],[-89,6.6,-37],60],
     ["Headland - Hilltop",[-118,19,28],[-155,8,121],63],
     ["Outer Fields - lived",[-427,9.62,14],[-456,9.8,5],59],
     ["Outer Fields - Water Gate",[-289,22,-37],[-221,11,-77],56],
     ["Outer Fields - pillar",null,null,52,[-233,-31,.24]],
     ["Outer Fields - Stadium",null,null,53,[-148.5,44,-2.52]],
     ["Outer Fields - Open Water",[-264,18,166],[-218.156,6,104.797],67],
     ["Outer Fields - Saddle",[-306,46,44],[-234,10,-29],55],
     ["Outer Fields - trail",null,null,54,[-323,30.5,1.3]],
     ["Outer Fields - sky",[-334,28,14],[-449,5,7],55],
     ["Outer Fields - The Eastern Garden",[-409.96,10.82,25.5],[-430,8.2,16],59],
     ["Outer Fields - The Square",null,null,54,[-434.5,11.8,1.394]],
     ["Outer Fields - House",[-429,9.5,13.02],[-435,9.5,20],64],
     ["Outer Fields - Well",[-444,10.2,11.6],[-451.4,8.46,8.5],57],
     ["Outer Fields - Market",[-446,10.2,5.9],[-454,10.7,-3.2],63],
     ["Outer Fields - Breach",[-471,10.4,15.8],[-466,8.7,22.7],59],
     ["Outer Fields - atnight",[-538,10,13],[-458,8,6],44],
     ["Outer Fields - Sunset",[-563,12.9,8],[-611,8.2,-13],55],
     ["Rolling Plains - The Pass",[-17.4,8.78,44],[-91,1.3,31],54,[-22.85,44.33,1.43]],
     ["Rolling Plains - From the East",[23.42,11.43,50.86],[-21.58,4.58,46.61],54,[17.76,51.22,1.47]],
     ["Rolling Plains - Stairhead",[-24.3,10.7,56.5],[6,2,34],57,[-20.4,53.4,-1]],
     ["Rolling Plains - Grassland",[-26.9,10.4,47.8],[-92,4,34],56],
     ["Rolling Plains - The Wind Station",[-56.6,11.48,28.89],[-66,12.04,28.16],52],
     ["Rolling Plains - The Way Home",[-115,15,37],[-54,7,33],56],
     ["Rolling Plains - Open Country",[-119,20.3,59.4],[-201,5,12],54],
     ["Rolling Plains - South Ridge",[-146.5,12.4,46.1],[-164,9.7,55],58],
     ["Rolling Plains - The Lens",[-152,28,80],[-22,2,102],56],
     ["Rolling Plains - Long Shadows",[-238,14.2,30],[-281,10,-6],53],
     ["Rolling Plains - Afterglow",[-321,14.2,30.8],[-401,7,11],54],
     ["Rolling Plains - The Sound",[-535,11,31],[-622,10,80],58],
     ["Open Grotto - The Fig",[201.83,85.91,-706.63],[201.6,93.25,-681],64,"springWalk"],
     ["Open Grotto - Crescent",[200,143,-706],[201,89,-687],51],
     ["Open Grotto - Grove",[219,87,-703],[209,91,-687],74],
     ["Open Grotto - Ledges",[195,86.22,-684],[188,90.28,-673.9],59],
     ["Open Grotto - Waterline",[195,86.4,-692],[203,89.9,-681],67],
     ["Open Grotto - Buttress Roots",[195,85.69,-686],[202.4,87.77,-681],66],
     ["Open Grotto - Seaward",[197,88,-685],[201,93,-715],68],
     ["Ridge Cabin - Poppy Bank",[366.66,64.22,-677.12],[360.79,61.65,-686.77],55,"poppyBank"],
     ["Ridge Cabin - Open Windows",[356.13,64.02,-691.05],[359.05,64.34,-695.4],66],
     ["Ridge Cabin - Through the Gable",[357.11,64.47,-695.04],[357.78,63.91,-697.33],56],
     ["Ridge Cabin - East Window",[359.44,64.43,-694.54],[362.24,64.09,-693.96],53],
     ["Fern Trail - Sunrise Three",[349,63.17,-674.51],[357,65,-694],47],
     ["Ridge Cabin - Fork",[369,77,-671],[356,62.45,-691],50],
     ["Ridge Cabin - Roof",[377.5,77,-715],[353,63.47,-691],47],
     ["Ridge Cabin - Porch",[362,64,-681],[356,64.9,-692],54],
     ["Ridge Cabin - Arrival",[361.5,63.59,-695.12],[356.03,63.69,-692.76],63,"cabin"],
     ["Ridge Cabin - Gable",[359.39,64,-691.82],[356.32,64.48,-696.1],74],
     ["Ridge Cabin - Radio",[357.7,63.98,-694.8],[356.6,63.55,-696.95],58],
     ["Ridge Cabin - Hearth",[356.5,64,-694],[352.5,63.6,-693.2],70],
     ["Fern Trail - Weathered Chalk",[274.35,78.33,-701.08],[254,79.82,-701.14],54],
     ["Boulder Climb - Ledges",[261,80.5,-705.1],[252,80.35,-699],52],
     ["Cableway Court - Ready Blade",[-5.75,4.97,-204.7],[-9.4,5.05,-204.13],37,"idleBlade"],
     ["Cableway Court - Still Guard",[-5.75,4.97,-204.7],[-9.4,5.05,-204.13],37,"guard"],
     ["Rain Gate - Twin Falls",[-94,42.22,-263.7],[-100.22,35.82,-248.37],49],
     ["Rain Gate - At the Lip",[-97.81,39.33,-258.7],[-100.58,37.48,-255.9],51],
     ["Rain Gate - Near Return",[-119,21,-241],[-103,11,-231],44],
     ["Rain Gate - Pipe Walk",[-113,14,-237.4],[-106,10.95,-231],44,"pipe"],
     ["Rain Gate - Weather Return",[-112,22,-247.5],[-101,10,-262],44],
     ["Thermal Baths - Approach",[182.45,3.33,-419.78],[187,0.73,-410.74],57],
     ["Fern Trail - Beneath the Arch",[377.1,47.4,-594],[377.5,55,-602],65],
     ["Fern Trail - Under the Span",[379,47.3,-607],[377,54.5,-602],65],
     ["Lantern Court - Balcony Solar",[-163,16.8,-218],[-170.4,12.54,-208],58],
     ["Lantern Court - Solar Racks",[-177.75,14.95,-212.24],[-168,10.7,-206.5],60],
     ["Lantern Court - Along the Balcony",[-164.36,11.04,-206.12],[-173,10.68,-207.6],59],
     ["Cableway Court - High Guard",[-8.78,5.08,-207.54],[-9.6,5,-204.22],40,"guard"],
     ["Cableway Court - Guard Stance",[-6,5.13,-206.1],[-9.4,5.02,-204.3],36,"guard"],
     ["Cableway Court - Moving Guard",[-12.72,5.08,-205.3],[-9.4,5,-206.45],41,"guardStep"],
     ["Bluff Path - On the Limestone",[-30,6.66,-275.65],[-23.94,4.22,-271.73],50,"turn"],
     ["Bluff Path - Turn in the Grass",[-24.61,8,-281],[-17.91,4.49,-273.35],53],
     ["Bluff Path - Stair Shoulder",[-26.36,6.2,-262.74],[-24,3,-271.34],57],
     ["Bluff Path - Open View",[-2,6.7,-276.7],[10,5.29,-285],51],
     ["Cracked Cove - Sea Shelf",[24.53,-2.37,-286.67],[33.39,-6.53,-284.64],54,"cove"],
     ["Cracked Cove - Inland Pine",[31,1.47,-280],[102,-5.3,-296.5],24],
     ["Cracked Cove - Meadow Pine",[95.56,-3.11,-298.12],[97,-3.73,-286.66],53],
     ["Flooded Archive - Across the Inlet",[80,-11,-294],[58,9,-405],21],
     ["Flooded Archive - Eastern Corner",[80,-6.5,-299],[74.06,11.77,-405],7.8],
     ["Receiver - Stair Bench",[147,3.49,-402.5],[138.6,1.02,-406.27],53],
     ["Receiver - Lawn",[144,3.3,-412.9],[135.7,0.6,-407],45],
     ["Rain Gate - Pump Riser",[-39.26,7.2,-223],[-39.37,12.28,-207],56],
     ["Fern Trail - Above the Bay",[305.3,31.6,-518.4],[300.7,29.98,-517.45],59],
     ["Mountain Grotto - Rim",[201.54,87.28,-713.72],[202,97.7,-681],61],
     ["Mountain Grotto - From Above",[205,137,-730],[201,92,-686],57],
     ["Cableway Court - Patched Canvas",[26.51,5.85,-227.4],[27.9,5.11,-236.8],45],
     ["Cableway Court - End Wall",[32.22,9.85,-218.75],[31.88,7.46,-225.74],52],
     ["Cableway Court - Boiler",[29.46,5.78,-221.26],[32.89,6.1,-224.88],52],
     ["Cableway Court - Bench",[23.77,6.63,-189.18],[21.35,4.84,-191.56],58],
     ["Lantern Court - Stair Gallery",[-170.62,5.6,-216.1],[-158.96,8.55,-210.06],22],
     ["Lantern Court - Amber Screens",[-173.27,7.31,-197.12],[-171.48,6.81,-204.5],58],
     ["Lantern Court - Upper Screens",[-173.27,11.71,-197.12],[-171.48,11.21,-204.5],58],
     ["Rain Gate - Piers",[-96.89,29.75,-259.63],[-60.99,-0.2,-226.57],41],
     ["Rain Gate - The Waterline",[-79,2.19,-244],[-47,-1.68,-233],50],
     ["Mountain - Twilight",[-96.3,28.6,-242.7],[226,66.4,-591],24.5],
     ["Mountain - The Far Ridge",[-88.8,40.08,-277.63],[227,70.3,-604.4],27],
     ["Mountain - Waterfalls",[143,9,-370],[225,61,-600],47],
     ["Cableway Court - Turn",[-19.41,9.33,-261.09],[-1,15.42,-253],53],
     ["Rain Gate - From the Bluff",[-15,6,-281],[-111,20,-248],33],
     ["Cracked Cove - Far Shore",[13,3.76,-291],[64,1,-395],38],
     ["Solar Kitchen - Garden Steps",[161.6,5,-291.85],[161.6,4,-299.4],61],
     ["Bluff Path - Stair Return",[-21.06,9.46,-263.87],[-14.8,3.38,-268.3],53],
     ["Weather Room - Bluff",[-88.8,40.08,-277.63],[-9.39,-2.2,-281.7],21],
     ["Bluff Path - Sea Cliffs",[-46,11,-306],[-6,0.62,-276],43],
     ["Cracked Cove - Through the Arch",[22.5,-0.81,-280.96],[39,-2.1,-281.78],57],
     ["Cracked Cove - Meadow Bend",[106.59,-0.5,-297.91],[88,-5.93,-288.4],54],
     ["Cracked Cove - Meadow Profile",[91.2,4.24,-330.4],[98,-3.35,-296.5],45],
     ["Receiver - Landing",[121.72,16.34,-408.96],[116.82,14.46,-406.99],53],
     ["Spillway - Pine Roots",[218.2,1.91,-477.02],[220.28,3.76,-484.34],54],
     ["Bluff Path - Intake", [28.75,-1.4,-281.5],[24,18.7,-258],54],
     ["Research Island - Parapet",[136.74,5.63,-318.6],[140.44,3.45,-313.26],52],
     ["Research Island - Shelves",[147.37,2.46,-321.44],[156,-.48,-319.81],68],
     ["Research Island - Footing",[148.8,2.18,-322.36],[153.48,.08,-319.5],52,"shelf"],
     ["Research Island - Arch Rib",[145.23,2.9,-331.9],[150.4,1.8,-334],56,"rib"],
     ["Research Island - Outlet",[146,2,-371.11],[155,0,-372.45],64],
     ["Research Island - First Flight",[145,5.4,-303.3],[145,1.4,-315],55],
     ["Research Island - Return",[145,2.9,-380],[145,-1.3,-371],52],
     ["Research Island - Junction",[139,2.4,-418],[156,1,-418],60],
     ["Seed Bank - Ladder",[102.5,2,-427.2],[105.1,1.04,-431.76],50],
     ["Flooded Archive - Case",[76.55,3.68,-413.07],[73.36,1.91,-409.72],50],
     ["Cloudbank - Lower Bridge",[11.5,10,-182.8],[2.1,4,-174.6],37],
     ["Cloudbank - Passage",[2.3,5.55,-132.05],[2.1,7.25,-142],59],
     ["Cloudbank - Parapet",[-6.225,5.05,-118.6],[0,-0.175,26],54,"rail"],
     ['Tide Lens',[0,8.35,53.5],[0,2,160],66],
     ['Tide Lens - Offshore',[44,36,61],[0,3,205],62],
     ['Tide Lens - Passage',[0,5,135],[0,7.2,181],65],
     ['Arena Stadium',[83,19,224],[1,8,219],64],
     ['Arena Stadium - Aerial',[56,60,144],[-5,9,224],74],
     ['Skimmer Cut',[36,.37,196],[23,2.95,186],75],
     ['Skimmer Cut - Starting Lights',[-42,1,226],[-36,5,250],74],
     ['Drowned Exchange - Island',[0,4.45,164],[0,10,221],67],
     ['Drowned Exchange',[9.1,4.55,213],[-2,7,223],77],
     ['Drowned Exchange - Refuge',[11.05,5.4,205.05],[2.9,4.87,222.5],65],
     ['Drowned Exchange - Flood',[-13,1.2,207],[7,6.5,229],69],
     ["Bluff Path",[7,4.82,-283],[45,-0.7,-294],70],
     ["Cableway Court - Cliff",[-22,9.04,-257.96],[-4,7.22,-259.2],60],
     ["Lantern Court - Piers",[-112,-3,-259],[-158,-1,-226],55],
     ["Cableway Court - Overlook",[-36.5,9.67,-253.3],[-107,18.3,-246],65],
     ["Cableway Court - Bluff Steps",[-19.34,10,-254.4],[-19,2.7,-277.4],64],
     ["Bluff Path - Relay",[1,5,-281],[11,3,-287],63],
     ["Cracked Cove - Waterline",[57,-12.01,-293],[75,-12,-296],66],
     ["Cracked Cove",[24,1.45,-282],[55,-1,-293],68],
     ["Bluff Path - Research Station",[145,5,-309],[137,12,-389],68],
     ["Weather Room - Station",[-92.7,40.54,-274.1],[114,23,-391],49],
     ["Cracked Cove - Arch",[37,-5.35,-282],[61,-5,-295],76],
     ["Cracked Cove - Pump Shed",[56,-11,-291],[58,-11,-282],63],
     ["Bluff Path - Meadow",[99,-4.4,-306],[112,0,-303],74],
     ["Bluff Path - Knolls",[99,-0.43,-284],[124,4.65,-292],65],
     ["Solar Kitchen",[138,4.94,-305],[153,6,-303],49],
     ["Solar Kitchen - Cooker",[151.35,5.42,-304.15],[159,5.22,-303],70],
     ["Solar Kitchen - Balcony",[156.44,5.56,-302.37],[161,5.33,-303],73],
     ["Research Island - Viaduct",[115,6,-336],[144,-2,-344],66],
     ["Research Island - Crossing",[143,3.44,-316],[145,-0.4,-337],59],
     ["Research Island - Piers",[139.2,0.35,-335.5],[146,0.2,-344],66],
     ["Research Island - Aerial",[178,86,-329],[139,1,-427],65],
     ["Research Island - Receiver",[145,2,-384],[117,13,-393],72],
     ["Research Island - Ladder",[132.1,2.3,-381],[128.1,2.55,-387.7],57],
     ["Research Island - Rear",[112.25,1.3,-422.8],[110.55,10.5,-400],54],
     ["Research Island - Soundings",[122,16.8,-398],[114,15.32,-391],70],
     ["Research Island - Seed Bank",[114,5,-409],[101,5,-439],68],
     ["Seed Bank - Nursery",[101,1.68,-428.25],[101,5.2,-439],80],
     ["Seed Bank - Maple",[98.5,2.44,-468],[102,3.5,-454],61],
     ["Research Island - Archive",[93,4.8,-418],[76,5,-413],61],
     ["Flooded Archive",[76.21,3.18,-410.56],[43,4.7,-421],67],
     ["Flooded Archive - Walkway",[72,3.2,-423],[46,4.6,-419],63],
     ["Flooded Archive - Floor",[68.92,1.38,-415.09],[44,4,-418],75],
     ["Flooded Archive - Breach",[33,2,-417.4],[55,3.2,-417.4],73],
     ["Resonator Hall - Approach",[145,2.3,-432],[148,9,-480],66],
     ["Resonator Hall",[148,3.75,-463.75],[148,8.32,-480],72],
     ["Resonator Hall - Helix",[136,13,-486],[150,5.5,-476],71],
     ["Resonator Hall - Break",[162.35,5.2,-476],[163.5,5.68,-484],69],
     ["Resonator Hall - Booth",[137.4,11.87,-474],[123.9,11.65,-471.7],64],
     ["Resonator Hall - Windows",[123.35,11.87,-475.2],[129,11.3,-466],68],
     ["Resonator Hall - Desk",[123.52,12.07,-471],[148,7.3,-480],65],
     ["Thermal Baths",[181,5,-397],[200,3,-390],70],
     ["Thermal Baths - Terrace",[187,3.69,-394],[189,0.48,-384],59],
     ["Thermal Baths - Skylight",[199,2,-395],[205,2,-400],72],
     ["Thermal Baths - Bench",[205,1.8,-399],[210.95,1.1,-398.04],65],
     ["Thermal Baths - Lockers",[200,2.36,-386],[208,1.6,-383],67],
     ["Research Island - River Valley",[190,64,-342],[177,14,-460],68],
     ["Research Island - Sea Fall",[166,1,-345],[158,-4,-368],63],
     ["Research Island - Crossings",[165,6,-390],[169,2,-431],60],
     ["Research Island - Lower Channel",[164,4.14,-414.23],[164,0.26,-393],56],
     ["Research Island - West Track",[150,3.2,-438.83],[165,0.4,-441.05],60],
     ["Research Island - East Track",[196.84,3.29,-422.05],[204.7,0.4,-431.8],59],
     ["Research Island - Limestone Ridge",[160,2.76,-442],[171,9,-470],65],
     ["Research Island - Mill Pipes",[219.5,3.7,-447.1],[214.8,2.15,-451.74],38],
     ["Research Island - Mill Returns",[217.8,2.45,-455.5],[214.85,2.1,-451.9],42],
     ["Research Island - Mill Hub",[206.26,3.1,-445.7],[209.87,3.08,-452.4],54],
     ["Dam - Turret Roof",[193,8.9,-504],[205,6.3,-513],39],
     ["Dam - Turbine Aisle",[174.4,19.38,-531.45],[168,18.45,-528.5],55],
     ["Dam - Conduits",[206.87,18.6,-531.2],[207,14,-541],68],
     ["Spillway - Turret Ceiling",[205,4.97,-526.92],[205,5.3,-514],50],
     ["Dam - Landing",[203.6,11.8,-544.7],[205.8,15,-533],70],
     ["Dam - Below the Lookout",[244.1,25.37,-522.42],[241.39,16.97,-511.44],53],
     ["Fern Trail - Junction",[248,20.87,-526.03],[228,15.5,-526.98],55],
     ["Mountain Grotto - Arrival",[233,86.9,-703.04],[219,85.9,-704],52],
     ["Fern Trail - Living Rock",[267,78.25,-701.1],[245,80.45,-701.9],57],
     ["Mountain Grotto - Roof",[201,86,-710],[203,100,-680],68],
     ["Research Island - Gully",[230,2,-447],[232,2.3,-470],63],
     ["Spillway - River Walk",[187.45,2.62,-441],[191.5,1.1,-458],54],
     ["Research Island - Spillway",[205,4,-472],[205,17,-519],67],
     ["Spillway - Lilies",[199,1.64,-488.5],[197.9,0.52,-491],64],
     ["Spillway - Lower Pool",[209.6,2.07,-488.5],[205,8,-515],69],
     ["Spillway - Pillbox",[213,2.09,-497.6],[205,6.4,-512],60],
     ["Spillway - Jump",[191.9,8.87,-492],[190.1,8.2,-508],65],
     ["Spillway - Breach",[194.06,8.92,-503.83],[187.81,9,-505.43],68],
     ["Spillway - Inner Stair",[186.57,9.07,-504.57],[184.96,13.87,-515.01],69],
     ["Dam - Intakes",[203,26,-501],[205,22,-525],72],
     ["Dam - Headwaters",[193,19.56,-523.6],[199,31,-545],82],
     ["Dam - Crest",[222,20.75,-525.15],[197,25,-535],71],
     ["Dam - Turbine",[178.9,19.38,-528.7],[174.38,20.22,-526.4],77],
     ["Dam - Stairwell",[206.92,18.96,-529.25],[205.5,12.5,-543],74],
     ["Spillway - Passage",[203.65,5.32,-531.32],[205,5.29,-519],70],
     ["Spillway - Chart",[206,5.88,-525.06],[208.44,4.59,-528],64],
     ["Spillway - Gauges",[206.76,4.97,-522.82],[210.74,5.56,-518.71],64],
     ["Spillway - View",[203.8,5,-514],[205,4.1,-495],64],
     ["Dam - Observatory",[235.4,19,-524],[237,19.7,-510],66],
     ["Dam - Instruments",[241.7,19.57,-512.04],[235,19.62,-507.6],63],
     ["Dam - Sea Window",[241.2,19.58,-507.6],[249,19.9,-507.6],68],
     ["Fern Trail",[242,20,-527],[258,22,-524],65],
     ["Fern Trail - Grove",[334,36.4,-540],[350,39,-546],66],
     ["Fern Trail - Arch",[377.1,49.2,-592],[377.5,52,-602],62],
     ["Fern Trail - Boulder Climb",[254,84.7,-716],[245,81.4,-698],67],
     ["Mountain Grotto - Balcony",[236.1,99,-732],[198,90,-692],63],
     ["Mountain Grotto",[202,87.4,-716],[201,94,-685],66],
     ["Mountain Grotto - Spring",[202,87.1,-699],[202,94.8,-681],72],
     ["Mountain Grotto - Skylight",[199,87,-691],[203,102,-681],76],
     ["Mountain Grotto - Outlook",[197,88,-685],[201,89,-715],64],
     ["Rain Gate - Ladder",[-144,6,-228],[-128,12,-228],69],
     ["Rain Gate - On the Ladder",[-133.39,11.44,-224.6],[-131.15,10.61,-227.32],54,"climb"],
     ["Rain Gate - Landing",[-129.16,24.1,-230.1],[-115,22,-239],68],
     ["Rain Gate - Span",[-118.2,24.8,-235],[-115.81,23,-244.9],72],
     ["Rain Gate - Crossing",[-114.56,25.8,-250.57],[-105.5,25.5,-254.5],65],
     ["Rain Gate - Top Flight",[-104.7,28,-260.3],[-95.4,30.4,-261.8],61],
     ["Weather Room - Exterior",[-86,37,-247],[-96,40,-264],60],
     ["Weather Room",[-96.36,40.39,-271.8],[-94.35,40.18,-277.6],53],
     ["Weather Room - Bunk",[-95.7,40.32,-271.4],[-90.15,39.6,-267.5],63],
     ["West Cut - East Portal",[-12,4.67,-91],[-20,8.99,-100],64],
     ["West Cut - West Portal",[-55,5.55,-108],[-46,8.5,-100],65],
     ["Patchwork Arcade",[-60.28,5.58,-140.39],[-50.82,6.56,-139.51],44],
     ["The Last Tap - Wheel",[-3,6.5,-204.5],[-21.3,12.2,-201.7],66],
     ["The Last Tap - Walk",[-20.55,11.15,-209.4],[-21,12.16,-200.05],67],
     ["The Last Tap - Outlet",[-15.4,5.76,-191.41],[-19.5,4.34,-193.28],68],
     ["Cloudbank - Bank",[-.41,8.54,-179.22],[-9.8,-.67,-174.33],58],
     ["Cloudbank - Sea Cut",[-7.05,7.89,-167.95],[-6.25,-2.1,-180],67],
     ["Cloudbank - Waterline",[-17,-9,-174],[3,-6,-181],71],
     ["Rain Gate - Cell Swap",[-40.72,10.03,-255.91],[-37.63,11.35,-245.22],52],
     ["Rain Gate - Maple Roots",[-53.25,6.02,-222.68],[-48.37,4.97,-227.29],55],
     ["Rain Gate - Charging Bench",[-37.5,8,-242.34],[Math.PI,-.08,0],54,"battery"],
     ["Rain Gate - Winding Station",[-36.41,9.61,-244.82],[-37.68,9.64,-241.16],60],
     ["Cableway Court - Lower Stairs",[25.7,5.67,-215.79],[31.9,7.21,-230],54],
     ["Cableway Court - Shelter",[26.51,5.63,-227.4],[27.9,5.75,-238],52],
     ["Cloudbank - Worn Paving",[2.86,7.02,-176.17],[2.3,2.66,-161],48],
     ["Harmonic Hall - Grass Verge",[15.1,1.46,-54.38],[16.31,-2.03,-44.1],47],
     ["Rain Gate - Maple Walk",[-54,12,-249],[-45.5,6,-230],65],
     ["Cableway Court - Arcade",[6,5.7,-227.4],[23,6.45,-211],62],
     ["Cableway Court - Kitchen",[12.5,5.75,-214.4],[21.8,5.9,-208],59],
     ["Cableway Court - Berth",[24,5.85,-216.9],[33.7,5.8,-220.8],61],
     ["Rain Gate - Return",[-67.55,6.45,-218.88],[-45,8,-225.66],63],
     ["Rain Gate - Pipes",[-89.8,6.16,-221.4],[-98,11.2,-231.2],47],
     ["Witness Chamber - Eye",[-3.16,4.55,-99.2],[-1.51,7.4,-81],53],
     ["Witness Chamber - Ivy",[1.7,3.84,-77.23],[-2.85,4.1,-72.41],72,-77],
     ["The Listening Array - Fins",[12.73,2.4,-20.2],[10,11,-29.6],67],
     ['West Cut',[-3.3,4.18,-99.3],[-23,6.64,-100.3],60],
     ['West Cut - Promenade',[-56.34,6.81,-105.13],[-65.93,2.89,-132.62],50],
     ['West Cut - Courtyard',[-50.5,6.21,-120.99],[-68.12,6.63,-120.99],47],
     ['West Cut - Return',[-56.95,6.25,-159.3],[-48,9,-134],65],
     ['Coastal Paving',[-1.5,2.67,3.56],[3,3.25,24],62],
     ['Lantern Court - Quay',[-162,6,-215],[-182,11,-229],64],
     ['Cableway Court - Ramp',[-7.24,5.67,-229.52],[-10.5,8.28,-245.1],65],
     ['Witness Chamber - Gallery',[-15.28,6.1,-51],[-10.2,5.88,-58.5],72],
     ['Cloudbank',[16.7,6.7,-103.8],[.5,11.3,-134],46],
     ['Cloudbank - Tunnel Exit',[2.1,5.45,-149],[2.1,6.74,-189],56],
     ['Cloudbank - Upper Bridge',[5.15,15.78,-154],[17,17,-195],58],
     ['Cableway Court',[-9.3,7.15,-206],[-5,11.65,-236],68],
     ['The Last Tap',[-6.68,5.97,-190.18],[-22,11.31,-203.9],71],
     ['Rain Gate',[-50.5,7.8,-218.6],[-111,29.8,-245],68],
     ['Lantern Court',[-141,7,-222],[-164,10.6,-215],58],
     ['Lantern Court - Homes',[-169,6.5,-220],[-170,10.8,-206],67],
     ['Cloudbank - Coastal Path',[14.8,3,-77],[7,7.3,-119],51],
     ['Cloudbank - Roof Terrace',[4.68,15.8,-138.68],[12,15.7,-132.5],60],
     ['The Listening Array',[16.2,2.58,25.2],[8.4,6.46,-7.5],47],
     ['Harmonic Hall',[2.79,3.48,-4.06],[-1.75,4,-16.15],61],
     ['Witness Chamber',[-8.48,5.62,-47.04],[-1.38,6.04,-57],69],
     ['Witness Chamber - Exterior',[30,5.58,-79.12],[7.99,9.6,-57],49],
     ['Witness Chamber - Entrance',[-1.73,3.1,-35.8],[-1.5,3.18,-48],55],
     ['Witness Chamber - North Entrance',[7.38,4.56,-103.28],[-1.65,8.71,-76],49],
     ['Witness Chamber - Antechamber',[-1.5,3.32,-78.67],[-1.5,4.05,-72.75],81,-78],
     ['Witness Chamber - Inner Doors',[-1.5,3.34,-59.8],[-1.5,5,-67.99],63],
     ['Witness Chamber - Through the Doors',[-1.5,3.18,-75.85],[-1.5,3.8,-68],65,-72]
   ]){
     await p.evaluate(({name,position,look,fov,trigger})=>{
       if(/^(Outer Fields|Rolling Plains|Long Common|Dry Season)/.test(name)){
         const point=([u,y,v])=>{const [x,z]=qa.onPlains(u,v);return [x,y,z]}
         if(position){position=point(position);look=point(look)}
         if(Array.isArray(trigger)){
           const [x,z,yaw]=trigger
           trigger=[...qa.onPlains(x,z),yaw+qa.turn(x)]
         }
       }
       const {cam,renderer,scene,player}=qa.state
       qa.doors.reset()
       document.getElementById('ladder').hidden=true
       if(Array.isArray(trigger)){
         qa.start(27)
         const [x,z,yaw]=trigger,{g}=qa.state
         g.hideHero=false;g.yaw=g.oldYaw=yaw;g.grounded=true;g.speedY=0
         g.floor=qa.ground(x,z)
         player.root.position.set(x,g.floor,z)
         player.root.rotation.set(0,yaw+Math.PI,0)
         for(let n=0;n<170;n++)qa.movePlayer(1/60)
         if(!g.grounded||Math.abs(player.root.position.y-qa.ground(x,z))>.06)throw Error('Lost footing on plains')
         if(!position){
           qa.camera()
           position=cam.position.toArray()
           look=cam.getWorldDirection(player.root.position.clone()).add(cam.position).toArray()
         }
       }else if(trigger==='springWalk'||trigger==='poppyBank'){
         qa.start(0)
         const lawn=trigger==='poppyBank'
         const {g}=qa.state
         const [x,z,yaw]=lawn?[364.19,-681.49,.76]:[203.3,-701.82,Math.PI]
         g.hideHero=false;g.grounded=false;g.speedY=0
         g.yaw=g.oldYaw=yaw
         player.root.position.set(x,qa.ground(x,z)+1.4,z)
         player.root.rotation.set(0,yaw+Math.PI,0)
         for(let n=0;n<350;n++)qa.movePlayer(1/60)
         if(!g.grounded||Math.abs(player.root.position.y-qa.ground(x,z))>.06)throw Error('Missed ground at '+trigger)
       }else if(trigger==='cabin'){
         qa.start(0)
         const {g}=qa.state
         g.hideHero=false;g.yaw=g.oldYaw=0
         player.root.position.set(359,61.75,-687.1)
         player.root.rotation.set(0,Math.PI,0)
         g.floor=61.75
         qa.keys.KeyW=true
         for(let i=0;i<68;i++)qa.movePlayer(1/60)
         qa.keys.KeyW=false
         for(let i=0;i<320;i++)qa.movePlayer(1/60)
         if(!g.grounded||Math.abs(player.root.position.y-62.35)>.04)throw Error('Missed cabin door')
       }else if(trigger==='pipe'){
         qa.start(12)
         const {g}=qa.state
         g.hideHero=false;g.grounded=false;g.speedY=0
         g.yaw=g.oldYaw=-Math.PI/2
         player.root.position.set(-107.48,13.65,-230.57)
         player.root.rotation.set(0,Math.PI/2,0)
         for(let i=0;i<80;i++)qa.movePlayer(1/60)
         if(!g.grounded||Math.abs(player.root.position.y-10.58)>.05)throw Error('Missed return pipe')
       }else if(trigger==='guard'||trigger==='guardStep'||trigger==='idleBlade'){
         qa.start(4)
         const {g}=qa.state
         g.hideHero=false;g.pitch=g.yaw=g.oldYaw=0
         player.root.rotation.set(0,Math.PI,0)
         const tick=n=>{for(let i=0;i<n;i++)qa.movePlayer(1/60)}
         for(const type of ['keydown','keyup'])window.dispatchEvent(new KeyboardEvent(type,{code:'Digit1'}))
         tick(45)
         if(trigger!=='idleBlade')renderer.domElement.dispatchEvent(new MouseEvent('mousedown',{button:1}))
         tick(18)
         if(trigger==='guardStep'){
           qa.keys.KeyW=true
           tick(31)
           qa.keys.KeyW=false
         }
         if(trigger!=='idleBlade'&&(!g.block||g.guardPose<.31))throw Error('Guard did not engage')
       }else if(trigger==='rail'||trigger==='battery'){
         qa.start(3)
         const {g}=qa.state
         player.root.position.set(...position)
         g.floor=position[1]
         g.yaw=g.oldYaw=look[0];g.pitch=look[1];g.viewTime=undefined
         player.root.rotation.set(0,g.yaw+Math.PI,0)
         for(let n=0;n<45;n++)qa.movePlayer(1/60)
         qa.keys.KeyW=true
         for(let n=0;n<look[2];n++)qa.movePlayer(1/60)
         qa.keys.KeyW=false
         if(!g.grounded||player.root.position.y<5.5)throw Error('Rose missed '+trigger)
         if(trigger==='battery'&&document.getElementById('ladder').hidden)throw Error('Missing spare cell prompt')
         qa.camera()
         position=cam.position.toArray()
         const v=player.root.position.clone()
         cam.getWorldDirection(v)
         look=v.add(cam.position).toArray()
       }else if(trigger==='turn'||trigger==='cove'){
         qa.start(14)
         const {g}=qa.state
         const [x,y,z,yaw]=trigger==='turn'?[-25.71,3.496,-273.9,-1.98]:[28.42,-5.918,-285,-1.66]
         player.root.position.set(x,y+1.24,z)
         g.grounded=false;g.speedY=0;g.yaw=yaw
         player.root.rotation.set(0,yaw+Math.PI,0)
         for(let i=0;i<60;i++)qa.movePlayer(1/60)
         if(!g.grounded||Math.abs(player.root.position.y-y)>.04)throw Error('Missed bluff rock '+trigger)
       }else if(trigger==='rib'||trigger==='shelf'){
         qa.start(14)
         const {g}=qa.state
         const shelf=trigger==='shelf'
         const [x,y,z]=shelf?[153,-.997,-319.04]:[150.4,1.19,-334]
         player.root.position.set(x,y+1.9,z)
         g.grounded=false;g.speedY=0;g.yaw=shelf?-1.48:-.36
         player.root.rotation.set(0,g.yaw+Math.PI,0)
         for(let i=0;i<60;i++)qa.movePlayer(1/60)
         if(!g.grounded||Math.abs(player.root.position.y-y)>.04)throw Error('Rose missed the '+trigger)
       }else if(trigger==='climb'){
         qa.start(12)
         qa.keys.KeyW=true
         for(let i=0;i<85;i++)qa.movePlayer(1/60)
         qa.keys.climbPressed=true
         for(let i=0;i<225;i++)qa.movePlayer(1/60)
         if(!qa.state.g.ladder)throw Error('Missing climbing pose')
         document.getElementById('ladder').hidden=true
         player.shadow.visible=false
       }else {
         if(trigger)qa.doors.advance(.6,{x:-1.5,y:1.4,z:trigger})
         player.root.visible=player.shadow.visible=false
       }
       renderer.setPixelRatio(1);cam.position.set(...position);cam.lookAt(...look)
       cam.fov=fov;cam.updateProjectionMatrix();cam.updateMatrixWorld()
       qa.animate(name==='Long Common - Drop'?.773:1,cam,qa.doors)
       renderer.render(scene,cam)
     },{name,position,look,fov,trigger})
     await p.screenshot({path:path.resolve(__dirname,'../../outputs/'+name+' - In Game.jpg'),quality:95})
   }
 }finally{await b.close()}
})().catch(e=>{console.error(e.message);process.exitCode=1})
