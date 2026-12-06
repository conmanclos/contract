import * as THREE from 'three';

const LOADOUT=[
  {id:'pistol',name:'SERVICE PISTOL',mag:12,reserve:60,rate:.24,spread:.004,reload:1.15,range:95,recoil:.8},
  {id:'smg',name:'COMPACT SMG',mag:30,reserve:120,rate:.095,spread:.018,reload:1.55,range:110,recoil:.42},
  {id:'shotgun',name:'PUMP SHOTGUN',mag:6,reserve:36,rate:.72,spread:.075,pellets:7,reload:1.9,range:48,recoil:1.3},
];
const mat=(color,roughness=.55,metalness=.2)=>new THREE.MeshStandardMaterial({color,roughness,metalness});
export class WeaponSystem{
  constructor(scene,player,camera,npcs,missions){
    Object.assign(this,{scene,player,camera,npcs,missions});
    this.loadout=LOADOUT.map(w=>({...w,ammo:w.mag}));this.selected=0;this.cooldown=0;this.reloading=0;this.flashTime=0;this.shotKick=0;
    this.raycaster=new THREE.Raycaster();this.center=new THREE.Vector2(0,0);this.tracers=[];this.effects=[];this.onChange=null;
    this.weaponRoot=new THREE.Group();this.player.root.add(this.weaponRoot);this.buildWeapon();
  }
  get active(){return this.loadout[this.selected];}
  select(index){
    if(index<0||index>=this.loadout.length)return false;
    if(index===this.selected)return true;
    this.selected=index;this.reloading=0;this.buildWeapon();this.onChange?.();return true;
  }
  buildWeapon(){
    this.weaponRoot.traverse(object=>{if(object.geometry)object.geometry.dispose();if(object.material){for(const material of Array.isArray(object.material)?object.material:[object.material])material.dispose();}});
    this.weaponRoot.clear();this.weaponRoot.position.set(.43,1.22,.38);this.weaponRoot.rotation.set(0,0,0);
    const dark=mat('#20272b',.42,.42),steel=mat('#68757a',.32,.72),grip=mat('#303b3e',.86,.04),accent=mat('#9ddcff',.3,.25);
    const box=(w,h,d,material,x,y,z)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);m.position.set(x,y,z);m.castShadow=true;this.weaponRoot.add(m);};
    box(.17,.2,.24,grip,0,-.11,-.02);
    if(this.active.id==='pistol'){
      box(.19,.14,.46,dark,0,.015,.16);box(.105,.1,.29,steel,0,.035,.49);box(.13,.19,.12,dark,0,-.14,.02);box(.05,.045,.09,accent,0,.105,.12);
    }else if(this.active.id==='smg'){
      box(.2,.19,.55,dark,0,.02,.2);box(.13,.11,.48,steel,0,.045,.66);box(.12,.22,.2,grip,0,-.16,.18);box(.12,.28,.14,dark,0,-.19,.39);box(.25,.08,.17,dark,0,.15,.15);box(.08,.07,.2,accent,0,.16,.23);
    }else{
      box(.2,.2,.58,dark,0,.02,.19);box(.11,.1,.72,steel,0,.035,.72);box(.17,.18,.28,grip,0,-.13,.03);box(.12,.23,.19,dark,0,-.16,.38);box(.23,.09,.16,dark,0,.15,.2);box(.05,.06,.12,accent,0,.14,.4);
    }
    const muzzle=new THREE.Mesh(new THREE.SphereGeometry(.09,8,6),new THREE.MeshBasicMaterial({color:'#ffd98a',transparent:true,opacity:.95}));
    muzzle.position.set(0,.035,this.active.id==='pistol'?.64:this.active.id==='smg'?.92:1.1);muzzle.visible=false;this.weaponRoot.add(muzzle);this.muzzle=muzzle;
    this.weaponRoot.visible=!this.player.inVehicle;
  }
  fire(){
    if(this.player.inVehicle||this.reloading>0||this.cooldown>0)return false;
    const weapon=this.active;if(weapon.ammo<=0){this.beginReload();return false;}
    weapon.ammo--;this.cooldown=weapon.rate;this.flashTime=.055;this.shotKick=weapon.recoil||1;if(this.muzzle)this.muzzle.visible=true;
    const worldObjects=this.scene.children.filter(object=>object!==this.player.root&&!(object instanceof THREE.Line));
    for(let i=0;i<(weapon.pellets||1);i++){
      this.camera.updateMatrixWorld(true);this.raycaster.setFromCamera(this.center,this.camera);
      const spread=weapon.spread;
      this.raycaster.ray.direction.x+=(Math.random()-.5)*spread;
      this.raycaster.ray.direction.y+=(Math.random()-.5)*spread;
      this.raycaster.ray.direction.z+=(Math.random()-.5)*spread;
      this.raycaster.ray.direction.normalize();
      const hit=this.raycaster.intersectObjects(worldObjects,true).find(h=>h.distance<weapon.range);
      const end=hit?hit.point.clone():this.raycaster.ray.origin.clone().addScaledVector(this.raycaster.ray.direction,weapon.range);
      if(hit){
        let node=hit.object,person=null,isMissionTarget=false;
        while(node&&node!==this.scene){
          person=this.npcs.people.find(p=>p.root===node);
          if(person)break;
          if(node===this.missions.targetActor){isMissionTarget=true;break;}
          node=node.parent;
        }
        if(person){person.alive=false;person.root.visible=false;}
        if(isMissionTarget&&this.missions.phase==='target'){
          this.missions.phase='escape';this.missions.notoriety+=1;
          if(this.missions.targetMarker)this.missions.targetMarker.visible=false;
          this.missions.targetActor.visible=false;
        }
        this.addImpact(end);
      }
      if(i===0)this.addTracer(this.camera.position.clone(),end);
    }
    this.onChange?.();return true;
  }
  addTracer(start,end){
    const geometry=new THREE.BufferGeometry().setFromPoints([start,end]);
    const line=new THREE.Line(geometry,new THREE.LineBasicMaterial({color:'#f4d89b',transparent:true,opacity:.82}));
    this.scene.add(line);this.tracers.push({line,life:.075,max:.075});
  }
  addImpact(position){
    const mesh=new THREE.Mesh(new THREE.SphereGeometry(.13,7,5),new THREE.MeshBasicMaterial({color:'#f4d89b'}));
    mesh.position.copy(position);this.scene.add(mesh);this.effects.push({mesh,life:.16});
  }
  beginReload(){
    if(this.reloading>0||this.active.ammo===this.active.mag||this.active.reserve<=0)return;
    this.reloading=this.active.reload;this.onChange?.();
  }
  update(dt,triggerHeld=false){
    this.cooldown=Math.max(0,this.cooldown-dt);
    if(triggerHeld&&this.active.id==='smg')this.fire();
    if(this.reloading>0){this.reloading=Math.max(0,this.reloading-dt);if(this.reloading===0){const count=Math.min(this.active.mag-this.active.ammo,this.active.reserve);this.active.ammo+=count;this.active.reserve-=count;this.onChange?.();}}
    this.flashTime=Math.max(0,this.flashTime-dt);if(this.muzzle)this.muzzle.visible=this.flashTime>0;
    this.shotKick=Math.max(0,this.shotKick-dt*8);this.weaponRoot.visible=!this.player.inVehicle;
    this.weaponRoot.position.z=.38-this.shotKick*.08;this.weaponRoot.rotation.x=-this.shotKick*.055;
    this.weaponRoot.rotation.y=-this.player.cameraRig.yaw-this.player.heading;
    for(let i=this.tracers.length-1;i>=0;i--){const t=this.tracers[i];t.life-=dt;t.line.material.opacity=Math.max(0,t.life/t.max);if(t.life<=0){this.scene.remove(t.line);t.line.geometry.dispose();t.line.material.dispose();this.tracers.splice(i,1);}}
    for(let i=this.effects.length-1;i>=0;i--){const e=this.effects[i];e.life-=dt;if(e.life<=0){this.scene.remove(e.mesh);e.mesh.geometry.dispose();e.mesh.material.dispose();this.effects.splice(i,1);}}
  }
  getStatus(){return {name:this.active.name,ammo:this.active.ammo,reserve:this.active.reserve,reloading:this.reloading>0,slot:this.selected+1};}
}
