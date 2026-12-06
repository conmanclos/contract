import * as THREE from 'three';

export class Player{
  constructor(scene,camera,profile,world){
    this.scene=scene;this.camera=camera;this.profile=profile;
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
    this.cameraDistance=8;this.pitch=.22;this.yaw=this.heading;
    this.cameraTarget=this.position.clone().add(new THREE.Vector3(0,1.55,0));
    this.camera.position.copy(this.cameraTarget).add(new THREE.Vector3(0,Math.sin(this.pitch)*this.cameraDistance,this.cameraDistance*Math.cos(this.pitch)));
    this.bindMouse();this.updateCamera(1);
  }
  bindMouse(){
    let dragging=false,lastX=0,lastY=0;
    const begin=e=>{if(e.button===0||e.button===1||e.button===2){dragging=true;lastX=e.clientX;lastY=e.clientY;}};
    const end=()=>{dragging=false;};
    window.addEventListener('mousedown',begin);
    window.addEventListener('mouseup',end);
    window.addEventListener('blur',end);
    window.addEventListener('mousemove',e=>{
      if(!dragging)return;
      const dx=e.clientX-lastX,dy=e.clientY-lastY;
      this.yaw-=dx*.006;
      this.pitch=THREE.MathUtils.clamp(this.pitch+dy*.004,-.38,1.05);
      lastX=e.clientX;lastY=e.clientY;
    });
    window.addEventListener('wheel',e=>{
      this.cameraDistance=THREE.MathUtils.clamp(this.cameraDistance+Math.sign(e.deltaY)*.8,4.2,13);
    },{passive:true});
    window.addEventListener('contextmenu',e=>e.preventDefault());
  }
  update(dt,keys,vehicles,camera,world){
    const forward=(keys.has('KeyW')||keys.has('ArrowUp')?1:0)-(keys.has('KeyS')||keys.has('ArrowDown')?1:0);
    const side=(keys.has('KeyD')||keys.has('ArrowRight')?1:0)-(keys.has('KeyA')||keys.has('ArrowLeft')?1:0);
    const inputLength=Math.hypot(forward,side);
    const moving=inputLength>0;
    const cameraYaw=this.yaw;
    // Camera-relative movement: W follows the view direction and D is screen-right.
    const forwardVector=new THREE.Vector3(Math.sin(cameraYaw),0,Math.cos(cameraYaw));
    const rightVector=new THREE.Vector3(-Math.cos(cameraYaw),0,Math.sin(cameraYaw));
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
      // Turn toward travel direction using the shortest angular path.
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
    const walkCycle=moving?Math.sin(performance.now()*(this.speed>6? .014:.011))*Math.min(.48,this.speed*.075):0;
    this.legs[0].rotation.x=walkCycle;this.legs[1].rotation.x=-walkCycle;
    this.updateCamera(dt);
  }
  updateCamera(dt){
    const target=this.position.clone().add(new THREE.Vector3(0,1.55,0));
    const orbitYaw=this.yaw;
    const horizontal=this.cameraDistance*Math.cos(this.pitch);
    const desired=target.clone().add(new THREE.Vector3(
      Math.sin(orbitYaw)*horizontal,
      Math.sin(this.pitch)*this.cameraDistance,
      -Math.cos(orbitYaw)*horizontal
    ));
    const follow=1-Math.exp(-8*dt);
    this.cameraTarget.lerp(target,1-Math.exp(-10*dt));
    this.camera.position.lerp(desired,follow);
    this.camera.lookAt(this.cameraTarget);
  }
  hide(value){this.root.visible=!value;}
}
