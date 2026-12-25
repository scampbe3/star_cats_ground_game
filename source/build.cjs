const fs = require('fs'),
  es = require('esbuild'),
  release = process.argv.includes('--release')
let code = es.buildSync({
  entryPoints: ['game.js'],
  bundle: true,
  minify: release,
  write: false,
  define: { TEST: String(!release) },
  legalComments: 'inline',
}).outputFiles[0].text
if (!release) fs.writeFileSync('bundle.js', code)
else {
  const payload = JSON.stringify(
    [
      'cat-rig.glb',
      'jackal-rig.glb',
      'brute-rig.glb',
      'vex-rig.glb',
      'fighter.glb',
      'grudge-rig.glb',
      'morrow-rig.glb',
      'vandal-rig.glb',
      'gallows-rig.glb',
    ].map((f) => fs.readFileSync(f).toString('base64')),
  )
  let html = fs
    .readFileSync('index.html', 'utf8')
    .replace(
      '<script src="bundle.js"></script>',
      () =>
        '<script>window.payload=' +
        payload +
        '</script><script>' +
        code.replace(/<\/script/gi, '<\\/script') +
        '</script>',
    )
  fs.mkdirSync('../outputs', { recursive: true })
  fs.writeFileSync(
    '../outputs/Star Cats - Relay 07.html',
    html.replace(
      '</head>',
      () => '<!--\n' + fs.readFileSync('node_modules/three/LICENSE', 'utf8') + '\n-->\n</head>',
    ),
  )
  // Resolve relative to the playable file, so both entries use one browser save.
  const editor = 'Star%20Cats%20-%20Relay%2007.html?editor=1'
  fs.writeFileSync(
    '../outputs/Relay 07 - Level Editor.html',
    '<!doctype html><meta charset="utf-8"><title>Relay 07 · Level editor</title><meta http-equiv="refresh" content="0;url=' +
      editor +
      '"><a href="' +
      editor +
      '">Open level editor</a>',
  )
}
