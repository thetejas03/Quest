import * as THREE from 'three';

const canvas = document.querySelector('#render');
const panel = document.querySelector('#panel');
const status = document.querySelector('#status');
const startButton = document.querySelector('#start');
const resetButton = document.querySelector('#reset');
const hint = document.querySelector('#hint');
const videoL = document.querySelector('#videoL');
const videoR = document.querySelector('#videoR');

const renderer = new THREE.WebGLRenderer({
  canvas,
  alpha: true,
  antialias: true,
  powerPreference: 'high-performance'
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setClearColor(0x000000, 0);
renderer.autoClear = false;
renderer.setScissorTest(true);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(70, (window.innerWidth / 2) / window.innerHeight, 0.05, 100);
camera.position.set(0, 0, 0);

const stereo = new THREE.StereoCamera();
stereo.eyeSep = 0.064;

scene.add(new THREE.HemisphereLight(0xffffff, 0x34445b, 2.0));
const keyLight = new THREE.DirectionalLight(0xffffff, 2.0);
keyLight.position.set(2, 4, 3);
scene.add(keyLight);

const cube = new THREE.Mesh(
  new THREE.BoxGeometry(0.35, 0.35, 0.35),
  new THREE.MeshStandardMaterial({ color: 0x43d9ff, roughness: 0.28, metalness: 0.12 })
);
cube.position.set(0, 0, -2.2);
scene.add(cube);

const edges = new THREE.LineSegments(
  new THREE.EdgesGeometry(new THREE.BoxGeometry(0.36, 0.36, 0.36)),
  new THREE.LineBasicMaterial({ color: 0xffffff })
);
edges.position.copy(cube.position);
scene.add(edges);

const floorGrid = new THREE.GridHelper(8, 16, 0x6c8aa8, 0x34465c);
floorGrid.position.set(0, -1.25, -3);
scene.add(floorGrid);

let cameraStream = null;
let orientationEnabled = false;
let referenceQuaternion = null;
const deviceQuaternion = new THREE.Quaternion();
const euler = new THREE.Euler();
const q1 = new THREE.Quaternion();
const q2 = new THREE.Quaternion();
const zee = new THREE.Vector3(0, 0, 1);
const xAxis = new THREE.Vector3(1, 0, 0);

function onOrientation(event) {
  if (event.alpha == null || event.beta == null || event.gamma == null) return;

  const alpha = THREE.MathUtils.degToRad(event.alpha);
  const beta = THREE.MathUtils.degToRad(event.beta);
  const gamma = THREE.MathUtils.degToRad(event.gamma);
  const screenAngle = THREE.MathUtils.degToRad(
    screen.orientation?.angle ?? window.orientation ?? 0
  );

  euler.set(beta, alpha, -gamma, 'YXZ');
  deviceQuaternion.setFromEuler(euler);
  q1.setFromAxisAngle(zee, -screenAngle);
  q2.setFromAxisAngle(xAxis, -Math.PI / 2);
  deviceQuaternion.multiply(q1).multiply(q2);

  if (!referenceQuaternion) referenceQuaternion = deviceQuaternion.clone().invert();
  camera.quaternion.copy(referenceQuaternion).multiply(deviceQuaternion);
}

function recenter() {
  referenceQuaternion = null;
  status.textContent = 'View reference reset. Keep the phone facing forward for a moment.';
}

async function startExperience() {
  startButton.disabled = true;
  status.textContent = 'Requesting permissions…';

  try {
    // iOS Safari requires this permission request to happen directly after a tap.
    if (typeof DeviceOrientationEvent !== 'undefined' &&
        typeof DeviceOrientationEvent.requestPermission === 'function') {
      const permission = await DeviceOrientationEvent.requestPermission();
      if (permission !== 'granted') throw new Error('Motion permission was not granted.');
    }

    window.addEventListener('deviceorientation', onOrientation, true);
    orientationEnabled = true;

    cameraStream = await navigator.mediaDevices.getUserMedia({
      audio: false,
      video: {
        facingMode: { ideal: 'environment' },
        width: { ideal: 1280 },
        height: { ideal: 720 }
      }
    });

    videoL.srcObject = cameraStream;
    videoR.srcObject = cameraStream;
    await Promise.all([videoL.play(), videoR.play()]);

    panel.hidden = true;
    resetButton.hidden = false;
    hint.hidden = false;
    status.textContent = 'Running';
  } catch (error) {
    console.error(error);
    status.textContent = `${error.name || 'Error'}: ${error.message || error}. Open this page in Safari over HTTPS and allow camera/motion access.`;
    startButton.disabled = false;
  }
}

startButton.addEventListener('click', startExperience);
resetButton.addEventListener('click', recenter);

function resize() {
  renderer.setSize(window.innerWidth, window.innerHeight);
  camera.aspect = (window.innerWidth / 2) / window.innerHeight;
  camera.updateProjectionMatrix();
}
window.addEventListener('resize', resize);
screen.orientation?.addEventListener?.('change', resize);

function animate() {
  requestAnimationFrame(animate);
  cube.rotation.x += 0.004;
  cube.rotation.y += 0.007;
  edges.rotation.copy(cube.rotation);

  const halfWidth = Math.floor(window.innerWidth / 2);
  const height = window.innerHeight;

  renderer.clear();
  stereo.update(camera);

  renderer.setViewport(0, 0, halfWidth, height);
  renderer.setScissor(0, 0, halfWidth, height);
  renderer.render(scene, stereo.cameraL);

  renderer.setViewport(halfWidth, 0, window.innerWidth - halfWidth, height);
  renderer.setScissor(halfWidth, 0, window.innerWidth - halfWidth, height);
  renderer.render(scene, stereo.cameraR);
}
animate();

window.addEventListener('pagehide', () => {
  cameraStream?.getTracks().forEach(track => track.stop());
  if (orientationEnabled) window.removeEventListener('deviceorientation', onOrientation, true);
});
