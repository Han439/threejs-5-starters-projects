import * as THREE from "three";
import { GLTFLoader } from "jsm/loaders/GLTFLoader.js";
import { RoundedBoxGeometry } from "jsm/geometries/RoundedBoxGeometry.js";
const sceneMiddle = new THREE.Vector3(0, 0, 0);
// const colorPallete = [0x780000, 0xc1121f, 0xfdf0d5, 0x003049, 0x669bbc];
const colorPallete = [0x0067b1, 0x4e99ce, 0x9bcbeb, 0x55d7e2, 0xffffff, 0x9ca9b2, 0x4e6676, 0xf69230, 0xf5d81f];
// const colorPallete = [0xff6d00, 0xff7900, 0xff8500, 0xff9100, 0xff9e00, 0x240046, 0x3c096c, 0x5a189a, 0x7b2cbf, 0x9d4edd];

 
// geos:
const geometries = [
  new THREE.SphereGeometry(0.65, 32, 32),
  new RoundedBoxGeometry(1.0, 1.0, 1.0, 2, 0.1),
  // new THREE.IcosahedronGeometry(1.0, 0),
  new THREE.TorusGeometry(0.65, 0.3, 16, 64),
  new THREE.TorusKnotGeometry(0.65, 0.25, 128, 32),
  new THREE.TetrahedronGeometry(1.0, 0),
  // new THREE.OctahedronGeometry(1.0, 0),
  // new THREE.DodecahedronGeometry(1.0),
];

const glbLoader = new GLTFLoader();
const glbPaths = ["duck.glb"]; // Add more paths as needed

async function loadGLTFModels() {
  const promises = glbPaths.map((path) =>
    new Promise((resolve, reject) => {
      glbLoader.load(
        `glb/${path}`,
        (gltf) => {
          const model = gltf.scene;
          model.traverse((child) => {
            if (child.isMesh) {
              geometries.push(child.geometry);
            }
          });
          resolve();
        },
        undefined,
        (error) => reject(error)
      );
    })
  );

  try {
    await Promise.all(promises);
    console.log("All GLTF models loaded successfully.");
  } catch (error) {
    console.error("Error loading GLTF models:", error);
  }
}

await loadGLTFModels();
function getGeometry(size) {
  const randomGeo = geometries[Math.floor(Math.random() * geometries.length)];
  const geo = randomGeo.clone();
  geo.scale(size, size, size);
  return geo;
}
    
function getBody(RAPIER, world) {
  const size = 0.5;
  const range = 2;
  const density = size * 1.0;
  const x = Math.random() * range - range * 0.5;
  const y = Math.random() * range - range * 0.5 + 0;
  const z = Math.random() * range - range * 0.5;

  // Adding the physics effects
  let rigidBodyDesc = RAPIER.RigidBodyDesc.dynamic().setTranslation(x, y, z);
  let rigid = world.createRigidBody(rigidBodyDesc);
  let colliderDesc = RAPIER.ColliderDesc.ball(size).setDensity(density);
  world.createCollider(colliderDesc, rigid);

  const geometry = new THREE.IcosahedronGeometry(size, 1);
  const material = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    flatShading: true,
    // wireframe: true,
  });

  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(x, y, z);

  const wireMat = new THREE.MeshBasicMaterial({
    color: 0x999999,
    wireframe: true,
  });
  const wireMesh = new THREE.Mesh(geometry, wireMat);
  wireMesh.scale.setScalar(1.001);
  mesh.add(wireMesh);

  function update() {
    rigid.resetForces(true);
    let {x, y, z} = rigid.translation();
    let pos = new THREE.Vector3(x, y, z);
    let dir = pos.clone().sub(sceneMiddle).normalize();
    rigid.addForce(dir.multiplyScalar(-0.5), true);
    mesh.position.set(x, y, z);
  }

  return { mesh, update };
}

function getMouseBall(RAPIER, world) {
  const mouseSize = 0.25;
  const geometry = new THREE.IcosahedronGeometry(mouseSize, 8);
  const material = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0xffffff,
  });
  const mouseLight = new THREE.PointLight(0xffffff, 2);
  const mouseMesh = new THREE.Mesh(geometry, material);
  mouseMesh.add(mouseLight);

  // Adding the physics effects for the mouse ball
  let bodyDesc = RAPIER.RigidBodyDesc.kinematicPositionBased().setTranslation(0, 0, 0);
  let mouseRigid = world.createRigidBody(bodyDesc);
  let dynamicCollider = RAPIER.ColliderDesc.ball(mouseSize * 3.0);
  world.createCollider(dynamicCollider, mouseRigid);

  function update(mousePos) {
    mouseRigid.setTranslation({ x: mousePos.x * 5, y: mousePos.y * 5, z: mousePos.z });
    let {x, y, z} = mouseRigid.translation();
    mouseMesh.position.set(x, y, z);
  }

  return { mesh: mouseMesh, update };
}

export { getBody, getMouseBall };