import * as THREE from 'three';

const OUTFITS=['#3d5159','#8a6c54','#46564a','#7c4945','#a5a19a','#34465d'];
export class AmbientNPCs{
  constructor(scene,world){
    this.people=[];this.clock=0;
    const points=[];
    for(let x=-5;x<=5;x++)for(let z=-5;z<=5;z++){
      if((x+z)%2===0)points.push([x*37+9.3, z*37-6]);
    }
    points.filter((_,i)=>i%4===0).slice(0,18).forEach(([x,z],i)=>{
      const root=new THREE.Group();root.position.set(x,0,z);scene.add(root);
      const color=new THREE.MeshStandardMaterial({color:OUTFITS[i%OUTFITS.length],roughness:.9});
      const skin=new THREE.MeshStandardMaterial({color:['#d2a17e','#956b53','#e0b997'][i%3],roughness:.9});
      const body=new THREE.Mesh(new THREE.CapsuleGeometry(.27,.68,4,7),color);body.position.y=1;body.castShadow=true;root.add(body);
      const head=new THREE.Mesh(new THREE.SphereGeometry(.2,10,8),skin);head.position.y=1.82;head.castShadow=true;root.add(head);
      const a=new THREE.Vector3(x,0,z),b=new THREE.Vector3(x,0,z+12);
      this.people.push({root,a,b,t:Math.random(),direction:1,phase:i*.7});
    });
  }
  update(dt){
    this.clock+=dt;
    for(const person of this.people){
      const target=person.direction>0?person.b:person.a;
      const delta=target.clone().sub(person.root.position);delta.y=0;
      if(delta.length()<.6){person.direction*=-1;continue;}
      delta.normalize();person.root.position.addScaledVector(delta,dt*.75);
      person.root.rotation.y=Math.atan2(delta.x,delta.z);
      person.root.position.y=Math.abs(Math.sin(this.clock*4+person.phase))*.035;
    }
  }
}
