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
}
