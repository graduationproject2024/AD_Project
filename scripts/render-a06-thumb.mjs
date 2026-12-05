import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, '..');
const pwPath = 'C:\\Users\\sam20\\FULLSTACK_AI_KITCHEN\\mcp-tools\\node_modules\\playwright-core\\index.mjs';
const { chromium } = await import(pathToFileURL(pwPath).href);

const html = `<!doctype html>
<html>
<body style="margin:0;background:#FFFFFF;overflow:hidden">
<canvas id="c" width="800" height="600"></canvas>
<script type="importmap">
{
  "imports": {
    "three": "/node_modules/three/build/three.module.js",
    "three/addons/": "/node_modules/three/examples/jsm/"
  }
}
</script>
<script type="module">
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const canvas = document.getElementById('c');
const r = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
r.setSize(800, 600);
r.setClearColor(0xffffff, 1);
r.shadowMap.enabled = true;
r.shadowMap.type = THREE.PCFSoftShadowMap;
r.toneMapping = THREE.ACESFilmicToneMapping;
r.toneMappingExposure = 1.15;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0xffffff);
const pm = new THREE.PMREMGenerator(r);
scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.55;

const cam = new THREE.PerspectiveCamera(32, 800 / 600, 0.05, 10);
cam.position.set(0.46, 0.34, 0.48);
cam.lookAt(0, 0.095, 0);

const k = new THREE.DirectionalLight(0xfff9f2, 2.2);
k.position.set(1.2, 2.0, 1.3);
k.castShadow = true;
k.shadow.mapSize.set(1024, 1024);
scene.add(k);
const fill = new THREE.DirectionalLight(0xdce6f0, 0.9);
fill.position.set(-1.5, 1.0, -0.8);
scene.add(fill);

const plane = new THREE.Mesh(new THREE.PlaneGeometry(3, 3), new THREE.ShadowMaterial({ opacity: 0.14 }));
plane.rotation.x = -Math.PI / 2;
plane.receiveShadow = true;
scene.add(plane);

const tl = new THREE.TextureLoader();
const loadTex = (u, srgb) => {
  const t = tl.load(u);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  return t;
};

const mat = new THREE.MeshStandardMaterial({
  map: loadTex('/models/textures/cement-albedo.webp', true),
  normalMap: loadTex('/models/textures/cement-normal.png', false),
  normalScale: new THREE.Vector2(0.75, 0.75),
  roughnessMap: loadTex('/models/textures/cement-roughness.png', false),
  roughness: 0.96,
  aoMap: loadTex('/models/textures/cement-ao.png', false),
  aoMapIntensity: 0.55
});

new GLTFLoader().load('/models/cement-u-plumbing-20x20x40.glb', (g) => {
  g.scene.traverse((o) => {
    if (o.isMesh) {
      o.castShadow = true;
      o.receiveShadow = true;
      if (o.geometry.attributes.uv && !o.geometry.attributes.uv1) {
        o.geometry.setAttribute('uv1', o.geometry.attributes.uv);
      }
      o.material = mat;
    }
  });
  scene.add(g.scene);
  setTimeout(() => {
    r.render(scene, cam);
    window.__DONE = true;
  }, 500);
});
</script>
</body>
</html>`;

const mimes = {
  '.html': 'text/html',
  '.js': 'application/javascript',
  '.mjs': 'application/javascript',
  '.glb': 'model/gltf-binary',
  '.png': 'image/png',
  '.webp': 'image/webp',
};

const srv = http.createServer((req, res) => {
  const reqPath = (req.url || '/').split('?')[0];
  if (reqPath === '/') {
    res.writeHead(200, { 'Content-Type': 'text/html' });
    res.end(html);
    return;
  }
  const fp = reqPath.startsWith('/node_modules/')
    ? path.join(projectRoot, reqPath)
    : path.join(projectRoot, 'public', reqPath);
  if (!fs.existsSync(fp) || !fs.statSync(fp).isFile()) {
    res.writeHead(404);
    res.end();
    return;
  }
  res.writeHead(200, { 'Content-Type': mimes[path.extname(fp)] || 'application/octet-stream' });
  fs.createReadStream(fp).pipe(res);
});

await new Promise((r) => srv.listen(3095, '127.0.0.1', r));
const br = await chromium.launch({
  executablePath: path.join(process.env.LOCALAPPDATA || '', 'ms-playwright', 'chromium-1248', 'chrome-win64', 'chrome.exe'),
  headless: true,
  args: ['--enable-webgl', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
});
const ctx = await br.newContext({ viewport: { width: 800, height: 600 } });
const pg = await ctx.newPage();
await pg.goto('http://127.0.0.1:3095/', { waitUntil: 'load' });
await pg.waitForFunction(() => window.__DONE === true, null, { timeout: 15000 });
const pngTmp = path.join(projectRoot, 'public', 'media', 'products', '_tmp_cement_u.png');
const webpOut = path.join(projectRoot, 'public', 'media', 'products', 'cement-u-plumbing-main.webp');
await pg.screenshot({ path: pngTmp });
await br.close();
srv.close();

execFileSync(
  'C:\\Users\\sam20\\AppData\\Local\\Programs\\Python\\Python310\\python.exe',
  ['-c', `from PIL import Image; import os; Image.open(r'${pngTmp}').save(r'${webpOut}', 'WEBP', quality=90); os.remove(r'${pngTmp}')`]
);
console.log('Generated:', webpOut, fs.statSync(webpOut).size);
