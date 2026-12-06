import * as THREE from 'three';

export class Player{
  constructor(scene,camera,profile,world,lookSurface=null){
    this.scene=scene;this.camera=camera;this.profile=profile;this.lookSurface=lookSurface;
    const saved=profile.position||world.spawn.toArray();
    this.position=new THREE.Vector3(...(Math.hypot(saved[0],saved[2])<100?world.spawn.toArray():saved));
    this.position.y=world.heightAt(this.position.x,this.position.z);
    this.velocity=new THREE.Vector3();this.heading=Math.PI;this.speed=0;this.inVehicle=false;
    this.root=new THREE.Group();this.root.position.copy(this.position);scene.add(this.root);
    const skin=new THREE.MeshStandardMaterial({color:profile.skin||'#b78362',roughness:.88});
    const outfit=new THREE.MeshStandardMaterial({color:profile.outfit||'#222b34',roughness:.8});
    const pants=new THREE.MeshStandardMaterial({color:'#22252a',roughness:.9});
    const shoes=new THREE.MeshStandardMaterial({color:'#17191d',roughness:.7});
    this.body=new THREE.Mesh(new THREE.CapsuleGeometry(.42,.82,5,9),outfit);this.body.position.y=1.15;this.body.castShadow=true;this.root.add(this.body);
    this.head=new THREE.Mesh(new THREE.SphereGeometry(.28,12,10),skin);this.head.position.y=2.02;this.head.castShadow=true;this.root.add(this.head);
    this.legs=[];
    for(const s of [-1,1]){
      const leg=new THREE.Mesh(new THREE.CapsuleGeometry(.15,.58,4,7),pants);leg.position.set(s*.19,.43,0);leg.castShadow=true;this.root.add(leg);this.legs.push(leg);
      const shoe=new THREE.Mesh(new THREE.BoxGeometry(.25,.13,.4),shoes);shoe.position.set(s*.19,.1,-.08);this.root.add(shoe);
    }
    this.cameraDistance=8;this.pitch=.10;this.defaultPitch=.10;this.yaw=this.heading;this.cameraAutoFollowRate=3.2;this.cameraPitchReturnRate=3.0;this.cameraRecenterDelay=.65;this.lastLookInputAt=performance.now();
    this.cameraTarget=this.position.clone().add(new THREE.Vector3(0,1.55,0));
    this.camera.position.copy(this.cameraTarget).add(new THREE.Vector3(0,Math.sin(this.pitch)*this.cameraDistance,this.cameraDistance*Math.cos(this.pitch)));
    this.bindMouse();this.updateCamera(1);
  }
  bindMouse(){
    const surface=this.lookSurface;
    if(surface){
      surface.addEventListener('click',()=>{
        if(document.pointerLockElement!==surface&&!document.pointerLockElement)surface.requestPointerLock?.();
      });
    }
    window.addEventListener('mousemove',e=>{
      if(!surface||document.pointerLockElement!==surface)return;
      this.yaw-=e.movementX*.0022;
      this.pitch=THREE.MathUtils.clamp(this.pitch+e.movementY*.0022,-.38,1.05);
      this.lastLookInputAt=performance.now();
    });
    window.addEventListener('wheel',e=>{
      if(document.pointerLockElement!==surface){
        this.cameraDistance=THREE.MathUtils.clamp(this.cameraDistance+Math.sign(e.deltaY)*.8,4.2,13);
      }
    },{passive:true});
  }
  update(dt,keys,vehicles,camera,world){
    const forward=(keys.has('KeyW')||keys.has('ArrowUp')?1:0)-(keys.has('KeyS')||keys.has('ArrowDown')?1:0);
    const side=(keys.has('KeyD')||keys.has('ArrowRight')?1:0)-(keys.has('KeyA')||keys.has('ArrowLeft')?1:0);
    const moving=forward!==0||side!==0;
    // Use the camera's actual world-space basis. This keeps W/S aligned with
    // what is visibly on screen and A/D aligned with screen-left/right.
    const forwardVector=this.camera.getWorldDirection(new THREE.Vector3());
    forwardVector.y=0;
    if(forwardVector.lengthSq()<1e-8)forwardVector.set(-Math.sin(this.yaw),0,Math.cos(this.yaw));
    forwardVector.normalize();
    const rightVector=new THREE.Vector3(1,0,0).applyQuaternion(this.camera.quaternion);
    rightVector.y=0;
    rightVector.normalize();
    const moveDirection=new THREE.Vector3();
    if(moving){
      moveDirection.addScaledVector(forwardVector,forward);
      moveDirection.addScaledVector(rightVector,side).normalize();
    }
    const maxSpeed=keys.has('ShiftLeft')||keys.has('ShiftRight')?9:5.4;
    const targetSpeed=moving?maxSpeed:0;
    this.speed=THREE.MathUtils.damp(this.speed,targetSpeed,moving?10:12,dt);
    const old=this.position.clone();
    if(moving){
      this.position.addScaledVector(moveDirection,this.speed*dt);
      const desiredHeading=Math.atan2(moveDirection.x,moveDirection.z);
      const angleDelta=Math.atan2(Math.sin(desiredHeading-this.heading),Math.cos(desiredHeading-this.heading));
      this.heading+=angleDelta*(1-Math.exp(-10*dt));
    }
    this.position.x=THREE.MathUtils.clamp(this.position.x,-35500,35500);
    this.position.z=THREE.MathUtils.clamp(this.position.z,-27500,27500);
    if(world?.buildings?.some(b=>Math.abs(this.position.x-b.x)<b.w/2+.65&&Math.abs(this.position.z-b.z)<b.d/2+.65)){
      this.position.copy(old);this.speed=0;
    }
    this.position.y=world.heightAt(this.position.x,this.position.z);
    this.root.position.copy(this.position);this.root.rotation.y=this.heading;
    const walkCycle=moving?Math.sin(performance.now()*(this.speed>6?.014:.011))*Math.min(.48,this.speed*.075):0;
    this.legs[0].rotation.x=walkCycle;this.legs[1].rotation.x=-walkCycle;
    // Wait briefly after the last mouse movement before recentering. The
    // return itself stays responsive; the delay is the buffer, not slow easing.
    if(moving&&performance.now()-this.lastLookInputAt>=this.cameraRecenterDelay*1000){
      const yawDelta=Math.atan2(Math.sin(this.heading-this.yaw),Math.cos(this.heading-this.yaw));
      this.yaw+=yawDelta*(1-Math.exp(-this.cameraAutoFollowRate*dt));
      this.pitch=THREE.MathUtils.damp(this.pitch,this.defaultPitch,this.cameraPitchReturnRate,dt);
    }
    this.updateCamera(dt);
  }
  updateCamera(dt){
    const target=this.position.clone().add(new THREE.Vector3(0,1.55,0));
    const horizontal=this.cameraDistance*Math.cos(this.pitch);
    const desired=target.clone().add(new THREE.Vector3(
      Math.sin(this.yaw)*horizontal,
      Math.sin(this.pitch)*this.cameraDistance,
      -Math.cos(this.yaw)*horizontal
    ));
    const follow=1-Math.exp(-8*dt);
    this.cameraTarget.lerp(target,1-Math.exp(-10*dt));
    this.camera.position.lerp(desired,follow);
    this.camera.lookAt(this.cameraTarget);
  }
  hide(value){this.root.visible=!value;}
}
