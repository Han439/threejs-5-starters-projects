import * as THREE from "three";
import { OrbitControls } from 'jsm/controls/OrbitControls.js';

const w = window.innerWidth;
const h = window.innerHeight;
const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x000000, 0.3);
const camera = new THREE.PerspectiveCamera(75, w / h, 0.1, 1000);
camera.position.z = 5;
const renderer = new THREE.WebGLRenderer();
renderer.setSize(w, h);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.outputColorSpace = THREE.SRGBColorSpace;
document.body.appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.03;

// Boilerplate
const geometry = new THREE.BoxGeometry();
const material = new THREE.MeshBasicMaterial({ color: 0x00ff00 });
const cube = new THREE.Mesh(geometry, material);
scene.add(cube);

const hemilight = new THREE.HemisphereLight(0xffffff, 0x000000, 1);
scene.add(hemilight);

// post-processing


// create a line geometry from the spline


// scene.add(line);

// create a tube geometry from the spline

// create edges geometry from the spline



function updateCamera(t) {
  // const time = t * 0.1;
  // const looptime = 10 * 1000;
  // const p = (time % looptime) / looptime;
  // const pos = tubeGeo.parameters.path.getPointAt(p);
  // const lookAt = tubeGeo.parameters.path.getPointAt((p + 0.03) % 1);
  // camera.position.copy(pos);
  // camera.lookAt(lookAt);
}

function animate(t = 0) {
  requestAnimationFrame(animate);

  cube.rotation.x += 0.01;
  cube.rotation.y += 0.01;
  renderer.render(scene, camera);
  controls.update();
  
  // updateCamera(t);
  // composer.render(scene, camera);
  // controls.update();
}
animate();

function handleWindowResize() {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
}
window.addEventListener('resize', handleWindowResize, false);