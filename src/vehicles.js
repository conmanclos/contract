import * as THREE from 'three';
const paint=['#253d50','#a43c35','#d4d0c5','#202326','#8d9a9c','#b18b4f'];

const vehicleSpecs={
 sedan:{body:[2.1,.62,4.1],cabin:[1.72,.68,1.95],wheelbase:1.34,width:.99,color:0},
 sport:{body:[2.05,.48,4.45],cabin:[1.7,.56,1.9],wheelbase:1.48,width:.98,color:1},
 suv:{body:[2.35,.82,4.35],cabin:[1.92,.9,2.25],wheelbase:1.42,width:1.1,color:2},
 van:{body:[2.25,.8,4.7],cabin:[1.98,1.05,2.5],wheelbase:1.52,width:1.04,color:4},
 truck:{body:[2.35,.72,4.5],cabin:[1.9,.9,1.85],wheelbase:1.48,width:1.1,color:5},
};
function makeCar(scene,x,z,index,type='sedan'){
  const spec=vehicleSpecs[type]||vehicleSpecs.sedan;
  const group=new THREE.Group();group.position.set(x,0,z);scene.add(group);
  const color=new THREE.MeshStandardMaterial({color:paint[(index+spec.color)%paint.length],metalness:.62,roughness:.3});
  const glass=new THREE.MeshStandardMaterial({color:'#263d48',metalness:.45,roughness:.18});
  const tire=new THREE.MeshStandardMaterial({color:'#17191a',roughness:.95});
  const body=new THREE.Mesh(new THREE.BoxGeometry(...spec.body),color);body.position.y=.72;body.castShadow=true;group.add(body);
  const cabin=new THREE.Mesh(new THREE.BoxGeometry(...spec.cabin),glass);cabin.position.set(0,1.29,-.18);cabin.castShadow=true;group.add(cabin);
  const wheels=[];
  for(const sx of [-1,1])for(const sz of [-1,1]){const wheel=new THREE.Mesh(new THREE.CylinderGeometry(.38,.38,.24,12),tire);wheel.rotation.z=Math.PI/2;wheel.position.set(sx*spec.width,.42,sz*spec.wheelbase);wheel.castShadow=true;group.add(wheel);wheels.push(wheel);}
  return {group,wheels,speed:0,heading:0,occupied:false,type};
}
export class VehicleSystem{
  constructor(scene,world){
    this.scene=scene;this.world=world;this.cars=[];this.active=null;
    const x=world.spawn.x,z=world.spawn.z;
    const spots=[[0,-60],[0,60],[-92,0],[92,0],[0,152],[0,-152],[-184,0],[184,0],[-92,152],[92,-152]];
    spots.forEach((p,i)=>this.cars.push(makeCar(scene,x+p[0],z+p[1],i)));
    this.cameraTarget=new THREE.Vector3();
    this.effects=document.createElement('div');
    this.effects.className='driving-effects';
    document.body.appendChild(this.effects);
  }

  spawn(type,position,heading=0){
    const forward=new THREE.Vector3(Math.sin(heading),0,Math.cos(heading));
    const point=position.clone().addScaledVector(forward,10);
    point.y=this.world.heightAt(point.x,point.z);
    const car=makeCar(this.scene,point.x,point.z,this.cars.length,type);
    car.group.position.y=point.y;car.heading=heading;car.group.rotation.y=heading;
    this.cars.push(car);
    return car;
  }
  nearest(position,radius=4){let best=null,d=radius;for(const car of this.cars){if(car.occupied)continue;const n=car.group.position.distanceTo(position);if(n<d){d=n;best=car;}}return best;}
  enter(car,player){this.active=car;car.occupied=true;player.hide(true);player.inVehicle=true;}
  exit(player){if(!this.active)return;const car=this.active;this.effects.style.opacity='0';
    const canvas=document.querySelector('#game canvas');if(canvas)canvas.style.filter='';const side=new THREE.Vector3(Math.cos(car.heading),0,-Math.sin(car.heading)).multiplyScalar(2.1);player.position.copy(car.group.position).add(side);player.position.y=this.world.heightAt(player.position.x,player.position.z);player.heading=car.heading;player.root.position.copy(player.position);player.hide(false);player.inVehicle=false;car.occupied=false;this.active=null;}
  isDriving(){return !!this.active;}
  update(dt,keys,player,camera,world){
    const car=this.active;if(!car)return;
    const throttle=keys.has('KeyW')||keys.has('ArrowUp')?1:0;
    const brake=keys.has('KeyS')||keys.has('ArrowDown')?1:0;
    const steerInput=(keys.has('KeyD')||keys.has('ArrowRight')?1:0)-(keys.has('KeyA')||keys.has('ArrowLeft')?1:0);
    const maxForward=16,maxReverse=6;
    if(throttle){
      car.speed=Math.min(maxForward,car.speed+11.5*dt);
    }else if(brake){
      if(car.speed>0)car.speed=Math.max(0,car.speed-21*dt);
      else car.speed=Math.max(-maxReverse,car.speed-7.5*dt);
    }else{
      car.speed=THREE.MathUtils.damp(car.speed,0,2.6,dt);
    }

    // A car cannot yaw while stationary. Steering changes wheel angle; the
    // vehicle's forward speed converts that angle into a gradual turn.
    car.steer=THREE.MathUtils.damp(car.steer||0,steerInput,6.5,dt);
    const speedRatio=Math.min(Math.abs(car.speed)/maxForward,1);
    const steeringAngle=car.steer*.24*(1-speedRatio*.38);
    const wheelbase=2.7;
    if(Math.abs(car.speed)>.18){
      car.heading+=Math.abs(car.speed)/wheelbase*Math.tan(steeringAngle)*dt*Math.sign(car.speed);
    }
    car.group.rotation.y=car.heading;

    const old=car.group.position.clone();
    car.group.position.x+=Math.sin(car.heading)*car.speed*dt;
    car.group.position.z+=Math.cos(car.heading)*car.speed*dt;
    car.group.position.x=THREE.MathUtils.clamp(car.group.position.x,-35500,35500);
    car.group.position.z=THREE.MathUtils.clamp(car.group.position.z,-27500,27500);
    if(world?.buildings?.some(b=>Math.abs(car.group.position.x-b.x)<b.w/2+1.2&&Math.abs(car.group.position.z-b.z)<b.d/2+2.1)){
      car.group.position.copy(old);car.speed=0;
    }
    car.group.position.y=world.heightAt(car.group.position.x,car.group.position.z);
    car.wheels.forEach(w=>w.rotation.x+=car.speed*dt*1.5);
    player.position.copy(car.group.position);
    // Reuse the same mouse-look and follow behavior as walking, without
    // touching the player's movement or character-turning code.
    player.cameraRig.update(dt,car.group.position,car.heading,Math.abs(car.speed)>.15);

    // Subtle body-roll cue under cornering, increasing with speed.
    const targetRoll=THREE.MathUtils.clamp(-car.steer*speedRatio*.075,-.075,.075);
    car.cameraRoll=THREE.MathUtils.damp(car.cameraRoll||0,targetRoll,5.5,dt);
    camera.rotation.z+=car.cameraRoll;

    // Lightweight speed blur and peripheral streaks; fades out when stopped.
    const effects=this.effects;
    if(effects){
      const intensity=THREE.MathUtils.smoothstep(speedRatio,.18,.9);
      effects.style.opacity=String(intensity*.72);
      effects.style.setProperty('--speed-blur',String((intensity*.65).toFixed(3))+'px');
      effects.style.setProperty('--speed-streak',String((intensity*.32).toFixed(3)));
      const canvas=document.querySelector('#game canvas');
      if(canvas)canvas.style.filter=intensity>.02?`blur(${(intensity*.42).toFixed(2)}px)`:'';
    }
  }
  speed(){return this.active?Math.abs(this.active.speed):0;}
}
