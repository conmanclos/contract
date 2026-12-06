import * as THREE from 'three';
const SAFE={x:23000,z:20000};
const contracts=[
 {id:'SA-001',title:'A Quiet Introduction',client:'THE BROKER',district:'Little Palms',target:'MARCUS VALE',brief:'A first contract has arrived. Find the marked contact in Little Palms and close the job to establish your reputation.',pay:2500,difficulty:'INTRODUCTORY',x:SAFE.x+85,z:SAFE.z-70},
 {id:'SA-002',title:'Loose Ends',client:'PRIVATE CLIENT',district:'Central San Amaro',target:'ELI ROURKE',brief:'A well-connected client needs a sensitive problem resolved. The city is watching; keep your approach measured.',pay:8500,difficulty:'STANDARD',x:SAFE.x-145,z:SAFE.z-185},
 {id:'SA-003',title:'The Long Way Home',client:'THE FIXER',district:'Solara Beach',target:'NADIA CROSS',brief:'A high-value opportunity near the waterfront. Learn the area before committing.',pay:14500,difficulty:'ADVANCED',x:SAFE.x+280,z:SAFE.z+160},
];
const makeMarker=(scene,color)=>{const g=new THREE.Group();const ring=new THREE.Mesh(new THREE.TorusGeometry(2.1,.16,8,36),new THREE.MeshBasicMaterial({color,transparent:true,opacity:.9}));ring.rotation.x=Math.PI/2;ring.position.y=.2;g.add(ring);const beam=new THREE.Mesh(new THREE.CylinderGeometry(.06,.06,8,6),new THREE.MeshBasicMaterial({color,transparent:true,opacity:.28}));beam.position.y=4;g.add(beam);scene.add(g);return g;};
export class MissionSystem{
 constructor(scene,world,save){this.scene=scene;this.world=world;this.save=save;this.money=Number(save.data.money??1500);this.notoriety=Number(save.data.notoriety??0);this.completed=new Set(save.data.completed||[]);this.active=null;this.phase='idle';this.elapsed=0;this.generateAvailable();}
 generateAvailable(){this.available=contracts.filter(c=>!this.completed.has(c.id));}
 accept(id){
  const mission=this.available.find(m=>m.id===id);if(!mission)return false;
  this.active={...mission};this.phase='target';this.targetMarker=makeMarker(this.scene,'#f0c36d');this.targetMarker.position.set(mission.x,this.world.heightAt(mission.x,mission.z),mission.z);
  this.targetActor=this.createTarget(mission);this.safeMarker=makeMarker(this.scene,'#71c9b8');this.safeMarker.position.set(SAFE.x,this.world.heightAt(SAFE.x,SAFE.z),SAFE.z);return true;
 }
 createTarget(mission){
  const actor=new THREE.Group();actor.position.set(mission.x,this.world.heightAt(mission.x,mission.z),mission.z);
  const body=new THREE.Mesh(new THREE.CapsuleGeometry(.38,.78,5,8),new THREE.MeshStandardMaterial({color:'#5a6264',roughness:.82}));body.position.y=1.12;body.castShadow=true;actor.add(body);
  const head=new THREE.Mesh(new THREE.SphereGeometry(.25,12,10),new THREE.MeshStandardMaterial({color:'#bd9275',roughness:.9}));head.position.y=2.02;head.castShadow=true;actor.add(head);
  const coat=new THREE.Mesh(new THREE.BoxGeometry(.72,.52,.25),new THREE.MeshStandardMaterial({color:'#293b46',roughness:.8}));coat.position.set(0,1.25,.02);actor.add(coat);
  this.scene.add(actor);return actor;
 }
 interact(position){
  if(this.phase==='target'&&this.active&&position.distanceTo(new THREE.Vector3(this.active.x,this.world.heightAt(this.active.x,this.active.z),this.active.z))<5){
   this.phase='escape';this.notoriety+=1;this.targetMarker.visible=false;if(this.targetActor)this.targetActor.visible=false;return 'Contract objective resolved. Return to the safehouse.';
  }
  if(this.phase==='escape'&&position.distanceTo(new THREE.Vector3(SAFE.x,this.world.heightAt(SAFE.x,SAFE.z),SAFE.z))<7){
   this.money+=this.active.pay;this.completed.add(this.active.id);this.phase='idle';this.active=null;
   this.targetMarker?.parent?.remove(this.targetMarker);this.safeMarker?.parent?.remove(this.safeMarker);this.targetActor?.parent?.remove(this.targetActor);this.generateAvailable();this.persist();return 'Contract complete. Payment deposited.';
  }
  return null;
 }
 update(dt){this.elapsed+=dt;if(this.targetMarker?.visible)this.targetMarker.rotation.y+=dt*.8;if(this.safeMarker?.visible)this.safeMarker.rotation.y-=dt*.7;if(this.targetActor?.visible)this.targetActor.rotation.y=Math.sin(this.elapsed*.7)*.16;}
 persist(){this.save.write({...this.save.data,money:this.money,notoriety:this.notoriety,completed:[...this.completed]});}
 getObjective(){if(this.phase==='target')return {title:this.active.title,text:'Find '+this.active.target+' · '+this.active.district,pay:this.active.pay};if(this.phase==='escape')return {title:'Leave the area',text:'Return to your safehouse',pay:this.active.pay};return {title:'Free roam',text:'Open your phone to browse available contracts',pay:0};}
 distanceToObjective(position){if(this.phase==='target')return position.distanceTo(new THREE.Vector3(this.active.x,this.world.heightAt(this.active.x,this.active.z),this.active.z));if(this.phase==='escape')return position.distanceTo(new THREE.Vector3(SAFE.x,this.world.heightAt(SAFE.x,SAFE.z),SAFE.z));return null;}
}
