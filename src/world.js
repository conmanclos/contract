import * as THREE from 'three';
import { WORLD_ATLAS } from './world-map.js';

const SCALE = 1000;
const CHUNK = 600;
const ACTIVE_RADIUS = 1;
const mat = (color, roughness = .88, metalness = .02) => new THREE.MeshStandardMaterial({ color, roughness, metalness });
const materials = {
  asphalt: mat('#30383d'), line: mat('#d8d0b9'), sidewalk: mat('#a7a49b'),
  glass: new THREE.MeshStandardMaterial({ color:'#52717d', roughness:.24, metalness:.3 }),
  water: new THREE.MeshStandardMaterial({ color:'#477f8a', roughness:.22, metalness:.16 }),
  trunk: mat('#594a3b'), leaf: mat('#536d50'), sand: mat('#c8b58f'),
};
const palette = {
  'vesper-bay': ['#b9b4a7','#8b9698','#d0c7b8','#53616a'],
  'red-mesa': ['#b98e6c','#a8795d','#c4a17b','#74675b'],
  'lakehaven': ['#969b99','#b9b8ad','#78858a','#59676d'],
  'ironwood': ['#888d89','#9b978d','#6e7777','#a6a397'],
  'crown-harbor': ['#9c9d9a','#777f83','#b9b7ae','#59666d'],
  'san-amaro': ['#c0b5a1','#a9aaa1','#8b9995','#d0c1a7'],
};
const rand = (x,z,s=0) => {
  const v = Math.sin(x*127.1 + z*311.7 + s*74.7) * 43758.5453;
  return v - Math.floor(v);
};
const smooth = (a,b,t) => { const x=THREE.MathUtils.clamp((t-a)/(b-a),0,1); return x*x*(3-2*x); };
const cityPoint = city => ({x:city.x*SCALE,z:city.z*SCALE});
function nearestBiome(x,z) {
  let best=WORLD_ATLAS.biomes[0],score=Infinity;
  for(const biome of WORLD_ATLAS.biomes){
    const d=Math.hypot(x-biome.x*SCALE,z-biome.z*SCALE)/biome.radiusKm;
    if(d<score){score=d;best=biome;}
  }
  return best;
}
function nearestCity(x,z) {
  let best=null, distance=Infinity;
  for (const city of WORLD_ATLAS.cities) {
    const p=cityPoint(city), d=Math.hypot(x-p.x,z-p.z);
    if(d<distance){best=city;distance=d;}
  }
  return {city:best,distance};
}
function segmentDistance(x,z,ax,az,bx,bz) {
  const dx=bx-ax,dz=bz-az,t=THREE.MathUtils.clamp(((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz),0,1);
  return Math.hypot(x-(ax+t*dx),z-(az+t*dz));
}
function isWater(x,z) {
  if(x < -29000) return true;
  if(segmentDistance(x,z,-7000,-12000,17000,4000)<155) return true;
  const lake=Math.hypot((x-16000)/7500,(z+19000)/5250)<1;
  const estuary=Math.hypot((x-33000)/3500,(z+2500)/7750)<1;
  const bay=Math.hypot((x-24500)/4250,(z-25500)/4500)<1;
  const inlet=Math.abs(x-27000)<2200 && z>3000 && z<19500;
  return lake||estuary||bay||inlet;
}
function terrainHeight(x,z) {
  if(isWater(x,z)) return -5;
  const {city,distance}=nearestCity(x,z);
  const broad=Math.sin(x*.00019+z*.00011)*23+Math.cos(z*.00023-x*.00008)*17;
  const hills=(Math.sin(x*.0017+z*.0009)*Math.cos(z*.0013-x*.0011))*34;
  const biome=nearestBiome(x,z);
  const desert=biome.id==='high-desert' ? Math.sin(x*.0007+z*.00024)*19+Math.cos(z*.00038)*11 : 0;
  const wetland=biome.id==='subtropical-peninsula' ? Math.sin(x*.00031)*8+Math.cos(z*.00029)*7 : 0;
  const lowland=smooth(0,14000,distance);
  const westernRange=Math.exp(-Math.pow((x+19000)/3800,2))*(190+75*Math.sin(z*.00055));
  const northernRidge=Math.exp(-Math.pow((z+24500)/2600,2))*(105+45*Math.sin(x*.00042));
  return (broad+hills+desert+wetland+westernRange+northernRidge)*lowland;
}
function roadMesh(points,width,y=0.8,material=materials.asphalt) {
  const vertices=[], indices=[];
  for(let i=0;i<points.length;i++){
    const prev=points[Math.max(0,i-1)], next=points[Math.min(points.length-1,i+1)];
    const dx=next.x-prev.x,dz=next.z-prev.z,len=Math.hypot(dx,dz)||1;
    const nx=-dz/len*width/2,nz=dx/len*width/2,p=points[i];
    const py=p.y ?? y;
    vertices.push(p.x+nx,py,p.z+nz,p.x-nx,py,p.z-nz);
    if(i<points.length-1){const a=i*2;indices.push(a,a+1,a+2,a+1,a+3,a+2);}
  }
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
  geometry.setIndex(indices);geometry.computeVertexNormals();
  return new THREE.Mesh(geometry,material);
}
function routePoints(ids) {
  const cities=ids.map(id=>WORLD_ATLAS.cities.find(c=>c.id===id)).filter(Boolean);
  return cities.map(c=>{const p=cityPoint(c);return new THREE.Vector3(p.x,terrainHeight(p.x,p.z)+1,p.z);});
}
function addTree(group,x,z,scale=1) {
  const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.7*scale,.95*scale,7*scale,6),materials.trunk);
  trunk.position.set(x,3.5*scale,z);trunk.castShadow=true;group.add(trunk);
  const crown=new THREE.Mesh(new THREE.ConeGeometry(5*scale,12*scale,7),materials.leaf);
  crown.position.set(x,11*scale,z);crown.castShadow=true;group.add(crown);
}

function addPalm(group,x,z,scale=1) {
  const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.42*scale,.72*scale,10*scale,7),materials.trunk);
  trunk.position.set(x,5*scale,z);trunk.rotation.z=(rand(x,z,31)-.5)*.12;trunk.castShadow=true;group.add(trunk);
  for(let i=0;i<7;i++){
    const angle=i*Math.PI*2/7,leaf=new THREE.Mesh(new THREE.ConeGeometry(1.15*scale,8.5*scale,5),materials.leaf);
    leaf.position.set(x+Math.sin(angle)*3.2*scale,8.8*scale,z+Math.cos(angle)*3.2*scale);
    leaf.rotation.z=Math.cos(angle)*.95;leaf.rotation.x=Math.sin(angle)*.95+Math.PI/2;
    leaf.castShadow=true;group.add(leaf);
  }
}
function addSanAmaroLandmark(group,cx,cz) {
  const owns=(px,pz)=>cx===Math.floor(px/CHUNK)&&cz===Math.floor(pz/CHUNK);
  if(owns(22900,19700)){
    const podium=new THREE.Mesh(new THREE.BoxGeometry(190,5,150),mat('#d6c6a7'));
    podium.position.set(22900,terrainHeight(22900,19700)+2.5,19700);group.add(podium);
    for(let i=0;i<4;i++){
      const tx=22825+(i%2)*150,tz=19635+Math.floor(i/2)*125,h=52+i*13;
      const tower=new THREE.Mesh(new THREE.BoxGeometry(38,h,38),mat(i%2?'#d8c7aa':'#a9c4c3'));
      tower.position.set(tx,terrainHeight(tx,tz)+h/2+5,tz);tower.castShadow=true;group.add(tower);
      const crown=new THREE.Mesh(new THREE.BoxGeometry(42,3,42),mat('#e6d9c2'));
      crown.position.set(tx,tower.position.y+h/2,tz);group.add(crown);
    }
  }
  if(owns(23550,20450)){
    const arena=new THREE.Mesh(new THREE.CylinderGeometry(105,118,22,32,1,true),mat('#d2d0c3'));
    arena.position.set(23550,terrainHeight(23550,20450)+11,20450);arena.castShadow=true;group.add(arena);
    const roof=new THREE.Mesh(new THREE.CylinderGeometry(96,96,5,32),mat('#4b8585'));
    roof.position.set(23550,terrainHeight(23550,20450)+24,20450);group.add(roof);
  }
  if(owns(21800,21100)){
    const pierMat=mat('#b8a78a');
    for(let i=0;i<5;i++){
      const pier=new THREE.Mesh(new THREE.BoxGeometry(18,2,170),pierMat);
      pier.position.set(21680+i*62,terrainHeight(21680+i*62,21100)+1,21100);group.add(pier);
    }
  }
}
function makeChunk(cx,cz) {
  const group=new THREE.Group(), originX=cx*CHUNK,originZ=cz*CHUNK;
  const geometry=new THREE.PlaneGeometry(CHUNK,CHUNK,12,12);
  geometry.rotateX(-Math.PI/2);
  const positions=geometry.attributes.position, colors=[];
  for(let i=0;i<positions.count;i++){
    const x=originX+positions.getX(i),z=originZ+positions.getZ(i);
    positions.setY(i,terrainHeight(x,z));
    const {city,distance}=nearestCity(x,z);
    const biome=nearestBiome(x,z);
    const landColors={
      'pacific-coast':'#748575','coastal-range':'#536b4e','high-desert':'#b69a73',
      'river-plain':'#87936a','great-lakes':'#71836b','atlantic-estuary':'#89927b',
      'subtropical-peninsula':'#718b61'
    };
    let color=new THREE.Color(landColors[biome.id]||'#65765a');
    if(city && distance<city.radiusKm*SCALE*.68)color.lerp(new THREE.Color('#77796d'),.38);
    const variation=(rand(Math.floor(x/80),Math.floor(z/80))-0.5)*.09;
    color.offsetHSL(0,0,variation);colors.push(color.r,color.g,color.b);
  }
  geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));geometry.computeVertexNormals();
  const ground=new THREE.Mesh(geometry,new THREE.MeshStandardMaterial({vertexColors:true,roughness:1}));
  ground.receiveShadow=true;group.add(ground);
  const buildings=[];
  const minX=originX-CHUNK/2,maxX=originX+CHUNK/2,minZ=originZ-CHUNK/2,maxZ=originZ+CHUNK/2;
  const centerX=(minX+maxX)/2,centerZ=(minZ+maxZ)/2;
  const {city,distance}=nearestCity(centerX,centerZ);
  const urban=city && distance<city.radiusKm*SCALE*.72;
  if(urban){
    const spacing=92, startX=Math.floor(minX/spacing)*spacing,startZ=Math.floor(minZ/spacing)*spacing;
    for(let x=startX;x<maxX;x+=spacing)for(let z=startZ;z<maxZ;z+=spacing){
      const bx=x+spacing/2,bz=z+spacing/2;
      if(city.id==='san-amaro' && (Math.hypot(bx-22900,bz-19700)<190 || Math.hypot(bx-23550,bz-20450)<165 || Math.abs(bx-21800)<210 && Math.abs(bz-21100)<240))continue;
      const edge=Math.hypot(bx-city.x*SCALE,bz-city.z*SCALE)/(city.radiusKm*SCALE*.72);
      const density=1-smooth(.62,1.08,edge);
      if(rand(x,z,1)>density*.9)continue;
      const w=24+rand(x,z,2)*36,d=24+rand(x,z,3)*36;
      const districtFactor=1-smooth(.15,.9,edge);
      let h=10+rand(x,z,4)*(city.id==='crown-harbor'?170:city.id==='lakehaven'?105:city.id==='vesper-bay'?90:city.id==='san-amaro'?70:city.id==='red-mesa'?55:60);
      h*=.4+districtFactor*.9;
      if(rand(x,z,5)>.83)h*=1.8;
      const baseY=terrainHeight(bx,bz);
      const colors=palette[city.id],material=mat(colors[Math.floor(rand(x,z,6)*colors.length)]);
      const building=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);
      building.position.set(bx,baseY+h/2,bz);building.castShadow=true;building.receiveShadow=true;group.add(building);
      if(h>28){
        const windows=new THREE.Mesh(new THREE.BoxGeometry(w+.12,.8,d+.12),materials.glass);
        windows.position.set(bx,baseY+h*.68,bz);group.add(windows);
      }
      if(city.id==='san-amaro' && h>18){
        const terrace=new THREE.Mesh(new THREE.BoxGeometry(w+1,.42,d+1),mat('#e2d6c1'));
        terrace.position.set(bx,baseY+h*.46,bz);group.add(terrace);
        const roofDeck=new THREE.Mesh(new THREE.BoxGeometry(w*.72,.35,d*.72),mat('#e6dfcf'));
        roofDeck.position.set(bx,baseY+h+.18,bz);group.add(roofDeck);
      }
      buildings.push({x:bx,z:bz,w,d,h});
      if(rand(x,z,7)>.72){const scale=.75+rand(x,z,8)*.5;if(city.id==='san-amaro')addPalm(group,bx+35,bz+35,scale);else addTree(group,bx+35,bz+35,scale);}
    }
    // A local street grid gives every streamed urban cell a connected street fabric.
    for(let x=Math.floor(minX/spacing)*spacing;x<maxX;x+=spacing){
      const road=new THREE.Mesh(new THREE.PlaneGeometry(13,CHUNK),materials.asphalt);
      road.rotation.x=-Math.PI/2;road.position.set(x,terrainHeight(x,centerZ)+.55,centerZ);group.add(road);
    }
    for(let z=Math.floor(minZ/spacing)*spacing;z<maxZ;z+=spacing){
      const road=new THREE.Mesh(new THREE.PlaneGeometry(CHUNK,13),materials.asphalt);
      road.rotation.x=-Math.PI/2;road.position.set(centerX,terrainHeight(centerX,z)+.55,z);group.add(road);
    }
    if(city.id==='san-amaro')addSanAmaroLandmark(group,cx,cz);
  } else {
    // Rural cells are the majority of the state: forest, scrub, wetland,
    // cultivated land and small service towns between the six urban cores.
    const biome=nearestBiome(centerX,centerZ);
    const treeCount=biome.id==='coastal-range'||biome.id==='great-lakes'?76:
      biome.id==='subtropical-peninsula'?42:biome.id==='high-desert'?9:38;
    for(let i=0;i<treeCount;i++){
      const x=minX+rand(cx,i,11)*CHUNK,z=minZ+rand(cx,i,12)*CHUNK;
      const {city:near,distance:d}=nearestCity(x,z);
      if(near&&d<near.radiusKm*SCALE*.72)continue;
      if(biome.id==='high-desert'){
        const scrub=new THREE.Mesh(new THREE.IcosahedronGeometry(1.2+rand(cx,i,13)*2.2,0),mat('#8d805e'));
        scrub.position.set(x,terrainHeight(x,z)+1,z);scrub.scale.set(1.8,.45,1.2);group.add(scrub);
      }else if(biome.id==='subtropical-peninsula'||biome.id==='atlantic-estuary'){
        addPalm(group,x,z,.7+rand(cx,i,13)*.9);
      }else addTree(group,x,z,.8+rand(cx,i,13)*1.8);
    }
    if((biome.id==='river-plain'||biome.id==='great-lakes'||biome.id==='subtropical-peninsula')&&rand(cx,cz,14)>.28){
      const fx=centerX+(rand(cx,cz,15)-.5)*250,fz=centerZ+(rand(cx,cz,16)-.5)*250;
      const field=new THREE.Mesh(new THREE.BoxGeometry(210,.35,150),mat(biome.id==='subtropical-peninsula'?'#71845a':'#8c9564'));
      field.position.set(fx,terrainHeight(fx,fz)+.08,fz);group.add(field);
      const rowMat=mat('#a5a06c');
      for(let row=-5;row<=5;row++){
        const cropRow=new THREE.Mesh(new THREE.BoxGeometry(190,.22,1.8),rowMat);
        cropRow.position.set(fx,terrainHeight(fx,fz)+.3,fz+row*11);group.add(cropRow);
      }
    }
    if(rand(cx,cz,18)>.89){
      const tx=centerX+(rand(cx,cz,19)-.5)*210,tz=centerZ+(rand(cx,cz,20)-.5)*210;
      for(let n=0;n<7;n++){
        const x=tx+(n%3-1)*42,z=tz+(Math.floor(n/3)-1)*42,h=6+rand(cx,n,21)*7;
        const house=new THREE.Mesh(new THREE.BoxGeometry(23,h,20),mat(biome.id==='high-desert'?'#a98b6c':'#9b927e'));
        house.position.set(x,terrainHeight(x,z)+h/2,z);house.castShadow=true;group.add(house);
      }
    }
    if(rand(cx,cz,14)>.72){
      const x=centerX+(rand(cx,cz,15)-.5)*220,z=centerZ+(rand(cx,cz,16)-.5)*220;
      const h=7+rand(cx,cz,17)*8;
      const farm=new THREE.Mesh(new THREE.BoxGeometry(34,h,28),mat('#8b7963'));
      farm.position.set(x,terrainHeight(x,z)+h/2,z);farm.castShadow=true;group.add(farm);
    }
  }
  return {group,buildings};
}
function addWater(scene) {
  const riverCurve=new THREE.CatmullRomCurve3([new THREE.Vector3(-7000,-2,-12000),new THREE.Vector3(-1000,-2,-8500),new THREE.Vector3(6500,-2,-3500),new THREE.Vector3(17000,-2,4000)]);
  scene.add(roadMesh(riverCurve.getPoints(180),310,-2,materials.water));
  const addPlane=(w,d,x,z,color=materials.water)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,d),color);m.rotation.x=-Math.PI/2;m.position.set(x,-2,z);scene.add(m);};
  // Pacific edge, Great Lake, Crown tidal estuary and Palmetto Bay.
  addPlane(15000,65000,-36500,0);
  addPlane(15000,10500,16000,-19000);
  addPlane(7000,15500,33000,-2500);
  addPlane(8500,9000,24500,25500);
  addPlane(4500,16000,27000,11500);
}
export function createWorld(scene) {
  scene.add(new THREE.HemisphereLight('#dce9ef','#525b4b',1.5));
  const sun=new THREE.DirectionalLight('#fff0d7',2.15);
  sun.position.set(6500,9000,3000);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
  sun.shadow.camera.left=-1400;sun.shadow.camera.right=1400;sun.shadow.camera.top=1400;sun.shadow.camera.bottom=-1400;sun.shadow.camera.far=18000;sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.bias=-.00025;scene.add(sun,sun.target);
  addWater(scene);
  // Intercity highways are continuous splined corridors, independent of streamed city cells.
  const routes=[];
  for(const route of WORLD_ATLAS.routes){
    const points=routePoints(route.connects);
    if(points.length<2)continue;
    const curve=new THREE.CatmullRomCurve3(points);
    const sampled=curve.getPoints(240);
    const mesh=roadMesh(sampled,route.class==='interstate'?34:route.class==='expressway'?27:21,2);
    mesh.frustumCulled=true;scene.add(mesh);routes.push({id:route.id,name:route.name,mesh});
  }
  const chunks=new Map(),buildings=[];
  const spawn=new THREE.Vector3(23000,0,20000);
  const world={
    sun,buildings,spawn,routes,materials,bounds:36000,chunkSize:CHUNK,heightAt:terrainHeight,
    update(position){
      const cx=Math.floor(position.x/CHUNK),cz=Math.floor(position.z/CHUNK);
      const needed=new Set();
      for(let x=cx-ACTIVE_RADIUS;x<=cx+ACTIVE_RADIUS;x++)for(let z=cz-ACTIVE_RADIUS;z<=cz+ACTIVE_RADIUS;z++){
        const key=x+','+z;needed.add(key);
        if(!chunks.has(key)){
          const chunk=makeChunk(x,z);scene.add(chunk.group);chunks.set(key,chunk);
        }
      }
      for(const [key,chunk] of chunks){
        if(!needed.has(key)){scene.remove(chunk.group);chunk.group.traverse(o=>{if(o.geometry)o.geometry.dispose();});chunks.delete(key);}
      }
      buildings.length=0;
      for(const chunk of chunks.values())buildings.push(...chunk.buildings);
    },
  };
  world.update(spawn);
  return world;
}
