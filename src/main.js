import * as THREE from 'three';
import { createWorld } from './world.js';
import { Player } from './player.js';
import { VehicleSystem } from './vehicles.js';
import { AmbientNPCs } from './npcs.js';
import { MissionSystem } from './missions.js';
import { SaveGame } from './save.js';
import { GameUI } from './ui.js';
import { WeaponSystem } from './weapons.js';
import './style.css';

const mount=document.querySelector('#game');
const save=new SaveGame();
const quality=save.data.settings?.quality||'high';
const pixelRatio=quality==='low'?1:quality==='medium'?Math.min(window.devicePixelRatio||1,1.35):Math.min(window.devicePixelRatio||1,1.75);
const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
renderer.setPixelRatio(pixelRatio);renderer.setSize(window.innerWidth,window.innerHeight);
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;
mount.appendChild(renderer.domElement);

const scene=new THREE.Scene();
scene.background=new THREE.Color('#9bb9c7');
scene.fog=new THREE.FogExp2('#9bb9c7',.00023);
const camera=new THREE.PerspectiveCamera(65,window.innerWidth/window.innerHeight,.1,6500);
const clock=new THREE.Clock(),profile=save.load(),world=createWorld(scene);
const player=new Player(scene,camera,profile,world,renderer.domElement);
const vehicles=new VehicleSystem(scene,world);
const npcs=new AmbientNPCs(scene,world);
const missions=new MissionSystem(scene,world,save);
const weapons=new WeaponSystem(scene,player,camera,npcs,missions);
const ui=new GameUI({profile,save,missions,player,vehicles,weapons,scene,camera,renderer});
weapons.onChange=()=>ui.updateWeaponHUD(weapons);
weapons.onHit=result=>ui.hitMarker(result);
scene.userData.worldHeightAt=world.heightAt;
let elapsed=0;
const keys=new Set();
let fireHeld=false;
window.addEventListener('keydown',event=>{
  if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Tab'].includes(event.code))event.preventDefault();
  if(event.code==='Tab'&&!event.repeat&&!ui.hasOverlay())ui.showWeaponWheel(weapons);
  if(!event.repeat){
    if(event.code==='KeyP'&&!ui.weaponWheelVisible)ui.togglePhone();
    if(event.code==='KeyM'&&!ui.weaponWheelVisible)ui.toggleMap();
    if(event.code==='KeyJ'&&!ui.weaponWheelVisible)ui.toggleJournal();
    if(event.code==='F4'&&!ui.weaponWheelVisible)ui.toggleCheats();
    if(event.code==='Escape'){if(ui.weaponWheelVisible)ui.hideWeaponWheel(weapons);ui.closeOverlays();}
    if(event.code==='KeyE'&&!ui.weaponWheelVisible)interact();
    if(event.code==='KeyR'&&!ui.hasOverlay()&&!ui.weaponWheelVisible)weapons.beginReload();
    const weaponSlot=event.code==='Digit1'?0:event.code==='Digit2'?1:event.code==='Digit3'?2:-1;
    if(weaponSlot>=0){
      if(ui.weaponWheelVisible){
        ui.weaponWheelSelection=weaponSlot;
        ui.weaponWheel?.querySelectorAll('[data-slot]').forEach(button=>button.classList.toggle('selected',Number(button.dataset.slot)===weaponSlot));
      }else if(!ui.hasOverlay())weapons.select(weaponSlot);
    }
  }
  keys.add(event.code);
});
window.addEventListener('keyup',event=>{
  if(event.code==='Tab')ui.hideWeaponWheel(weapons);
  keys.delete(event.code);
});
window.addEventListener('mousedown',event=>{
  if(event.button===0&&!ui.hasOverlay()&&!ui.weaponWheelVisible&&!vehicles.isDriving()){
    fireHeld=true;weapons.fire();
  }
});
window.addEventListener('mouseup',event=>{if(event.button===0)fireHeld=false;});
window.addEventListener('blur',()=>{keys.clear();fireHeld=false;ui.hideWeaponWheel(weapons);});

function interact(){
  if(ui.hasOverlay())return;
  if(vehicles.isDriving()){vehicles.exit(player);ui.toast('You stepped out of the vehicle');return;}
  const vehicle=vehicles.nearest(player.position,4.2);
  if(vehicle){vehicles.enter(vehicle,player);ui.toast('Vehicle acquired');return;}
  const result=missions.interact(player.position);
  ui.toast(result||'Nothing to interact with nearby');
}
function updateClock(dt){
  elapsed+=dt;
  const day=(9.5+elapsed/150)%24;
  const hours=Math.floor(day).toString().padStart(2,'0');
  const minutes=Math.floor((day%1)*60).toString().padStart(2,'0');
  ui.setClock(hours+':'+minutes);
  const night=day<6||day>19;
  world.sun.intensity=night ? 0.55 : 1;
  world.sun.target.position.copy(player.position);
  world.sun.position.set(player.position.x+Math.cos(day/24*Math.PI*2)*6500,player.position.y+(night?2200:8500),player.position.z+Math.sin(day/24*Math.PI*2)*6000);
  scene.fog.density=night ? 0.00038 : 0.00023;
}
function frame(){
  requestAnimationFrame(frame);
  const dt=Math.min(clock.getDelta(),.04);
  updateClock(dt);
  if(!ui.hasOverlay()&&!ui.weaponWheelVisible){
    if(vehicles.isDriving())vehicles.update(dt,keys,player,camera,world);
    else player.update(dt,keys,vehicles,camera,world);
    world.update(player.position);
    missions.update(dt,player.position);
  }
  npcs.update(dt);
  weapons.update(dt,fireHeld&&!ui.hasOverlay()&&!ui.weaponWheelVisible&&!vehicles.isDriving());
  ui.update(player,vehicles,missions,dt,weapons);
  renderer.render(scene,camera);
}
frame();
window.addEventListener('resize',()=>{
  camera.aspect=window.innerWidth/window.innerHeight;camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth,window.innerHeight);
  const q=save.data.settings?.quality||'high';
  renderer.setPixelRatio(q==='low'?1:q==='medium'?Math.min(window.devicePixelRatio||1,1.35):Math.min(window.devicePixelRatio||1,1.75));
});
window.addEventListener('beforeunload',()=>save.write({...save.data,money:missions.money,notoriety:missions.notoriety,completed:[...missions.completed],position:player.position.toArray()}));
ui.showIntro();
