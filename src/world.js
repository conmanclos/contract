import * as THREE from 'three';

const mat = (color, roughness = 0.86, metalness = 0.02) => new THREE.MeshStandardMaterial({ color, roughness, metalness });
const materials = {
  asphalt: mat('#30383d'), sidewalk: mat('#a6a39a'), grass: mat('#596a53'),
  concrete: mat('#b6b4ac'), glass: new THREE.MeshStandardMaterial({ color:'#52717d', roughness:0.22, metalness:0.35 }),
  white: mat('#e4e0d6'), dark: mat('#252d33'), palm: mat('#655343'), leaf: mat('#4d6954'),
  sand: mat('#c8b58f'), water: new THREE.MeshStandardMaterial({ color:'#477f8a', roughness:0.24, metalness:0.2 }),
};
const box = (w,h,d,material,x,y,z,cast=true) => {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w,h,d), material);
  mesh.position.set(x,y,z); mesh.castShadow = cast; mesh.receiveShadow = true; return mesh;
};
function seeded(n) { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }

export function createWorld(scene) {
  scene.add(new THREE.HemisphereLight('#dce9ef', '#525b4b', 1.45));
  const sun = new THREE.DirectionalLight('#fff0d7', 2.2);
  sun.position.set(65, 90, 30); sun.castShadow = true;
  sun.shadow.mapSize.set(2048,2048);
  sun.shadow.camera.left = -115; sun.shadow.camera.right = 115; sun.shadow.camera.top = 115; sun.shadow.camera.bottom = -115;
  sun.shadow.bias = -0.00025; scene.add(sun);

  const ground = new THREE.Mesh(new THREE.PlaneGeometry(520,520), materials.grass);
  ground.rotation.x = -Math.PI/2; ground.position.y = -0.08; ground.receiveShadow = true; scene.add(ground);

  const roadWidth = 15, block = 37, span = 7;
  const roadMat = materials.asphalt;
  for (let i=-span; i<=span; i++) {
    const p = i * block;
    const roadX = new THREE.Mesh(new THREE.PlaneGeometry(roadWidth, 520), roadMat);
    roadX.rotation.x=-Math.PI/2; roadX.position.set(p,0,0); roadX.receiveShadow=true; scene.add(roadX);
    const roadZ = new THREE.Mesh(new THREE.PlaneGeometry(520, roadWidth), roadMat);
    roadZ.rotation.x=-Math.PI/2; roadZ.position.set(0,0,p); roadZ.receiveShadow=true; scene.add(roadZ);
    for (let side of [-1,1]) {
      const lineX = new THREE.Mesh(new THREE.PlaneGeometry(0.18,520), mat('#d6cba7'));
      lineX.rotation.x=-Math.PI/2; lineX.position.set(p + side*5.2,0.012,0); scene.add(lineX);
      const lineZ = new THREE.Mesh(new THREE.PlaneGeometry(520,0.18), mat('#d6cba7'));
      lineZ.rotation.x=-Math.PI/2; lineZ.position.set(0,0.012,p + side*5.2); scene.add(lineZ);
    }
  }

  const districts = [
    {name:'CENTRAL SAN AMARO',x:-2,z:-2,color:'#7f898b',height:42},
    {name:'SOLARA BEACH',x:3,z:2,color:'#d0b99a',height:15},
    {name:'WEST HAVEN',x:-3,z:3,color:'#b7aa94',height:12},
    {name:'LITTLE PALMS',x:1,z:-1,color:'#b7b5aa',height:20},
    {name:'IRONPOINT',x:3,z:-3,color:'#858b88',height:18},
    {name:'NORTHSHORE',x:-1,z:4,color:'#d1c7b6',height:17},
  ];
  const buildings = [];
  let id = 0;
  for (let gx=-span; gx<span; gx++) for (let gz=-span; gz<span; gz++) {
    const cx = (gx + 0.5) * block, cz = (gz + 0.5) * block;
    const dist = Math.hypot(gx, gz);
    const district = districts.reduce((a,b)=>Math.hypot(gx-b.x,gz-b.z)<Math.hypot(gx-a.x,gz-a.z)?b:a);
    const count = dist < 2.5 ? 3 : 2;
    for (let k=0;k<count;k++) {
      const ox = (seeded(id*7+1)-0.5)*17, oz=(seeded(id*7+2)-0.5)*17;
      const w=9+seeded(id*7+3)*8, d=9+seeded(id*7+4)*8;
      const h=5+seeded(id*7+5)*Math.min(district.height, dist<2.7?58:district.height);
      const x=cx+ox,z=cz+oz;
      const base=box(w,h,d,mat(district.color),x,h/2,z); scene.add(base);
      const floors=Math.max(2,Math.floor(h/3.5));
      for(let f=1;f<floors;f++){
        const strip=box(w+0.08,0.12,d+0.08,materials.glass,x,f*3.3,z,false); scene.add(strip);
      }
      if (h>23) {
        const roof=box(w*0.35,1.3,d*0.35,materials.dark,x,h+0.65,z); scene.add(roof);
      }
      buildings.push({x,z,w,d,h});
      id++;
    }
    // A few street-level trees and lamps per block.
    if (seeded(gx*31+gz*17+9)>.18) {
      const tx=cx+12,tz=cz+12;
      const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.28,.42,4,7),materials.palm); trunk.position.set(tx,2,tz); trunk.castShadow=true; scene.add(trunk);
      const crown=new THREE.Group();
      for(let a=0;a<7;a++){
        const frond=new THREE.Mesh(new THREE.ConeGeometry(.55,5,5),materials.leaf);
        frond.rotation.z=Math.PI/2; frond.rotation.y=a*Math.PI*2/7; frond.position.set(Math.cos(a*Math.PI*2/7)*1.5,4.1,Math.sin(a*Math.PI*2/7)*1.5); crown.add(frond);
      }
      crown.position.set(tx,0,tz); scene.add(crown);
    }
  }

  // Waterfront and promenade on the eastern edge.
  const water = new THREE.Mesh(new THREE.PlaneGeometry(150,520),materials.water);
  water.rotation.x=-Math.PI/2; water.position.set(276,-0.04,0); scene.add(water);
  const beach= new THREE.Mesh(new THREE.PlaneGeometry(24,520),materials.sand);
  beach.rotation.x=-Math.PI/2; beach.position.set(188,-0.025,0); scene.add(beach);

  // Street props, lamps, benches, crosswalks and parked cars make the blockout legible.
  for(let i=-6;i<=6;i++){
    for(let side of [-1,1]){
      const x=i*block+side*9.3;
      const pole=box(.16,5.4,.16,materials.dark,x,2.7,15,false); scene.add(pole);
      const arm=box(1.4,.12,.12,materials.dark,x+side*.6,5.25,15,false); scene.add(arm);
      const lamp=new THREE.PointLight('#ffd7a0',.5,13); lamp.position.set(x+side*.6,5.1,15); scene.add(lamp);
    }
  }
  const spawn = new THREE.Vector3(-7,0,9);
  return { sun, buildings, districts, spawn, roadWidth, block, bounds:245, materials };
}
