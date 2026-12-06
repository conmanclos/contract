import * as THREE from 'three';
const OUTFITS=['#3d5159','#8a6c54','#46564a','#7c4945','#a5a19a','#34465d'];
export class AmbientNPCs{
  constructor(scene,world){
    this.people=[];this.clock=0;
    const anchors=world.pedestrianSpawns?.length?world.pedestrianSpawns:[world.spawn];
    for(let i=0;i<anchors.length;i++){
      const anchor=anchors[i],px=anchor.x+(i%3-1)*5,pz=anchor.z+(Math.floor(i/3)%3-1)*6;
      const root=new THREE.Group();root.position.set(px,world.heightAt(px,pz),pz);scene.add(root);
      const color=new THREE.MeshStandardMaterial({color:OUTFITS[i%OUTFITS.length],roughness:.9});
      const skin=new THREE.MeshStandardMaterial({color:['#d2a17e','#956b53','#e0b997'][i%3],roughness:.9});
      const body=new THREE.Mesh(new THREE.CapsuleGeometry(.27,.68,4,7),color);body.position.y=1;body.castShadow=true;root.add(body);
      const head=new THREE.Mesh(new THREE.SphereGeometry(.2,10,8),skin);head.position.y=1.82;head.castShadow=true;root.add(head);
      const a=new THREE.Vector3(px,root.position.y,pz),b=new THREE.Vector3(px,root.position.y,pz+12);
      this.people.push({root,a,b,groundY:root.position.y,direction:1,phase:i*.7});
    }
  }
  update(dt){
    this.clock+=dt;
    for(const person of this.people){
      if(person.alive===false)continue;
      const target=person.direction>0?person.b:person.a,delta=target.clone().sub(person.root.position);delta.y=0;
      if(delta.length()<.6){person.direction*=-1;continue;}
      delta.normalize();person.root.position.addScaledVector(delta,dt*.75);
      person.root.rotation.y=Math.atan2(delta.x,delta.z);
      person.root.position.y=person.groundY+Math.abs(Math.sin(this.clock*4+person.phase))*.035;
    }
  }
}
