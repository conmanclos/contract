import * as THREE from 'three';
import { WORLD_ATLAS } from './world-map.js';

const SCALE=1000, CHUNK=600, ACTIVE_RADIUS=1;
const DATUM=new THREE.Vector2(WORLD_ATLAS.datum.x*SCALE,WORLD_ATLAS.datum.z*SCALE);
const material=(color,roughness=.9,metalness=.02)=>new THREE.MeshStandardMaterial({color,roughness,metalness});
const M={
  asphalt:material('#292f32',.96), sidewalk:material('#b6b2a7',.95),
  lane:material('#e2d4a7',.82), concrete:material('#a6a49b',.94),
  water:new THREE.MeshStandardMaterial({color:'#397f8b',roughness:.2,metalness:.18}),
  sand:material('#c8b894'), grass:material('#72865d'), park:material('#54734f'),
  trunk:material('#594735'), palm:material('#42634a'),
  glass:new THREE.MeshStandardMaterial({color:'#537581',roughness:.2,metalness:.32}),
  white:material('#d5d0c2'), roof:material('#665b50'),
};
const PALETTES={
  downtown:['#b9b7ad','#8d9997','#c7c2b5','#7e8b8d','#aaa99f'],
  residential:['#c2b7a2','#b4aa96','#d0c5ae','#9c9b8b','#b9b29f'],
  suburban:['#b8b29f','#c7bea9','#a9a18e','#d0c5ae'],
  mixed:['#a8aaa2','#b9b7aa','#8f9996','#c4bcae'],
  industrial:['#888d88','#a39f91','#777f7d','#b3aa99'],
  'art-deco':['#d8c7a9','#c8b69a','#e0d1b5','#a8b8b4'],
  'island-residential':['#c7b99f','#d2c6ae','#aeb29e','#d7c8ac'],
  port:['#8d9693','#9d9f96','#a6a69c','#777f80'],
};
const rand=(x,z,s=0)=>{const v=Math.sin(x*127.1+z*311.7+s*74.7)*43758.5453;return v-Math.floor(v);};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const smooth=(a,b,t)=>{const x=clamp((t-a)/(b-a),0,1);return x*x*(3-2*x);};
const localPoint=(x,z)=>({x:x-DATUM.x,z:z-DATUM.y});
function districtAt(x,z){
  let best=null,score=Infinity;
  for(const d of WORLD_ATLAS.districts){
    const a=-d.angle,dx=x-d.x*SCALE,dz=z-d.z*SCALE;
    const u=(dx*Math.cos(a)-dz*Math.sin(a))/(d.rx*SCALE);
    const v=(dx*Math.sin(a)+dz*Math.cos(a))/(d.rz*SCALE);
    const q=u*u+v*v;
    if(q<score){score=q;best=d;}
  }
  return {district:score<=1?best:null,nearest:best,score};
}
function segmentDistance(x,z,ax,az,bx,bz){
  const dx=bx-ax,dz=bz-az,t=clamp(((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz||1),0,1);
  return Math.hypot(x-(ax+t*dx),z-(az+t*dz));
}
function isWaterLocal(x,z){
  const coast=5650+Math.sin(z*.00075)*230+Math.sin(z*.0019)*95;
  if(x>coast)return true;
  const bay=Math.pow((x-2800)/1250,2)+Math.pow((z+50)/5650,2)<1;
  const marshPool=Math.pow((x+5050)/1150,2)+Math.pow((z-5350)/850,2)<1;
  if(bay||marshPool)return true;
  for(const water of WORLD_ATLAS.water){
    if(water.kind!=='canal'||!water.points)continue;
    for(let i=1;i<water.points.length;i++){
      const a=water.points[i-1],b=water.points[i];
      if(segmentDistance(x,z,a[0]*SCALE,a[1]*SCALE,b[0]*SCALE,b[1]*SCALE)<19)return true;
    }
  }
  return false;
}
function terrainLandHeight(x,z){
  const p=localPoint(x,z);
  const wetland=Math.exp(-(((p.x+5050)/2100)**2+((p.z-5250)/1900)**2));
  const coastalFade=smooth(0,1000,5650-p.x);
  const gentle=Math.sin(p.x*.00048+p.z*.00017)*2.2+Math.cos(p.z*.00036-p.x*.00021)*1.6;
  const neighbourhood=Math.sin(p.x*.0013)*.65+Math.cos(p.z*.0011)*.55;
  return 5.2+gentle*coastalFade+neighbourhood-wetland*3.8;
}
function terrainHeight(x,z){
  const p=localPoint(x,z);
  return isWaterLocal(p.x,p.z)?-4.5:terrainLandHeight(x,z);
}
function roadMesh(points,width,mat,yOffset=.25){
  const vertices=[],indices=[];
  for(let i=0;i<points.length;i++){
    const p=points[i],prev=points[Math.max(0,i-1)],next=points[Math.min(points.length-1,i+1)];
    const dx=next.x-prev.x,dz=next.z-prev.z,len=Math.hypot(dx,dz)||1;
    const nx=-dz/len*width/2,nz=dx/len*width/2,y=(p.y??terrainHeight(p.x,p.z))+yOffset;
    vertices.push(p.x+nx,y,p.z+nz,p.x-nx,y,p.z-nz);
    if(i<points.length-1){const a=i*2;indices.push(a,a+1,a+2,a+1,a+3,a+2);}
  }
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));g.setIndex(indices);g.computeVertexNormals();
  return new THREE.Mesh(g,mat);
}
function segmentIntersection(a,b,c,d){
  const rx=b.x-a.x,rz=b.z-a.z,sx=d.x-c.x,sz=d.z-c.z,den=rx*sz-rz*sx;
  if(Math.abs(den)<1e-5)return null;
  const qx=c.x-a.x,qz=c.z-a.z,t=(qx*sz-qz*sx)/den,u=(qx*rz-qz*rx)/den;
  return t>=0&&t<=1&&u>=0&&u<=1?{x:a.x+t*rx,z:a.z+t*rz,dx:rx,dz:rz}:null;
}
function addCanalBridges(scene,points,width){
  const canals=WORLD_ATLAS.water.filter(w=>w.kind==='canal'&&w.points);
  const placed=[];
  for(let i=1;i<points.length;i++){
    const a=points[i-1],b=points[i];
    for(const canal of canals)for(let j=1;j<canal.points.length;j++){
      const c={x:DATUM.x+canal.points[j-1][0]*SCALE,z:DATUM.y+canal.points[j-1][1]*SCALE};
      const d={x:DATUM.x+canal.points[j][0]*SCALE,z:DATUM.y+canal.points[j][1]*SCALE};
      const hit=segmentIntersection(a,b,c,d);if(!hit)continue;
      if(placed.some(p=>Math.hypot(p.x-hit.x,p.z-hit.z)<45))continue;
      placed.push(hit);
      const length=62,dir=Math.hypot(hit.dx,hit.dz)||1,ux=hit.dx/dir,uz=hit.dz/dir;
      const deck=[];
      for(const t of [-1,-.6,0,.6,1]){
        const x=hit.x+ux*t*length,z=hit.z+uz*t*length;
        const rise=5.8*(1-Math.abs(t));
        deck.push({x,z,y:terrainLandHeight(x,z)+.8+rise*.08});
      }
      scene.add(roadMesh(deck,width+5,M.sidewalk,.12));
      scene.add(roadMesh(deck,width,M.asphalt,.3));
      const rails=new THREE.Group();rails.position.set(hit.x,terrainLandHeight(hit.x,hit.z)+.95,hit.z);
      rails.rotation.y=Math.atan2(ux,uz);
      for(const side of [-1,1]){
        const rail=new THREE.Mesh(new THREE.BoxGeometry(.38,1.05,length*2),M.concrete);
        rail.position.set(side*(width/2+1.4),.55,0);rails.add(rail);
      }
      scene.add(rails);
    }
  }
}
function addRoad(scene,points,width,options={}){
  const sidewalk=roadMesh(points,width+5,M.sidewalk,.12);sidewalk.receiveShadow=true;scene.add(sidewalk);
  const road=roadMesh(points,width,options.material||M.asphalt,options.yOffset??.3);road.receiveShadow=true;scene.add(road);
  if(!options.skipCanalBridges)addCanalBridges(scene,points,width);
  if(options.marking){
    const linePoints=points.map(p=>new THREE.Vector3(p.x,(p.y??terrainHeight(p.x,p.z))+(options.yOffset??.3)+.035,p.z));
    const line=new THREE.Line(new THREE.BufferGeometry().setFromPoints(linePoints),new THREE.LineBasicMaterial({color:'#d8c99c',transparent:true,opacity:.68}));
    scene.add(line);
  }
}
function districtTransform(d,u,v){
  const c=Math.cos(d.angle),s=Math.sin(d.angle);
  return {x:d.x*SCALE+u*c-v*s,z:d.z*SCALE+u*s+v*c};
}
function ellipseRoads(scene,d){
  const rx=d.rx*SCALE,rz=d.rz*SCALE;
  const spacingX=d.blockX+d.streetWidth,spacingZ=d.blockZ+d.streetWidth;
  const organic=d.style==='suburban'||d.style==='island-residential';
  for(let u=-rx+spacingX*.5;u<rx;u+=spacingX){
    const ratio=Math.sqrt(Math.max(0,1-(u/rx)**2)),extent=rz*ratio;
    if(extent<100)continue;
    const pts=[];
    for(let i=0;i<=24;i++){
      const t=i/24*2-1,v=t*extent;
      const bend=organic?Math.sin(t*Math.PI*1.3+u*.001)*36+Math.sin(t*4+u*.0004)*18:Math.sin(t*Math.PI)*7;
      const p=districtTransform(d,u+bend,v);
      pts.push({x:DATUM.x+p.x,y:terrainHeight(DATUM.x+p.x,DATUM.y+p.z),z:DATUM.y+p.z});
    }
    addRoad(scene,pts,d.streetWidth);
  }
  for(let v=-rz+spacingZ*.5;v<rz;v+=spacingZ){
    const ratio=Math.sqrt(Math.max(0,1-(v/rz)**2)),extent=rx*ratio;
    if(extent<100)continue;
    const pts=[];
    for(let i=0;i<=24;i++){
      const t=i/24*2-1,u=t*extent;
      const bend=organic?Math.sin(t*Math.PI*1.2+v*.001)*31+Math.sin(t*3.4+v*.0005)*17:Math.sin(t*Math.PI)*6;
      const p=districtTransform(d,u,v+bend);
      pts.push({x:DATUM.x+p.x,y:terrainHeight(DATUM.x+p.x,DATUM.y+p.z),z:DATUM.y+p.z});
    }
    addRoad(scene,pts,d.streetWidth);
  }
}
function causewayHeight(x,z){
  const p=localPoint(x,z),rz=clamp((p.z+50)/5650,-1,1);
  const half=1250*Math.sqrt(Math.max(0,1-rz*rz));
  const left=2800-half,right=2800+half;
  const distance=p.x<left?left-p.x:p.x>right?p.x-right:0;
  const blend=1-smooth(0,480,distance);
  const ground=terrainHeight(x,z);
  return ground+(8.5-ground)*blend;
}
function addPrimaryRoads(scene){
  for(const road of WORLD_ATLAS.roads){
    const raw=road.points.map(([x,z])=>new THREE.Vector3(DATUM.x+x*SCALE,0,DATUM.y+z*SCALE));
    const curve=new THREE.CatmullRomCurve3(raw,false,'centripetal');
    const pts=curve.getPoints(Math.max(24,road.points.length*18)).map(p=>({
      x:p.x,z:p.z,y:road.bridge?causewayHeight(p.x,p.z):terrainHeight(p.x,p.z)+(road.elevated?7.5:0),
    }));
    addRoad(scene,pts,road.width,{yOffset:(road.bridge||road.elevated)?0.2:0.38,marking:['arterial','boulevard','expressway'].includes(road.class),skipCanalBridges:road.elevated});
    if(road.bridge||road.elevated){
      const supportMat=M.concrete;
      for(let i=5;i<pts.length-2;i+=8){
        const p=pts[i],h=p.y-terrainHeight(p.x,p.z);
        if(h<2)continue;
        const pier=new THREE.Mesh(new THREE.BoxGeometry(2.8,h,3.4),supportMat);
        pier.position.set(p.x,p.y-h/2,p.z);pier.castShadow=true;scene.add(pier);
      }
    }
  }
  for(const d of WORLD_ATLAS.districts)ellipseRoads(scene,d);
}
function addWater(scene){
  const ocean=new THREE.Mesh(new THREE.PlaneGeometry(11000,18000),M.water);
  ocean.rotation.x=-Math.PI/2;ocean.position.set(DATUM.x+11100,-4.7,DATUM.y);scene.add(ocean);
  const bayShape=new THREE.Shape();bayShape.absellipse(0,0,1250,5650,0,Math.PI*2,false,0);
  const bay=new THREE.Mesh(new THREE.ShapeGeometry(bayShape,64),M.water);
  bay.rotation.x=-Math.PI/2;bay.position.set(DATUM.x+2800,-4.45,DATUM.y-50);scene.add(bay);
  const marshShape=new THREE.Shape();marshShape.absellipse(0,0,1150,850,0,Math.PI*2,false,0);
  const marsh=new THREE.Mesh(new THREE.ShapeGeometry(marshShape,48),M.water);
  marsh.rotation.x=-Math.PI/2;marsh.position.set(DATUM.x-5050,-4.4,DATUM.y+5350);scene.add(marsh);
  const beachPoints=[];
  for(let i=0;i<=64;i++){
    const z=-5450+i*(10900/64),x=5480+Math.sin(z*.00072)*75;
    beachPoints.push({x:DATUM.x+x,z:DATUM.y+z,y:terrainHeight(DATUM.x+x,DATUM.y+z)});
  }
  scene.add(roadMesh(beachPoints,155,M.sand,.18));
  for(const feature of WORLD_ATLAS.water.filter(w=>w.kind==='canal')){
    const curve=new THREE.CatmullRomCurve3(feature.points.map(([x,z])=>new THREE.Vector3(DATUM.x+x*SCALE,-3.9,DATUM.y+z*SCALE)));
    scene.add(roadMesh(curve.getPoints(90),34,M.water,0));
  }
}
function addPalm(group,x,z,scale=1){
  const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.38*scale,.62*scale,9*scale,7),M.trunk);
  trunk.position.set(x,4.5*scale,z);trunk.rotation.z=(rand(x,z,31)-.5)*.11;trunk.castShadow=true;group.add(trunk);
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4,leaf=new THREE.Mesh(new THREE.ConeGeometry(1.05*scale,8*scale,5),M.palm);
    leaf.position.set(x+Math.sin(a)*3*scale,8.1*scale,z+Math.cos(a)*3*scale);
    leaf.rotation.z=Math.cos(a)*.9;leaf.rotation.x=Math.sin(a)*.9+Math.PI/2;leaf.castShadow=true;group.add(leaf);
  }
}
function addTree(group,x,z,scale=1){
  const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.35*scale,.55*scale,5*scale,6),M.trunk);
  trunk.position.set(x,2.5*scale,z);group.add(trunk);
  const crown=new THREE.Mesh(new THREE.SphereGeometry(3.3*scale,8,6),M.palm);
  crown.position.set(x,6*scale,z);crown.scale.y=.9;crown.castShadow=true;group.add(crown);
}
function addMass(group,buildings,x,z,w,d,h,style,seed){
  const colors=PALETTES[style]||PALETTES.mixed;
  const color=colors[Math.floor(rand(x,z,seed)*colors.length)];
  const base=terrainHeight(x,z);
  const body=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material(color,.88,style==='downtown'?0.16:0.02));
  body.position.set(x,base+h/2,z);body.castShadow=true;body.receiveShadow=true;group.add(body);
  buildings.push({x,z,w,d,h});
  return {base,body};
}
function addHouse(group,buildings,x,z,seed,large=false){
  const w=(large?19:13)+rand(x,z,seed)*12,d=(large?18:14)+rand(x,z,seed+1)*11,h=5.4+rand(x,z,seed+2)*3.5;
  const {base}=addMass(group,buildings,x,z,w,d,h,large?'island-residential':'residential',seed+3);
  const roofH=2.8+rand(x,z,seed+4)*1.8;
  const roof=new THREE.Mesh(new THREE.ConeGeometry(Math.max(w,d)*.72,roofH,4),M.roof);
  roof.position.set(x,base+h+roofH/2-.15,z);roof.rotation.y=Math.PI/4;roof.castShadow=true;group.add(roof);
  if(rand(x,z,seed+5)>.35){
    const porch=new THREE.Mesh(new THREE.BoxGeometry(w*.62,.5,3.2),M.concrete);
    porch.position.set(x,base+1.2,z+d/2+1.3);group.add(porch);
  }
  if(rand(x,z,seed+6)>.52)addPalm(group,x+w*.75,z+d*.62,.48+rand(x,z,seed+7)*.3);
}
function addDowntownBlock(group,buildings,cx,cz,seed){
  const count=1+Math.floor(rand(cx,cz,seed)*3);
  for(let i=0;i<count;i++){
    const x=cx+(i-(count-1)/2)*38+(rand(cx,i,seed+1)-.5)*12,z=cz+(rand(cx,i,seed+2)-.5)*30;
    const w=25+rand(x,z,seed+3)*24,d=26+rand(x,z,seed+4)*28,h=38+rand(x,z,seed+5)*150;
    const {base}=addMass(group,buildings,x,z,w,d,Math.min(h,120),'downtown',seed+i);
    if(h>78){
      const towerW=w*(.58+rand(x,z,seed+6)*.18),towerD=d*(.58+rand(x,z,seed+7)*.18),towerH=h-Math.min(h,120);
      const tower=new THREE.Mesh(new THREE.BoxGeometry(towerW,towerH,towerD),material('#71858b',.24,.42));
      tower.position.set(x,base+Math.min(h,120)+towerH/2,z);tower.castShadow=true;group.add(tower);
      buildings.push({x,z,w:towerW,d:towerD,h});
      const crown=new THREE.Mesh(new THREE.BoxGeometry(towerW*.76,2,towerD*.76),M.white);
      crown.position.set(x,base+h+1,z);group.add(crown);
    }
    const podium=new THREE.Mesh(new THREE.BoxGeometry(w+9,5,d+8),M.concrete);
    podium.position.set(x,base+2.5,z);group.add(podium);
    if(rand(x,z,seed+8)>.5){
      const awning=new THREE.Mesh(new THREE.BoxGeometry(w*.72,1.1,2.2),material('#b6a17e'));
      awning.position.set(x,base+4.5,z+d/2+1.3);group.add(awning);
    }
  }
}
function addArtDecoBlock(group,buildings,cx,cz,seed){
  const w=25+rand(cx,cz,seed)*24,d=32+rand(cx,cz,seed+1)*26,h=26+rand(cx,cz,seed+2)*52;
  const {base}=addMass(group,buildings,cx,cz,w,d,h,'art-deco',seed);
  const upper=new THREE.Mesh(new THREE.BoxGeometry(w*.68,h*.28,d*.7),material('#e1d2b8'));
  upper.position.set(cx,base+h*.78,cz);upper.castShadow=true;group.add(upper);
  const crown=new THREE.Mesh(new THREE.BoxGeometry(w*.42,2.2,d*.48),M.white);
  crown.position.set(cx,base+h*.93,cz);group.add(crown);
  for(let n=-1;n<=1;n++){
    const fin=new THREE.Mesh(new THREE.BoxGeometry(1.4,h*.72,.8),M.white);
    fin.position.set(cx+n*w*.25,base+h*.55,cz+d/2+.5);group.add(fin);
  }
  buildings.push({x:cx,z:cz,w:w*.68,d:d*.7,h:h*.28});
}
function addIndustrialBlock(group,buildings,cx,cz,seed){
  const w=75+rand(cx,cz,seed)*65,d=55+rand(cx,cz,seed+1)*55,h=9+rand(cx,cz,seed+2)*10;
  const {base}=addMass(group,buildings,cx,cz,w,d,h,'industrial',seed);
  const roof=new THREE.Mesh(new THREE.BoxGeometry(w*.82,.6,d*.78),M.concrete);
  roof.position.set(cx,base+h+.3,cz);group.add(roof);
  for(let i=0;i<3;i++){
    const vent=new THREE.Mesh(new THREE.BoxGeometry(3,2.8,3),M.concrete);
    vent.position.set(cx-w*.28+i*w*.28,base+h+1.7,cz);group.add(vent);
  }
  if(rand(cx,cz,seed+3)>.35){
    for(let i=0;i<4;i++){
      const container=new THREE.Mesh(new THREE.BoxGeometry(12,2.8,2.5),material(i%2?'#8b5144':'#536c75'));
      container.position.set(cx-w*.35+i*14,base+1.4,cz+d*.64);group.add(container);
    }
  }
}
function addBlock(group,buildings,d,u,v,cx,cz,seed){
  const count=d.style==='residential'||d.style==='island-residential'?5+Math.floor(rand(cx,cz,seed)*4):
    d.style==='suburban'?4+Math.floor(rand(cx,cz,seed)*3):
    d.style==='industrial'||d.style==='port'?1:1;
  if(d.style==='downtown'){addDowntownBlock(group,buildings,cx,cz,seed);return;}
  if(d.style==='art-deco'){addArtDecoBlock(group,buildings,cx,cz,seed);return;}
  if(d.style==='industrial'||d.style==='port'){addIndustrialBlock(group,buildings,cx,cz,seed);return;}
  if(d.style==='mixed'){
    const h=18+rand(cx,cz,seed)*36,w=28+rand(cx,cz,seed+1)*24,depth=30+rand(cx,cz,seed+2)*26;
    addMass(group,buildings,cx,cz,w,depth,h,'mixed',seed);
    return;
  }
  for(let i=0;i<count;i++){
    const cols=d.style==='residential'?3:2,rows=Math.ceil(count/cols);
    const ox=(i%cols-(cols-1)/2)*34+(rand(cx,i,seed+1)-.5)*12;
    const oz=(Math.floor(i/cols)-(rows-1)/2)*30+(rand(cx,i,seed+2)-.5)*10;
    addHouse(group,buildings,cx+ox,cz+oz,seed+i,d.style==='island-residential');
  }
}
function nearPrimaryRoad(x,z,buffer=18){
  for(const road of WORLD_ATLAS.roads){
    for(let i=1;i<road.points.length;i++){
      const a=road.points[i-1],b=road.points[i];
      if(segmentDistance(x,z,a[0]*SCALE,a[1]*SCALE,b[0]*SCALE,b[1]*SCALE)<road.width/2+buffer)return true;
    }
  }
  return false;
}
function nearDistrictStreet(d,x,z){
  const dx=x-d.x*SCALE,dz=z-d.z*SCALE,c=Math.cos(d.angle),s=Math.sin(d.angle);
  const u=dx*c+dz*s,v=-dx*s+dz*c,stepX=d.blockX+d.streetWidth,stepZ=d.blockZ+d.streetWidth;
  const mod=(n,m)=>((n%m)+m)%m;
  const du=mod(u+d.rx*SCALE-stepX*.5,stepX),dv=mod(v+d.rz*SCALE-stepZ*.5,stepZ);
  return Math.min(du,stepX-du)<d.streetWidth*.5+7||Math.min(dv,stepZ-dv)<d.streetWidth*.5+7;
}
function inChunk(x,z,cx,cz){
  const ox=cx*CHUNK,oz=cz*CHUNK;
  return x>=ox&&x<ox+CHUNK&&z>=oz&&z<oz+CHUNK;
}
function addPark(group,park,cx,cz){
  const x=DATUM.x+park.x*SCALE,z=DATUM.y+park.z*SCALE;
  if(Math.floor(x/CHUNK)!==cx||Math.floor(z/CHUNK)!==cz)return;
  const g=new THREE.CircleGeometry(1,40);g.rotateX(-Math.PI/2);
  const mesh=new THREE.Mesh(g,park.id==='arrival-square'?M.sidewalk:M.park);mesh.position.set(x,terrainHeight(x,z)+.16,z);mesh.scale.set(park.rx*SCALE,park.rz*SCALE,1);mesh.receiveShadow=true;group.add(mesh);
  if(park.id==='arrival-square')return;
  for(let i=0;i<22;i++){
    const tx=x+(rand(x,i,51)-.5)*park.rx*SCALE*1.7,tz=z+(rand(z,i,52)-.5)*park.rz*SCALE*1.7;
    const q=((tx-x)/(park.rx*SCALE))**2+((tz-z)/(park.rz*SCALE))**2;
    if(q<.78&&!isWaterLocal(tx-DATUM.x,tz-DATUM.y))addPalm(group,tx,tz,.55+rand(tx,tz,53)*.65);
  }
}
function addLandmark(group,buildings,l,cx,cz){
  const x=DATUM.x+l.x*SCALE,z=DATUM.y+l.z*SCALE;
  if(Math.floor(x/CHUNK)!==cx||Math.floor(z/CHUNK)!==cz)return;
  const base=terrainHeight(x,z);
  if(l.kind==='tower'){
    const podium=new THREE.Mesh(new THREE.BoxGeometry(145,22,118),M.concrete);podium.position.set(x,base+11,z);group.add(podium);
    const tower=new THREE.Mesh(new THREE.BoxGeometry(54,225,62),material('#6b858b',.2,.48));tower.position.set(x+8,base+22+112.5,z);tower.castShadow=true;group.add(tower);
    const crown=new THREE.Mesh(new THREE.BoxGeometry(61,8,69),M.white);crown.position.set(x+8,base+246,z);group.add(crown);
    buildings.push({x:x+8,z,w:54,d:62,h:225});
  }else if(l.kind==='stadium'){
    const bowl=new THREE.Mesh(new THREE.CylinderGeometry(115,130,28,48,1,true),M.concrete);bowl.position.set(x,base+14,z);bowl.castShadow=true;group.add(bowl);
    const roof=new THREE.Mesh(new THREE.TorusGeometry(112,5,8,48),M.white);roof.rotation.x=Math.PI/2;roof.position.set(x,base+31,z);group.add(roof);
  }else if(l.kind==='airport'){
    const runway=new THREE.Mesh(new THREE.BoxGeometry(1250,.7,105),M.asphalt);runway.position.set(x,base+.3,z);group.add(runway);
    const terminal=new THREE.Mesh(new THREE.BoxGeometry(260,18,70),M.white);terminal.position.set(x+120,base+9,z+145);terminal.castShadow=true;group.add(terminal);
    for(let i=0;i<5;i++){const hangar=new THREE.Mesh(new THREE.BoxGeometry(72,18,48),M.concrete);hangar.position.set(x-220+i*92,base+9,z-150);group.add(hangar);}
  }else if(l.kind==='port'){
    const terminal=new THREE.Mesh(new THREE.BoxGeometry(230,24,115),M.white);terminal.position.set(x,base+12,z);terminal.castShadow=true;group.add(terminal);
    for(let i=0;i<4;i++){
      const crane=new THREE.Group();crane.position.set(x-95+i*62,base+5,z+105);
      const mast=new THREE.Mesh(new THREE.BoxGeometry(3,72,3),material('#b77e4b'));mast.position.y=36;crane.add(mast);
      const boom=new THREE.Mesh(new THREE.BoxGeometry(4,3,58),material('#b77e4b'));boom.position.set(0,70,27);crane.add(boom);group.add(crane);
    }
  }else if(l.kind==='hotel'){
    for(let i=0;i<3;i++){
      const w=66-i*12,h=44+i*12,d=80-i*18;
      const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material(i%2?'#d5c6ac':'#a9b8b1'));
      b.position.set(x+i*15,base+h/2+i*12,z);b.castShadow=true;group.add(b);buildings.push({x:x+i*15,z,w,d,h});
    }
  }else if(l.kind==='marina'){
    for(let i=0;i<7;i++){
      const dock=new THREE.Mesh(new THREE.BoxGeometry(15,1.5,155),M.sand);
      dock.position.set(x-105+i*34,base+.7,z+75);group.add(dock);
      const pierHouse=new THREE.Mesh(new THREE.BoxGeometry(18,5,24),M.white);
      pierHouse.position.set(x-105+i*34,base+3.2,z+10);group.add(pierHouse);
    }
  }
}
function makeChunk(cx,cz){
  const group=new THREE.Group(),originX=cx*CHUNK,originZ=cz*CHUNK;
  const geometry=new THREE.PlaneGeometry(CHUNK,CHUNK,20,20);geometry.rotateX(-Math.PI/2);
  const positions=geometry.attributes.position,colors=[];
  for(let i=0;i<positions.count;i++){
    const x=originX+CHUNK/2+positions.getX(i),z=originZ+CHUNK/2+positions.getZ(i);
    positions.setY(i,terrainHeight(x,z));
    const p=localPoint(x,z),{district,nearest,score}=districtAt(p.x,p.z);
    const land=district?district.color:score<1.7?'#87977b':'#72866f';
    const color=new THREE.Color(isWaterLocal(p.x,p.z)?'#397f8b':land);
    color.offsetHSL(0,0,(rand(Math.floor(x/35),Math.floor(z/35),4)-.5)*.045);
    colors.push(color.r,color.g,color.b);
  }
  geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));geometry.computeVertexNormals();
  const ground=new THREE.Mesh(geometry,new THREE.MeshStandardMaterial({vertexColors:true,roughness:1}));
  ground.position.set(originX+CHUNK/2,0,originZ+CHUNK/2);ground.receiveShadow=true;group.add(ground);
  const buildings=[];
  for(const d of WORLD_ATLAS.districts){
    const stepX=d.blockX+d.streetWidth,stepZ=d.blockZ+d.streetWidth;
    const rx=d.rx*SCALE,rz=d.rz*SCALE;
    const startU=-rx+stepX,startV=-rz+stepZ;
    for(let u=startU;u<rx;u+=stepX)for(let v=startV;v<rz;v+=stepZ){
      const p=districtTransform(d,u,v),dx=p.x-DATUM.x,dz=p.z-DATUM.y;
      if((u/rx)**2+(v/rz)**2>.82)continue;
      const wx=DATUM.x+p.x,wz=DATUM.y+p.z;
      if(!inChunk(wx,wz,cx,cz)||isWaterLocal(dx,dz))continue;
      // Keep the arrival square, civic landmarks and park footprints open;
      // the city should read as a planned place, not buildings on every tile.
      if(Math.hypot(dx,dz)<145)continue;
      const landmarkClearance=WORLD_ATLAS.landmarks.some(l=>{
        const radius=l.kind==='airport'?760:l.kind==='stadium'?235:l.kind==='port'?260:l.kind==='marina'?185:l.kind==='hotel'?125:145;
        return Math.hypot(dx-l.x*SCALE,dz-l.z*SCALE)<radius;
      });
      if(landmarkClearance)continue;
      const inPark=WORLD_ATLAS.parks.some(park=>((dx-park.x*SCALE)/(park.rx*SCALE))**2+((dz-park.z*SCALE)/(park.rz*SCALE))**2<1);
      if(inPark)continue;
      const density=d.density*(.83+rand(wx,wz,5)*.3);
      if(rand(wx,wz,6)>density)continue;
      addBlock(group,buildings,d,u,v,wx,wz,Math.floor(rand(wx,wz,7)*10000));
    }
  }
  for(const park of WORLD_ATLAS.parks)addPark(group,park,cx,cz);
  for(const landmark of WORLD_ATLAS.landmarks)addLandmark(group,buildings,landmark,cx,cz);
  // Street trees and palms are placed in verges and yards, not in a repetitive
  // every-lot pattern. The distribution is deterministic across streamed cells.
  for(let i=0;i<34;i++){
    const x=originX+rand(cx,i,71)*CHUNK,z=originZ+rand(cx,i,72)*CHUNK;
    const p=localPoint(x,z),{district}=districtAt(p.x,p.z);
    if(isWaterLocal(p.x,p.z)||nearPrimaryRoad(p.x,p.z,22))continue;
    if(district&&nearDistrictStreet(district,p.x,p.z))continue;
    const scale=.55+rand(x,z,74)*.55;
    if(!district){
      const marsh=((p.x+5050)/2200)**2+((p.z-5250)/1900)**2;
      if(marsh<1.35&&rand(x,z,73)>.2)addPalm(group,x,z,.65+scale*.45);
      continue;
    }
    if(rand(x,z,73)>.48)continue;
    if(district.id==='solara-beach'||district.id==='palmetto-keys'||district.id==='little-palms')addPalm(group,x,z,scale);
    else addTree(group,x,z,scale);
  }
  return {group,buildings};
}
export function createWorld(scene){
  scene.add(new THREE.HemisphereLight('#dcebf0','#53634f',1.55));
  const sun=new THREE.DirectionalLight('#fff0d8',2.1);
  sun.position.set(DATUM.x+4200,8500,DATUM.y-3200);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
  sun.shadow.camera.left=-1700;sun.shadow.camera.right=1700;sun.shadow.camera.top=1700;sun.shadow.camera.bottom=-1700;sun.shadow.camera.far=12000;sun.shadow.camera.updateProjectionMatrix();sun.shadow.bias=-.00025;
  scene.add(sun,sun.target);
  addWater(scene);
  addPrimaryRoads(scene);
  const chunks=new Map(),buildings=[];
  const spawn=new THREE.Vector3(DATUM.x,0,DATUM.y);
  spawn.y=terrainHeight(spawn.x,spawn.z);
  const world={
    sun,buildings,spawn,routes:WORLD_ATLAS.roads,bounds:7200,chunkSize:CHUNK,heightAt:terrainHeight,
    map:WORLD_ATLAS,
    pedestrianSpawns:[
      [-80,-35],[95,-60],[-240,110],[260,85],[-330,-180],[360,-220],
      [-1850,1320],[-2100,1450],[-1680,1110],[-3450,220],[-3650,80],
      [-150,-3250],[280,-3400],[500,-3000],[4700,-800],[4800,250],[4450,900],
      [-3700,3100],[-3900,3300],[-3100,3550],
    ].map(([x,z])=>{
      const wx=DATUM.x+x,wz=DATUM.y+z;
      return new THREE.Vector3(wx,terrainHeight(wx,wz),wz);
    }),
    vehicleSpawns:[
      [-1450,130],[-950,80],[-450,25],[550,-80],[1050,-120],[1200,-140],
      [-100,-1450],[-150,-950],[300,550],[400,1050],
      [-1850,1050],[-2150,1550],[-3450,400],[-3550,-300],
      [-80,-3400],[380,-3450],[4750,-1200],[4750,650],[4500,2700],[850,3250],
    ].map(([x,z])=>new THREE.Vector3(DATUM.x+x,terrainHeight(DATUM.x+x,DATUM.y+z),DATUM.y+z)),
    update(position){
      const cx=Math.floor(position.x/CHUNK),cz=Math.floor(position.z/CHUNK),needed=new Set();
      for(let x=cx-ACTIVE_RADIUS;x<=cx+ACTIVE_RADIUS;x++)for(let z=cz-ACTIVE_RADIUS;z<=cz+ACTIVE_RADIUS;z++){
        const key=x+','+z;needed.add(key);
        if(!chunks.has(key)){const chunk=makeChunk(x,z);scene.add(chunk.group);chunks.set(key,chunk);}
      }
      for(const [key,chunk] of chunks){
        if(!needed.has(key)){scene.remove(chunk.group);chunk.group.traverse(o=>{if(o.geometry)o.geometry.dispose();});chunks.delete(key);}
      }
      buildings.length=0;for(const chunk of chunks.values())buildings.push(...chunk.buildings);
    },
  };
  world.update(spawn);
  return world;
}
