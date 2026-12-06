import * as THREE from 'three';
const paint=['#253d50','#a43c35','#d4d0c5','#202326','#8d9a9c','#b18b4f'];
function makeCar(scene,x,z,index){
  const group=new THREE.Group();group.position.set(x,0,z);scene.add(group);
  const color=new THREE.MeshStandardMaterial({color:paint[index%paint.length],metalness:.62,roughness:.3});
  const glass=new THREE.MeshStandardMaterial({color:'#263d48',metalness:.45,roughness:.18});
  const tire=new THREE.MeshStandardMaterial({color:'#17191a',roughness:.95});
  const body=new THREE.Mesh(new THREE.BoxGeometry(2.1,.62,4.1),color);body.position.y=.72;body.castShadow=true;group.add(body);
  const cabin=new THREE.Mesh(new THREE.BoxGeometry(1.72,.68,1.95),glass);cabin.position.set(0,1.29,-.18);cabin.castShadow=true;group.add(cabin);
  const wheels=[];
  for(const sx of [-1,1])for(const sz of [-1,1]){const wheel=new THREE.Mesh(new THREE.CylinderGeometry(.38,.38,.24,12),tire);wheel.rotation.z=Math.PI/2;wheel.position.set(sx*1.02,.42,sz*1.34);wheel.castShadow=true;group.add(wheel);wheels.push(wheel);}
  return {group,wheels,speed:0,heading:0,occupied:false};
}
export class VehicleSystem{
  constructor(scene,world){
    this.scene=scene;this.world=world;this.cars=[];this.active=null;
    const x=world.spawn.x,z=world.spawn.z;
    const spots=[[-37,20],[0,-20],[37,45],[74,-10],[-74,60],[111,-60],[148,90],[-148,-90],[74,-130],[185,20]];
    spots.forEach((p,i)=>this.cars.push(makeCar(scene,x+p[0],z+p[1],i)));
    this.cameraTarget=new THREE.Vector3();
  }
  nearest(position,radius=4){let best=null,d=radius;for(const car of this.cars){if(car.occupied)continue;const n=car.group.position.distanceTo(position);if(n<d){d=n;best=car;}}return best;}
  enter(car,player){this.active=car;car.occupied=true;player.hide(true);player.inVehicle=true;}
  exit(player){if(!this.active)return;const car=this.active;const side=new THREE.Vector3(Math.cos(car.heading),0,-Math.sin(car.heading)).multiplyScalar(2.1);player.position.copy(car.group.position).add(side);player.position.y=this.world.heightAt(player.position.x,player.position.z);player.heading=car.heading;player.root.position.copy(player.position);player.hide(false);player.inVehicle=false;car.occupied=false;this.active=null;}
  isDriving(){return !!this.active;}
  update(dt,keys,player,camera,world){
    const car=this.active;if(!car)return;
    const gas=keys.has('KeyW')||keys.has('ArrowUp')?1:0,brake=keys.has('KeyS')||keys.has('ArrowDown')?1:0;
    const steer=(keys.has('KeyD')||keys.has('ArrowRight')?1:0)-(keys.has('KeyA')||keys.has('ArrowLeft')?1:0);
    car.speed=THREE.MathUtils.damp(car.speed,gas?23:brake?-8:0,gas||brake?2.4:1.3,dt);
    car.heading+=steer*dt*(.8+Math.min(Math.abs(car.speed)/14,1.3))*Math.sign(car.speed||1);
    car.group.rotation.y=car.heading;
    const old=car.group.position.clone();
    car.group.position.x+=Math.sin(car.heading)*car.speed*dt;car.group.position.z+=Math.cos(car.heading)*car.speed*dt;
    car.group.position.x=THREE.MathUtils.clamp(car.group.position.x,-35500,35500);
    car.group.position.z=THREE.MathUtils.clamp(car.group.position.z,-27500,27500);
    if(world?.buildings?.some(b=>Math.abs(car.group.position.x-b.x)<b.w/2+1.2&&Math.abs(car.group.position.z-b.z)<b.d/2+2.1)){car.group.position.copy(old);car.speed=0;}
    car.group.position.y=world.heightAt(car.group.position.x,car.group.position.z);
    car.wheels.forEach(w=>w.rotation.x+=car.speed*dt*1.5);
    player.position.copy(car.group.position);
    const target=car.group.position.clone().add(new THREE.Vector3(0,1.2,0));
    const desired=target.clone().add(new THREE.Vector3(-Math.sin(car.heading)*10,5,-Math.cos(car.heading)*10));
    camera.position.lerp(desired,1-Math.exp(-3.5*dt));camera.lookAt(target);
  }
  speed(){return this.active?Math.abs(this.active.speed):0;}
}
