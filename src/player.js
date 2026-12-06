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
    this.cameraOffset=new THREE.Vector3(0,4.2,7.2);this.pitch=.16;this.yaw=0;
    this.bindMouse();this.updateCamera(1);
  }
  bindMouse(){
    let down=false,lastX=0,lastY=0;
    window.addEventListener('mousedown',e=>{if(e.button===2){down=true;lastX=e.clientX;lastY=e.clientY;}});
    window.addEventListener('mouseup',()=>down=false);
    window.addEventListener('mousemove',e=>{if(!down)return;this.yaw-=(e.clientX-lastX)*.004;this.pitch=Math.max(-.15,Math.min(.65,this.pitch+(e.clientY-lastY)*.0025));lastX=e.clientX;lastY=e.clientY;});
    window.addEventListener('contextmenu',e=>e.preventDefault());
  }
  update(dt,keys,vehicles,camera,world){
    const forward=(keys.has('KeyW')||keys.has('ArrowUp')?1:0)-(keys.has('KeyS')||keys.has('ArrowDown')?1:0);
    const side=(keys.has('KeyD')||keys.has('ArrowRight')?1:0)-(keys.has('KeyA')||keys.has('ArrowLeft')?1:0);
    const moving=forward!==0||side!==0;
    const targetSpeed=(keys.has('ShiftLeft')?9:5.1)*forward;
    this.speed=THREE.MathUtils.damp(this.speed,targetSpeed,moving?8:10,dt);
    const direction=new THREE.Vector3(Math.sin(this.heading),0,Math.cos(this.heading));
    // Positive side input is D/right; negative side input is A/left.
    const strafe=new THREE.Vector3(-direction.z,0,direction.x);
    const old=this.position.clone();
    this.position.addScaledVector(direction,this.speed*dt);
    this.position.addScaledVector(strafe,side*dt*2.1);
    this.position.x=THREE.MathUtils.clamp(this.position.x,-35500,35500);
    this.position.z=THREE.MathUtils.clamp(this.position.z,-27500,27500);
    if(world?.buildings?.some(b=>Math.abs(this.position.x-b.x)<b.w/2+.65&&Math.abs(this.position.z-b.z)<b.d/2+.65)){this.position.copy(old);this.speed=0;}
    this.position.y=world.heightAt(this.position.x,this.position.z);
    this.root.position.copy(this.position);this.root.rotation.y=this.heading;
    const swing=moving?Math.sin(performance.now()*.012)*.45:0;
    this.legs[0].rotation.x=swing;this.legs[1].rotation.x=-swing;
    this.updateCamera(dt);
  }
  updateCamera(dt){
    const target=this.position.clone().add(new THREE.Vector3(0,1.55,0));
    const yaw=this.heading+this.yaw;
    const desired=target.clone().add(new THREE.Vector3(Math.sin(yaw)*this.cameraOffset.z,this.cameraOffset.y+this.pitch*3,-Math.cos(yaw)*this.cameraOffset.z));
    this.camera.position.lerp(desired,1-Math.exp(-5*dt));this.camera.lookAt(target);
  }
  hide(value){this.root.visible=!value;}
}
