import * as THREE from 'three';
import { createWorld } from './world.js';
import { Player } from './player.js';
import { VehicleSystem } from './vehicles.js';
import { AmbientNPCs } from './npcs.js';
import { MissionSystem } from './missions.js';
import { SaveGame } from './save.js';
import { GameUI } from './ui.js';
import './style.css';

const mount = document.querySelector('#game');
const save = new SaveGame();
const quality = save.data.settings?.quality || 'high';
const initialPixelRatio = quality === 'low' ? 1 : quality === 'medium' ? Math.min(window.devicePixelRatio || 1, 1.35) : Math.min(window.devicePixelRatio || 1, 1.75);
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(initialPixelRatio);
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
mount.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color('#9bb9c7');
scene.fog = new THREE.FogExp2('#9bb9c7', 0.0026);
const camera = new THREE.PerspectiveCamera(65, window.innerWidth / window.innerHeight, 0.1, 900);
camera.position.set(0, 5, 10);

const clock = new THREE.Clock();
const profile = save.load();
const world = createWorld(scene);
const player = new Player(scene, camera, profile);
const vehicles = new VehicleSystem(scene, world);
const npcs = new AmbientNPCs(scene, world);
const missions = new MissionSystem(scene, world, save);
const ui = new GameUI({ profile, save, missions, player, vehicles, scene, camera, renderer });

let paused = false;
let elapsed = 0;
const keys = new Set();
window.addEventListener('keydown', (event) => {
  if (['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(event.code)) event.preventDefault();
  if (!event.repeat) {
    if (event.code === 'KeyP') ui.togglePhone();
    if (event.code === 'KeyM') ui.toggleMap();
    if (event.code === 'KeyJ') ui.toggleJournal();
    if (event.code === 'Escape') ui.closeOverlays();
    if (event.code === 'KeyE') interact();
  }
  keys.add(event.code);
});
window.addEventListener('keyup', (event) => keys.delete(event.code));
window.addEventListener('blur', () => keys.clear());

function interact() {
  if (ui.hasOverlay()) return;
  if (vehicles.isDriving()) {
    vehicles.exit(player);
    ui.toast('You stepped out of the vehicle');
    return;
  }
  const vehicle = vehicles.nearest(player.position, 4.2);
  if (vehicle) {
    vehicles.enter(vehicle, player);
    ui.toast('Vehicle acquired');
    return;
  }
  const result = missions.interact(player.position);
  if (result) ui.toast(result);
  else ui.toast('Nothing to interact with nearby');
}

function updateClock(dt) {
  elapsed += dt;
  const day = (9.5 + elapsed / 150) % 24;
  const hours = Math.floor(day).toString().padStart(2, '0');
  const minutes = Math.floor((day % 1) * 60).toString().padStart(2, '0');
  ui.setClock(hours + ':' + minutes);
  const night = day < 6 || day > 19;
  const ambient = night ? 0.55 : 1;
  world.sun.intensity = ambient;
  world.sun.position.set(Math.cos(day / 24 * Math.PI * 2) * 80, night ? 22 : 85, Math.sin(day / 24 * Math.PI * 2) * 60);
  scene.fog.density = night ? 0.0038 : 0.0026;
}

function frame() {
  requestAnimationFrame(frame);
  const dt = Math.min(clock.getDelta(), 0.04);
  updateClock(dt);
  npcs.update(dt);
  if (!ui.hasOverlay()) {
    if (vehicles.isDriving()) vehicles.update(dt, keys, player, camera, world);
    else player.update(dt, keys, vehicles, camera, world);
    missions.update(dt, player.position);
  }
  ui.update(player, vehicles, missions, dt);
  renderer.render(scene, camera);
}
frame();

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  const quality = save.data.settings?.quality || 'high';
  renderer.setPixelRatio(quality === 'low' ? 1 : quality === 'medium' ? Math.min(window.devicePixelRatio || 1, 1.35) : Math.min(window.devicePixelRatio || 1, 1.75));
});

window.addEventListener('beforeunload', () => save.write({ ...save.data, money: missions.money, notoriety: missions.notoriety, completed: [...missions.completed], position: player.position.toArray() }));
ui.showIntro();
