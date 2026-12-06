import * as THREE from 'three';

const LOADOUT=[
  {id:'pistol',name:'SERVICE PISTOL',short:'PISTOL',mag:12,reserve:60,rate:.245,spread:.0028,reload:1.25,range:115,recoil:1.0,damage:50},
  {id:'smg',name:'COMPACT SMG',short:'SMG',mag:30,reserve:120,rate:.082,spread:.009,reload:1.55,range:125,recoil:.48,damage:22},
  {id:'shotgun',name:'PUMP SHOTGUN',short:'SHOTGUN',mag:6,reserve:36,rate:.78,spread:.052,pellets:9,reload:2.0,range:52,recoil:1.55,damage:18},
];
const material=(color,roughness=.55,metalness=.2)=>new THREE.MeshStandardMaterial({color,roughness,metalness});
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));

export class WeaponSystem{
  constructor(scene,player,camera,npcs,missions){
    Object.assign(this,{scene,player,camera,npcs,missions});
    this.loadout=LOADOUT.map(w=>({...w,ammo:w.mag}));
    this.selected=0;this.cooldown=0;this.reloading=0;this.reloadElapsed=0;
    this.flashTime=0;this.shotKick=0;this.shotSway=0;this.aimBloom=0;this.hitFlash=0;
    this.raycaster=new THREE.Raycaster();this.center=new THREE.Vector2(0,0);
    this.tracers=[];this.effects=[];this.onChange=null;this.onHit=null;this.audio=null;
    this.weaponRoot=new THREE.Group();this.player.root.add(this.weaponRoot);
    this.buildWeapon();
  }
  get active(){return this.loadout[this.selected];}
  select(index){
    if(index<0||index>=this.loadout.length)return false;
    if(index===this.selected)return true;
    this.selected=index;this.reloading=0;this.reloadElapsed=0;this.buildWeapon();this.onChange?.();return true;
  }
  makeBox(parent,w,h,d,mat,x,y,z){
    const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);
    mesh.position.set(x,y,z);mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);return mesh;
  }
  buildWeapon(){
    this.weaponRoot.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material)for(const m of (Array.isArray(o.material)?o.material:[o.material]))m.dispose();});
    this.weaponRoot.clear();
    this.weaponRoot.position.set(.43,1.12,.34);this.weaponRoot.rotation.set(0,0,0);
    const dark=material('#171e22',.38,.5),steel=material('#596970',.27,.78),edge=material('#87969a',.3,.72);
    const polymer=material('#252d30',.82,.05),rubber=material('#101518',.95),sleeve=material(this.player.profile.outfit||'#222b34',.9),skin=material(this.player.profile.skin||'#b78362',.88);
    // Forearms and hands make the weapon sit in a believable two-handed pose.
    const arm1=new THREE.Mesh(new THREE.CapsuleGeometry(.105,.47,4,7),sleeve);arm1.position.set(-.17,-.24,-.03);arm1.rotation.x=-.82;arm1.rotation.z=-.22;this.weaponRoot.add(arm1);
    const arm2=new THREE.Mesh(new THREE.CapsuleGeometry(.095,.39,4,7),sleeve);arm2.position.set(.12,-.29,.23);arm2.rotation.x=-.98;arm2.rotation.z=.12;this.weaponRoot.add(arm2);
    const hand1=new THREE.Mesh(new THREE.SphereGeometry(.105,9,7),skin);hand1.position.set(-.02,-.075,.19);this.weaponRoot.add(hand1);
    const hand2=new THREE.Mesh(new THREE.SphereGeometry(.09,9,7),skin);hand2.position.set(.09,-.08,.44);this.weaponRoot.add(hand2);
    const add=(...args)=>this.makeBox(this.weaponRoot,...args);
    if(this.active.id==='pistol'){
      add(.19,.15,.43,dark,0,.015,.18);add(.105,.095,.32,steel,0,.04,.52);
      add(.13,.2,.14,polymer,0,-.15,.025);add(.12,.11,.18,rubber,0,-.23,.02);
      add(.035,.025,.075,edge,0,.105,.13);add(.035,.025,.075,edge,0,.105,.39);
      add(.025,.025,.15,dark,0,.105,.52);
      this.muzzleZ=.7;
    }else if(this.active.id==='smg'){
      add(.2,.18,.54,dark,0,.025,.2);add(.12,.1,.49,steel,0,.055,.68);
      add(.13,.25,.14,polymer,0,-.16,.2);add(.12,.3,.14,dark,0,-.19,.39);
      add(.25,.075,.2,dark,0,.16,.18);add(.055,.07,.19,edge,0,.17,.32);
      add(.12,.12,.18,rubber,0,-.04,-.12);this.muzzleZ=1.0;
    }else{
      add(.2,.2,.56,dark,0,.02,.2);add(.095,.09,.75,steel,0,.055,.78);
      add(.2,.17,.32,polymer,0,-.04,.39);add(.13,.25,.2,dark,0,-.16,.35);
      add(.23,.12,.2,rubber,0,-.1,.03);add(.17,.11,.3,polymer,0,.15,.35);
      add(.055,.065,.14,edge,0,.15,.57);this.muzzleZ=1.2;
    }
    const sight= new THREE.Mesh(new THREE.BoxGeometry(.045,.035,.09),edge);sight.position.set(0,.13,.35);this.weaponRoot.add(sight);
    this.muzzle=new THREE.Group();this.muzzle.position.set(0,.035,this.muzzleZ);
    const flash=new THREE.Mesh(new THREE.ConeGeometry(.105,.34,8),new THREE.MeshBasicMaterial({color:'#ffcf72',transparent:true,opacity:.95,depthWrite:false}));
    flash.rotation.x=Math.PI/2;this.muzzle.add(flash);
    const core=new THREE.Mesh(new THREE.SphereGeometry(.075,8,6),new THREE.MeshBasicMaterial({color:'#fff4c6'}));this.muzzle.add(core);
    this.muzzle.visible=false;this.weaponRoot.add(this.muzzle);
    this.weaponRoot.visible=!this.player.inVehicle;
  }
  playShot(){
    try{
      const AudioContext=window.AudioContext||window.webkitAudioContext;
      if(!AudioContext)return;
      this.audio??=new AudioContext();if(this.audio.state==='suspended')this.audio.resume();
      const ctx=this.audio,now=ctx.currentTime;
      const osc=ctx.createOscillator(),gain=ctx.createGain(),filter=ctx.createBiquadFilter();
      osc.type='sawtooth';osc.frequency.setValueAtTime(this.active.id==='shotgun'?105:this.active.id==='smg'?145:180,now);
      osc.frequency.exponentialRampToValueAtTime(42,now+.095);
      filter.type='lowpass';filter.frequency.value=950;
      gain.gain.setValueAtTime(this.active.id==='shotgun'?.22:.12,now);gain.gain.exponentialRampToValueAtTime(.001,now+.12);
      osc.connect(filter);filter.connect(gain);gain.connect(ctx.destination);osc.start(now);osc.stop(now+.13);
      const length=Math.floor(ctx.sampleRate*.075),buffer=ctx.createBuffer(1,length,ctx.sampleRate),data=buffer.getChannelData(0);
      for(let i=0;i<length;i++)data[i]=(Math.random()*2-1)*(1-i/length);
      const noise=ctx.createBufferSource(),ng=ctx.createGain();noise.buffer=buffer;ng.gain.setValueAtTime(this.active.id==='shotgun'?.18:.08,now);ng.gain.exponentialRampToValueAtTime(.001,now+.07);noise.connect(ng);ng.connect(ctx.destination);noise.start(now);
    }catch{}
  }
  getTargets(){
    return this.scene.children.filter(o=>o!==this.player.root&&o!==this.weaponRoot&&!(o instanceof THREE.Line));
  }
  findActor(object){
    let node=object;
    while(node&&node!==this.scene){
      const person=this.npcs.people.find(p=>p.root===node);
      if(person)return {person};
      if(node===this.missions.targetActor)return {mission:true};
      node=node.parent;
    }
    return null;
  }
  fire(){
    if(this.player.inVehicle||this.reloading>0||this.cooldown>0)return false;
    const weapon=this.active;
    if(weapon.ammo<=0){this.beginReload();return false;}
    weapon.ammo--;this.cooldown=weapon.rate;this.flashTime=.052;
    this.shotKick=weapon.recoil;this.shotSway=1;this.aimBloom=Math.min(.035,this.aimBloom+weapon.spread*1.8);
    if(this.muzzle)this.muzzle.visible=true;
    this.playShot();
    const origin=this.camera.getWorldPosition(new THREE.Vector3());
    const direction=this.camera.getWorldDirection(new THREE.Vector3());
    // Apply controlled weapon spread around the camera's forward axis.
    const right=new THREE.Vector3().crossVectors(direction,new THREE.Vector3(0,1,0)).normalize();
    const up=new THREE.Vector3().crossVectors(right,direction).normalize();
    for(let i=0;i<(weapon.pellets||1);i++){
      const spread=weapon.spread+this.aimBloom*.18;
      const shotDirection=direction.clone()
        .addScaledVector(right,(Math.random()-.5)*spread*2)
        .addScaledVector(up,(Math.random()-.5)*spread*2).normalize();
      this.raycaster.set(origin,shotDirection);this.raycaster.far=weapon.range;
      const hit=this.raycaster.intersectObjects(this.getTargets(),true).find(h=>h.object.visible!==false);
      const end=hit?hit.point.clone():origin.clone().addScaledVector(shotDirection,weapon.range);
      if(hit){
        const actor=this.findActor(hit.object);
        if(actor?.person){
          actor.person.health=(actor.person.health??100)-weapon.damage;
          if(actor.person.health<=0){actor.person.alive=false;actor.person.root.visible=false;}
          this.onHit?.({killed:actor.person.alive===false,actor:'person'});
        }else if(actor?.mission&&this.missions.phase==='target'){
          this.missions.phase='escape';this.missions.notoriety+=1;
          if(this.missions.targetMarker)this.missions.targetMarker.visible=false;
          this.missions.targetActor.visible=false;this.onHit?.({killed:true,actor:'target'});
        }else this.onHit?.({world:true});
        this.addImpact(end,shotDirection,actor);
      }
      if(i===0)this.addTracer(origin,end,weapon.id);
    }
    this.onChange?.();return true;
  }
  addTracer(start,end,weapon){
    const geometry=new THREE.BufferGeometry().setFromPoints([start,end]);
    const line=new THREE.Line(geometry,new THREE.LineBasicMaterial({color:weapon==='shotgun'?'#ffd18a':'#d7f4ff',transparent:true,opacity:.92}));
    line.frustumCulled=false;this.scene.add(line);this.tracers.push({line,life:.085,max:.085});
  }
  addImpact(position,direction,actor){
    const group=new THREE.Group();group.position.copy(position);
    group.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,1),direction.clone().negate());
    const isPerson=!!actor;
    const color=isPerson?'#d8a06f':'#e7d6a9';
    const mat=new THREE.MeshBasicMaterial({color,transparent:true,opacity:.95,depthWrite:false});
    const dot=new THREE.Mesh(new THREE.SphereGeometry(isPerson ? .055 : .075,7,6),mat);group.add(dot);
    for(let i=0;i<5;i++){
      const particle=new THREE.Mesh(new THREE.BoxGeometry(.025,.025,.11),new THREE.MeshBasicMaterial({color:'#f8d99b',transparent:true,opacity:.9}));
      particle.position.set((Math.random()-.5)*.2,(Math.random()-.5)*.2,0);particle.rotation.z=Math.random()*Math.PI;group.add(particle);
    }
    this.scene.add(group);this.effects.push({mesh:group,life:.24,velocity:direction.clone().negate().multiplyScalar(.4)});
  }
  beginReload(){
    if(this.reloading>0||this.active.ammo===this.active.mag||this.active.reserve<=0)return;
    this.reloading=this.active.reload;this.reloadElapsed=0;this.onChange?.();
  }
  update(dt,triggerHeld=false){
    this.cooldown=Math.max(0,this.cooldown-dt);
    if(triggerHeld&&this.active.id==='smg')this.fire();
    if(this.reloading>0){
      this.reloadElapsed+=dt;this.reloading=Math.max(0,this.reloading-dt);
      if(this.reloading===0){const count=Math.min(this.active.mag-this.active.ammo,this.active.reserve);this.active.ammo+=count;this.active.reserve-=count;this.reloadElapsed=0;this.onChange?.();}
    }
    this.flashTime=Math.max(0,this.flashTime-dt);if(this.muzzle)this.muzzle.visible=this.flashTime>0;
    this.shotKick=Math.max(0,this.shotKick-dt*8.5);this.shotSway=Math.max(0,this.shotSway-dt*5.5);
    this.aimBloom=Math.max(0,this.aimBloom-dt*.035);
    this.weaponRoot.visible=!this.player.inVehicle;
    const moving=Math.min(1,Math.abs(this.player.speed||0)/8);
    const t=performance.now()*.001;
    const bob=Math.sin(t*9)*.018*moving;
    const reload=this.reloading>0?Math.sin((this.reloadElapsed/this.active.reload)*Math.PI):0;
    this.weaponRoot.position.set(.43+Math.sin(t*4)*.009*moving,1.12+bob-reload*.13-this.shotKick*.025,.34-this.shotKick*.13);
    this.weaponRoot.rotation.set(-this.shotKick*.095+reload*.18+Math.sin(t*9)*.012*moving, -this.player.cameraRig.yaw-this.player.heading, this.shotKick*.035+Math.sin(t*4.5)*.012*moving);
    for(let i=this.tracers.length-1;i>=0;i--){const t=this.tracers[i];t.life-=dt;t.line.material.opacity=Math.max(0,t.life/t.max);if(t.life<=0){this.scene.remove(t.line);t.line.geometry.dispose();t.line.material.dispose();this.tracers.splice(i,1);}}
    for(let i=this.effects.length-1;i>=0;i--){const e=this.effects[i];e.life-=dt;e.mesh.position.addScaledVector(e.velocity,dt);e.mesh.children.forEach(c=>{c.material.opacity=Math.max(0,e.life/.24);});if(e.life<=0){this.scene.remove(e.mesh);e.mesh.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material)o.material.dispose();});this.effects.splice(i,1);}}
  }
  getStatus(){return {name:this.active.name,ammo:this.active.ammo,reserve:this.active.reserve,reloading:this.reloading>0,slot:this.selected+1};}
}
