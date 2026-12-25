const icons = {
  back: 'M20 12H4m7-7-7 7 7 7',
  undo: 'M9 5 3 11l6 6M4 11h10a6 6 0 0 1 6 6v1',
  redo: 'M15 5l6 6-6 6m5-6H10a6 6 0 0 0-6 6v1',
  play: 'M6 4l14 8-14 8z',
  save: 'M4 3h13l4 4v14H3V3h1m3 0v6h9V3M7 21v-8h10v8',
  search: 'M16 16l5 5M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0',
  cube: 'm12 2 9 5v10l-9 5-9-5V7zm0 20V12m-9-5 9 5 9-5',
  tree: 'M12 2 5 12h3l-5 6h18l-5-6h3L12 2zm0 16v4',
  house: 'M3 9l9-6 9 6M5 8v12h14V8M9 20v-8h6v8',
  ruin: 'M3 20V5h18v15h-4v-6a5 5 0 0 0-10 0v6zM3 8h18',
  locate: 'M3 8V3h5m8 0h5v5m0 8v5h-5m-8 0H3v-5M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  rotate: 'M3 10a9 9 0 1 1 2 8M3 4v6h6',
  copy: 'M8 8h13v13H8zM4 16H3V3h13v1',
  remove: 'M3 6h18M6 6l1 15h10l1-15M9 6V3h6v3m-5 4v7m4-7v7',
  down: 'M4 20h16M12 3v13m-5-5 5 5 5-5',
  pin: 'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  gear: 'M3 6h18v12H3zM3 10h18m-13 4h2',
  reset: 'M21 10a9 9 0 1 0-2 8m2-14v6h-6',
  rock: 'M2 18l6-12 6-2 8 14-9 2zM8 6l5 14M14 4l-3 8',
  wall: 'M2 6h20v12H2zm0 6h20M9 6v6m6 0v6',
}
export const icon = (name) =>
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + icons[name] + '"/></svg>'
export const propIcon = (category) =>
  icon(
    {
      Trees: 'tree',
      Buildings: 'house',
      Ruins: 'ruin',
      Structures: 'ruin',
      Bridges: 'ruin',
      Stairs: 'house',
      Rocks: 'rock',
      Cover: 'wall',
      Equipment: 'gear',
    }[category] || 'cube',
  )
const tool = (id, name, title, label = '') =>
  `<button id="${id}" title="${title}" aria-label="${title}">${icon(name)}${label}</button>`
export function mountEditor() {
  const el = document.createElement('div')
  el.id = 'studio'
  el.innerHTML = `
 <style>
 #studio{position:fixed;inset:0;pointer-events:none;z-index:4;--panel:clamp(276px,21vw,342px);--bar:59px;--edge:#26394b;--fine:#8ea4b7;--well:#0b1624;--sheet:#101f30;--a:#ffc065;color:#f2f7fa;line-height:1.35;font-size:13px;font-weight:500}
 #studio *{box-sizing:border-box}
 #studio :is(header,aside,footer,#zonebar,#notice,#handles line){pointer-events:auto}
 #studio header{display:flex;align-items:center;gap:9px;height:var(--bar);padding:0 15px;background:#0b1625;border-bottom:1px solid #314457;position:relative;z-index:3}
 #studio svg:not(#handles){width:17px;height:17px;fill:none;stroke:currentColor;stroke-width:1.75;stroke-linecap:round;stroke-linejoin:round;flex:none}
 #studio button,#studio select,#studio input{font:600 13px/1.2 'Segoe UI',Arial,sans-serif;letter-spacing:0;text-transform:none;border-radius:5px;color:inherit;min-width:0;border:1px solid var(--edge);height:33px;min-height:0;background:var(--sheet);padding:0 11px;gap:7px}
 #studio button:hover:not(:disabled),#studio select:hover{background:#24394c;color:white;border-color:#45617c}
 #studio button:disabled{cursor:default;opacity:.36}
 #studio button:focus-visible,#studio input:focus,#studio select:focus-visible{outline:1px solid var(--ice);outline-offset:1px}
 #studio button:active{transform:none}
 #studio button:is(#leave,#undo,#redo,#focusProp,#copy,#remove){padding:0;width:33px}
 #studio header .line{height:24px;background:#314257;width:1px;margin:0 4px}
 #studio #brand{display:flex;align-items:center;gap:10px;font:italic 900 16px var(--bold);letter-spacing:-.5px;white-space:nowrap}
 #studio #brand svg{width:31px;height:30px;stroke:none}
 #studio #brand span{font:600 13px 'Segoe UI';color:#b2c4d8;letter-spacing:.1px;margin-left:2px}
 #studio #brand span::before{content:'/';color:#506781;margin-right:12px}
 #studio #saved{margin-left:auto;font-size:12px;display:flex;align-items:center;color:#a8bfd1;gap:7px;white-space:nowrap}
 #saved::before{content:'';border-radius:50%;background:var(--ice);height:6px;width:6px}
 #studio #saved.dirty::before{background:var(--a)}
 #studio #apply{background:var(--a);color:#0b1624;font-weight:700;border-color:transparent}
 #studio #apply:hover{background:#ffce87}
 #studio #trial svg{fill:var(--ice);stroke:var(--ice);width:14px}
 #studio #files{position:relative}
 #studio #files div{background:var(--well);position:absolute;right:0;top:40px;border:1px solid var(--edge);box-shadow:0 14px 22px #08152250;padding:5px;border-radius:7px;min-width:202px}
 #studio #files div button{width:100%;justify-content:flex-start;border:none;background:none}
 #studio #files div button:hover{background:var(--sheet)}
 #studio #resetAll{color:#ffb59e}
 #studio aside{position:absolute;right:0;top:var(--bar);bottom:0;width:var(--panel);background:var(--sheet);border-left:1px solid #32455b;display:flex;flex-direction:column;box-shadow:-4px 0 16px #09142128;overflow:auto}
 #studio section{padding:17px 16px}
 #studio #inspector{background:#142537;border-bottom:1px solid #344558}
 #studio .kicker{display:flex;align-items:center;gap:7px;font:700 11px var(--mono);color:#a6bed2;letter-spacing:1.45px;text-transform:uppercase}
 #studio #type{color:var(--a)}
 #studio #picked{margin:7px 0 15px;display:flex;align-items:center;justify-content:space-between;gap:4px}
 #studio #picked strong{font-size:20px;letter-spacing:-.42px}
 #studio #picked button{background:none;border:0;color:#b8cfe3}
 #studio .row{display:flex;align-items:center;gap:6px}
 #studio #coords{margin:7px 0 10px}
 #studio #coords label{position:relative;flex:1;min-width:0}
 #studio #coords label b{position:absolute;top:10px;left:9px;font:700 12px var(--mono)}
 #studio input{background:var(--well);width:100%;padding:0 6px 0 24px;border:1px solid #33475a;font:13px var(--mono);appearance:textfield}
 #studio input::-webkit-inner-spin-button{appearance:none}
 #studio #actions{margin:11px 0}
 #studio #actions button{background:#213449;padding:0 8px;flex:1}
 #studio #actions #remove{flex:none;color:#ffa88b}
 #studio #actions button:hover{background:#355068}
 #studio #selectedInfo{display:flex;justify-content:space-between;align-items:center;color:#adc2d5;font-size:12px;gap:4px}
 #studio #revert{font-size:12px;height:23px;border:none;color:var(--ice);padding:0 3px;background:none}
 #studio #find{padding-bottom:9px}
 #studio #total{margin-left:auto;color:var(--ice);letter-spacing:.2px}
 #studio #searchline{margin-top:12px;position:relative}
 #studio #searchline svg{position:absolute;left:9px;top:8px;color:var(--fine)}
 #studio #search{padding-left:33px;font:13px 'Segoe UI'}
 #studio input::placeholder{color:#90a4b5}
 #studio #categories{width:100%;margin-top:8px;cursor:pointer;background:#17293b}
 #studio #objects{min-height:100px;overflow:auto;flex:1;padding:0 9px 11px;scrollbar-width:thin;scrollbar-color:#47627c var(--well)}
 #studio #objects button{display:flex;justify-content:flex-start;width:100%;border:0;text-align:left;padding:0 9px;font-weight:500;height:34px;gap:10px}
 #studio #objects span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
 #studio #objects svg{color:#94acc0}
 #studio #objects small{margin-left:auto;white-space:nowrap;font:11px var(--mono);color:#8ca6bc}
 #studio #objects .chosen,#studio #objects .chosen:hover{color:var(--a);background:#ffbe5917;box-shadow:inset 2px 0 var(--a)}
 #studio #objects .chosen svg,#studio #objects .chosen small{color:inherit}
 #studio #empty{color:#a3b9cf;line-height:1.65;padding:7px}
 #studio #zonebar,#studio footer{display:flex;align-items:center;position:absolute;gap:8px}
 #studio #zonebar{left:17px;top:calc(var(--bar) + 16px);gap:10px}
 #studio #zonebar label{border:1px solid #a6d1ff40;border-radius:6px;padding:0 9px 0 12px;box-shadow:0 2px 9px #0002;height:36px;background:#0a182bed;display:flex;align-items:center;gap:4px}
 #studio #zonebar select{cursor:pointer;border:0;background:transparent;min-width:68px;padding-left:5px}
 #studio option{background:var(--well)}
 #studio #zonebar svg{color:var(--a)}
 #studio #zonebar span{font:11px var(--mono);color:#a7bfce;letter-spacing:1px}
 #studio footer{left:0;bottom:0;width:calc(100% - var(--panel));background:#0a1626f5;border-top:1px solid #6486a336;gap:18px;padding:10px 18px;color:#b0c4d8;font-size:12px;white-space:nowrap;flex-wrap:wrap}
 #studio footer b{font-weight:600;color:#f0f6fc;margin-right:4px}
 #studio footer span:last-child{margin-left:auto}
 #studio #notice{position:absolute;bottom:62px;left:calc((100% - var(--panel)) * .5);transform:translateX(-50%);padding:11px 18px;color:white;background:#0a182bef;border-left:3px solid var(--ice);box-shadow:0 2px 14px #0003;border-radius:3px}
 #studio #handles{position:absolute;inset:0;pointer-events:none;overflow:visible}
 #studio #handles .hit{cursor:grab;stroke-width:16;stroke:transparent;pointer-events:stroke}
 #studio #handles line:not(.hit){pointer-events:none}
 #studio #family{display:flex;gap:6px;margin:-5px 0 12px}
 #studio #family button{font-size:12px;color:#99e3f5;height:27px;white-space:nowrap}
 #studio #goParent{flex:1;justify-content:flex-start;overflow:hidden;text-overflow:ellipsis}
 #studio #zonebar #structurePick{appearance:auto;width:14px;height:14px;accent-color:var(--a);cursor:pointer}
 #studio #zonebar label:has(#structurePick){cursor:pointer;gap:6px;white-space:nowrap;padding-left:7px;padding-right:13px}
 @media(max-width:980px){#studio #zonebar{flex-wrap:wrap;max-width:calc(100% - var(--panel) - 10px)}}
 #studio #emptyPick{line-height:1.6;color:#bad0de;margin-top:12px}
 @media(max-width:1040px){#studio #brand span,#studio footer span:nth-last-child(-n+2){display:none}#studio header{gap:5px}}
 @media(max-width:855px){#studio #saved,#studio #brand,#studio footer span:nth-last-child(-n+3){display:none}#studio #files{margin-left:auto}#studio #zonebar{gap:3px;left:6px}#studio #zonebar label{padding-left:5px;padding-right:3px}}
 @media(max-height:700px){#studio section{padding:10px 13px}#studio #picked{margin:3px 0 6px}#studio #searchline{margin-top:6px}}
 </style>
 <header>
 ${tool('leave', 'back', 'Main menu')}
 <div id="brand"><svg viewBox="0 0 72 60"><use href="#crest"/></svg>LEVEL EDITOR <span>Cascade Basin</span></div>
 <i class="line"></i>${tool('undo', 'undo', 'Undo (Ctrl Z)')}${tool('redo', 'redo', 'Redo (Ctrl Shift Z)')}
 <div id="saved" role="status">Saved locally</div>
 <i class="line"></i>
 <div id="files"><button id="fileMenu" aria-expanded="false">File ▾</button><div hidden>
 <button id="backup">Export layout (.json)</button><button id="openFile">Import layout (.json)</button>
 <button id="portable">Download playable copy</button>
 <button id="resetAll">Restore original level</button></div></div><input id="readFile" type="file" accept=".json" hidden>
 ${tool('apply', 'save', 'Save layout to this browser (Ctrl S)', 'Save layout')}
 ${tool('trial', 'play', 'Save and explore near the selected prop', 'Playtest')}
 </header>
 <aside>
 <section id="inspector">
 <div class="kicker" id="type">Selection</div>
 <div id="emptyPick">Click a prop in the scene or choose one below. Drag it to move it across the ground.</div>
 <div id="properties">
 <div id="picked"><strong></strong>${tool('focusProp', 'locate', 'Frame selection (F)')}</div>
 <div id="family" hidden><button id="goParent"></button><button id="toggleLink"></button></div>
 <div class="kicker">Position · metres</div>
 <div class="row" id="coords"></div>
 <div class="row" id="actions">${tool('spin', 'rotate', 'Rotate 90° (R)', '90°')}${tool('seat', 'down', 'Set base on terrain', 'Ground')}${tool('copy', 'copy', 'Duplicate (Ctrl D)')}${tool('remove', 'remove', 'Remove (Del)')}</div>
 <div id="selectedInfo"><span></span><button id="revert">Reset prop</button></div>
 </div></section>
 <section id="find">
 <div class="kicker">Scene props <span id="total"></span></div>
 <div id="searchline">${icon('search')}<input id="search" type="search" autocomplete="off" placeholder="Find a prop…" aria-label="Find a prop"></div>
 <select id="categories" aria-label="Filter props"></select>
 </section>
 <div id="objects"></div>
 </aside>
 <div id="zonebar">
 <label>${icon('pin')}<select id="zone" aria-label="Jump to area"></select></label>
 <label title="Pick whole buildings, platforms and bridges through loose props"><input id="structurePick" type="checkbox">Structures only</label>
 <label><span>SNAP</span><select id="snap" aria-label="Drag increments"><option value="0">Off</option><option value=".1">0.1 m</option><option value=".5">0.5 m</option><option value="1">1 m</option></select></label>
 <label><select id="heightMode" aria-label="Height while dragging"><option value="terrain">Follow terrain</option><option value="fixed">Keep height</option></select></label>
 </div>
 <svg id="handles" xmlns="http://www.w3.org/2000/svg"></svg>
 <div id="notice" role="status" hidden></div>
 <footer><span><b>Drag prop</b> Move</span><span><b>Right drag</b> Orbit</span><span><b>Drag background</b> Pan</span><span><b>Scroll</b> Zoom</span><span><b>WASD / QE</b> Fly</span><span><b>F</b> Focus</span></footer>`
  document.body.append(el)
  return (id) => (id === 'studio' ? el : el.querySelector('#' + id))
}
