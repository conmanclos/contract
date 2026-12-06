import { WORLD_ATLAS } from './world-map.js';
const money=n=>'$'+Math.floor(n).toLocaleString('en-US');
export class GameUI{
 constructor(ctx){Object.assign(this,ctx);this.root=document.querySelector('#ui-root');this.overlay=null;this.toastTimer=null;this.lastAutosave=0;this.weaponWheelVisible=false;this.weaponWheelSelection=0;this.build();}
 build(){
  this.root.innerHTML=`
   <div class="hud">
    <div class="brand"><span class="brand-mark">C</span><div><b>CONTRACT</b><small>SAN AMARO · SINGLE PLAYER</small></div></div>
    <div class="hud-right"><div class="clock">09:30</div><div class="cash" id="cash">$1,500</div><div class="wanted" id="wanted">NOTORIETY <span>—</span></div></div>
    <div class="objective" id="objective"><small>CURRENT OBJECTIVE</small><b>Free roam</b><span>Open your phone to browse available contracts</span></div>
    <div class="direction-indicator" id="direction-indicator" aria-label="Facing direction"><span></span></div>
    <div class="aim-reticle" id="aim-reticle"><i></i><i></i><i></i><i></i></div><div class="hit-confirm" id="hit-confirm"><i></i><i></i><i></i><i></i><b id="hit-label"></b></div>
    <div class="weapon-status" id="weapon-status"><b>SERVICE PISTOL</b><span>12 / 60</span></div>
    <div class="interaction" id="interaction">E <span>INTERACT</span></div>
    <div class="controls"><kbd>W A S D</kbd> MOVE <i>·</i> <kbd>SHIFT</kbd> RUN <i>·</i> <kbd>LMB</kbd> FIRE <i>·</i> <kbd>R</kbd> RELOAD <i>·</i> <kbd>TAB</kbd> WEAPONS <i>·</i> <kbd>E</kbd> INTERACT</div>
    <div class="toast" id="toast"></div>
   </div><div id="overlay-host"></div>`;
  this.cashEl=this.root.querySelector('#cash');this.objEl=this.root.querySelector('#objective');this.toastEl=this.root.querySelector('#toast');this.interactionEl=this.root.querySelector('#interaction');
 }
 setClock(t){const el=this.root.querySelector('.clock');if(el)el.textContent=t;}
 toast(text){this.toastEl.textContent=text;this.toastEl.classList.add('show');clearTimeout(this.toastTimer);this.toastTimer=setTimeout(()=>this.toastEl.classList.remove('show'),2600);}
 update(player,vehicles,missions,dt,weapons){
  this.cashEl.textContent=money(missions.money);
  if(weapons)this.updateWeaponHUD(weapons);
  this.root.querySelector('#aim-reticle').classList.toggle('hidden',vehicles.isDriving());
  this.root.querySelector('#weapon-status').classList.toggle('hidden',vehicles.isDriving());
  this.currentHeading=vehicles.isDriving()?vehicles.active.heading:player.heading;
  const direction=this.root.querySelector('#direction-indicator span');if(direction)direction.style.transform='rotate('+this.currentHeading+'rad)';
  const obj=missions.getObjective();this.objEl.querySelector('b').textContent=obj.title;this.objEl.querySelector('span').textContent=obj.text;
  const dist=missions.distanceToObjective(player.position);this.objEl.dataset.distance=dist===null?'':Math.round(dist)+'m';
  this.root.querySelector('#wanted span').textContent=missions.notoriety? '★'.repeat(Math.min(5,missions.notoriety)):'—';
  const nearby=vehicles.isDriving()||vehicles.nearest(player.position,4.2)||missions.phase!=='idle';
  this.interactionEl.classList.toggle('visible',!!nearby);
  this.interactionEl.innerHTML=vehicles.isDriving()?'E <span>EXIT VEHICLE</span>':vehicles.nearest(player.position,4.2)?'E <span>ENTER VEHICLE</span>':'E <span>INTERACT</span>';
  this.lastAutosave+=dt;if(this.lastAutosave>20){this.lastAutosave=0;this.save.write({...this.save.data,money:missions.money,notoriety:missions.notoriety,completed:[...missions.completed],position:player.position.toArray()});}
 }
 hasOverlay(){return !!this.overlay;}
 closeOverlays(){if(this.overlay){this.overlay.remove();this.overlay=null;}}
 showOverlay(html){this.closeOverlays();const host=this.root.querySelector('#overlay-host');const wrap=document.createElement('div');wrap.className='overlay';wrap.innerHTML=html;host.appendChild(wrap);this.overlay=wrap;return wrap;}
 togglePhone(){if(this.overlay){this.closeOverlays();return;}this.phone();}
 phone(){
  const el=this.showOverlay(`<section class="phone-panel"><header><div><small>SAN AMARO MOBILE</small><h2>CONTRACTOR</h2></div><button class="close">×</button></header><div class="phone-balance"><small>AVAILABLE BALANCE</small><strong>${money(this.missions.money)}</strong><span>LOCAL PROFILE · OFFLINE SAVE</span></div><div class="app-grid">
  <button data-app="contracts"><b>◎</b><span>Contracts</span></button><button data-app="profile"><b>◉</b><span>Profile</span></button><button data-app="map"><b>⌖</b><span>City map</span></button><button data-app="garage"><b>▰</b><span>Vehicles</span></button><button data-app="save"><b>▤</b><span>Save data</span></button><button data-app="settings"><b>⚙</b><span>Settings</span></button></div><footer>NO SIGNAL REQUIRED · YOUR SAVE STAYS IN THIS BROWSER</footer></section>`);
  el.querySelector('.close').onclick=()=>this.closeOverlays();
  el.querySelectorAll('[data-app]').forEach(b=>b.onclick=()=>{const app=b.dataset.app;if(app==='contracts')this.contracts();else if(app==='map')this.map();else if(app==='profile')this.profile();else if(app==='garage')this.garage();else if(app==='save')this.savePanel();else this.settings();});
 }
 contracts(){
  const list=this.missions.available.map(m=>`<article class="contract-card"><div class="contract-top"><small>${m.id} · ${m.difficulty}</small><strong>${money(m.pay)}</strong></div><h3>${m.title}</h3><p>${m.brief}</p><div class="contract-meta"><span>CLIENT · ${m.client}</span><span>AREA · ${m.district}</span></div><button class="primary" data-accept="${m.id}">ACCEPT CONTRACT</button></article>`).join('');
  const el=this.showOverlay(`<section class="app-window"><header><div><small>PHONE / WORK</small><h2>AVAILABLE CONTRACTS</h2></div><button class="close">×</button></header><div class="contract-list">${list||'<div class="empty">No new contracts available. More work will surface as your story develops.</div>'}</div></section>`);
  el.querySelector('.close').onclick=()=>this.phone();
  el.querySelectorAll('[data-accept]').forEach(b=>b.onclick=()=>{if(this.missions.accept(b.dataset.accept)){this.closeOverlays();this.toast('Contract accepted. Check your objective.');}});
 }
 toggleMap(){if(this.overlay){this.closeOverlays();return;}this.map();}
 map(){
  const el=this.showOverlay(`<section class="app-window map-window"><header><div><small>SAN AMARO / NAVIGATION</small><h2>CITY MAP</h2></div><button class="close">×</button></header><canvas id="big-map" width="720" height="520"></canvas><p class="muted">San Amaro is the only playable region in this prototype phase. Explore its mainland districts, bay causeways, beach island, port and southern wetlands.</p></section>`);
  el.querySelector('.close').onclick=()=>this.closeOverlays();this.drawMap(el.querySelector('canvas'),true);
 }
 drawMap(canvas,large=false){
  const c=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
  c.fillStyle='#214d59';c.fillRect(0,0,w,h);
  const scale=large?34:12,cx=w*.47,cy=h*.49;
  const point=(x,z)=>[cx+x*scale,cy+z*scale];
  const ellipse=(x,z,rx,rz,angle=0,fill='#71856b',stroke=null)=>{
   const p=point(x,z);c.beginPath();c.ellipse(p[0],p[1],rx*scale,rz*scale,angle,0,Math.PI*2);
   c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=1.2;c.stroke();}
  };
  // Mainland, the tidal bay, the barrier island and the open Atlantic.
  c.fillStyle='#647b62';c.beginPath();
  [[-7.2,-7], [1.45,-7],[1.45,7.2],[-7.2,7.2]].forEach(([x,z],i)=>{const p=point(x,z);i?c.lineTo(...p):c.moveTo(...p);});c.closePath();c.fill();
  c.fillStyle='#b3a889';c.beginPath();[[4.15,-5.6],[5.65,-5.4],[5.7,5.5],[4.05,5.65]].forEach(([x,z],i)=>{const p=point(x,z);i?c.lineTo(...p):c.moveTo(...p);});c.closePath();c.fill();
  c.fillStyle='#397b88';c.fillRect(point(5.65,-7)[0],0,w-point(5.65,-7)[0],h);
  ellipse(2.8,-.05,1.25,5.65,0,'#397b88');
  ellipse(-5.05,5.3,2.2,1.9,0,'#657d61');
  ellipse(-5.05,5.35,1.15,.85,0,'#397b88');
  // District footprints are deliberately different in shape and street grain.
  const districtColors={
   central:'rgba(182,187,181,.84)','little-palms':'rgba(176,166,137,.86)','west-haven':'rgba(130,151,121,.88)',
   northshore:'rgba(143,163,144,.88)',ironpoint:'rgba(130,140,133,.9)','solara-beach':'rgba(204,184,151,.94)',
   'palmetto-keys':'rgba(170,183,147,.92)',port:'rgba(139,151,147,.9)'
  };
  for(const d of WORLD_ATLAS.districts)ellipse(d.x,d.z,d.rx,d.rz,d.angle,districtColors[d.id]||'#9ca58d','rgba(35,48,43,.28)');
  for(const park of WORLD_ATLAS.parks)ellipse(park.x,park.z,park.rx,park.rz,0,'#426b4b');
  // Major roads follow the authored bends and connect neighbourhoods rather
  // than imposing one universal rectangular grid.
  for(const road of WORLD_ATLAS.roads){
   c.beginPath();road.points.forEach(([x,z],i)=>{const p=point(x,z);i?c.lineTo(...p):c.moveTo(...p);});
   c.strokeStyle=road.class==='expressway'?'#e7d8a7':road.class==='causeway'?'#f0e2bd':'#d0c8ad';
   c.lineWidth=Math.max(1.3,road.width*scale/150);c.lineCap='round';c.lineJoin='round';c.stroke();
  }
  c.font='600 10px sans-serif';c.textAlign='center';c.fillStyle='#f1f0e8';
  for(const d of WORLD_ATLAS.districts){const p=point(d.x,d.z);c.fillText(d.name.toUpperCase(),p[0],p[1]);}
  c.font='9px sans-serif';c.fillStyle='#d5e5e4';c.fillText('BISCAYNE BAY',point(2.8,-.05)[0],point(2.8,-.05)[1]);
  c.fillText('ATLANTIC OCEAN',point(6.25,-5.7)[0],point(6.25,-5.7)[1]);
  const localX=this.player.position.x-WORLD_ATLAS.datum.x*1000,localZ=this.player.position.z-WORLD_ATLAS.datum.z*1000;
  const player=point(localX/1000,localZ/1000),arrowLength=large?13:8,arrowWidth=large?7:4;
  const heading=this.currentHeading??this.player.heading,dx=Math.sin(heading),dy=Math.cos(heading),px=-dy,py=dx;
  c.fillStyle='#9ddcff';c.strokeStyle='#10252b';c.lineWidth=2;c.beginPath();
  c.moveTo(player[0]+dx*arrowLength,player[1]+dy*arrowLength);
  c.lineTo(player[0]-dx*arrowLength*.65+px*arrowWidth,player[1]-dy*arrowLength*.65+py*arrowWidth);
  c.lineTo(player[0]-dx*arrowLength*.65-px*arrowWidth,player[1]-dy*arrowLength*.65-py*arrowWidth);
  c.closePath();c.fill();c.stroke();
  if(this.missions.active){const m=point((this.missions.active.x-WORLD_ATLAS.datum.x*1000)/1000,(this.missions.active.z-WORLD_ATLAS.datum.z*1000)/1000);c.fillStyle='#e8bd70';c.beginPath();c.arc(m[0],m[1],6,0,Math.PI*2);c.fill();}
  const safe=point(-1.85,1.35);c.strokeStyle='#9ddcff';c.lineWidth=2;c.beginPath();c.arc(safe[0],safe[1],10,0,Math.PI*2);c.stroke();
 }
 toggleCheats(){if(this.overlay){this.closeOverlays();return;}this.cheats();}
 cheats(){
  const el=this.showOverlay(`<section class="app-window"><header><div><small>DEVELOPER TOOLS / SAN AMARO TESTING</small><h2>CHEAT MENU</h2></div><button class="close">×</button></header>
   <p class="muted">Prototype-only tools. Spawned vehicles remain for this session and can be entered with E.</p>
   <h3 class="cheat-heading">SPAWN VEHICLES</h3><div class="cheat-grid">
    <button data-spawn="sedan">SEDAN</button><button data-spawn="sport">SPORTS CAR</button><button data-spawn="suv">SUV</button><button data-spawn="van">VAN</button><button data-spawn="truck">PICKUP TRUCK</button>
   </div><h3 class="cheat-heading">PLAYER</h3><div class="button-row">
    <button id="cash-cheat">ADD $10,000</button><button id="clear-heat">CLEAR NOTORIETY</button><button id="teleport-san-amaro">TELEPORT TO SAN AMARO</button>
   </div></section>`);
  el.querySelector('.close').onclick=()=>this.closeOverlays();
  el.querySelectorAll('[data-spawn]').forEach(button=>button.onclick=()=>{
   this.vehicles.spawn(button.dataset.spawn,this.player.position,this.player.heading);
   this.closeOverlays();this.toast(button.textContent+' spawned nearby. Press E to enter.');
  });
  el.querySelector('#cash-cheat').onclick=()=>{this.missions.money+=10000;this.cashEl.textContent=money(this.missions.money);this.toast('$10,000 added');};
  el.querySelector('#clear-heat').onclick=()=>{this.missions.notoriety=0;this.toast('Notoriety cleared');};
  el.querySelector('#teleport-san-amaro').onclick=()=>{
   this.player.position.set(23000,0,20000);
   this.player.position.y=this.scene.userData.worldHeightAt(23000,20000);
   this.player.root.position.copy(this.player.position);
   this.closeOverlays();this.toast('Teleported to San Amaro');
  };
 }


 updateWeaponHUD(weapons){
  const el=this.root.querySelector('#weapon-status');if(!el||!weapons)return;
  const s=weapons.getStatus();el.innerHTML='<b>'+s.name+(s.reloading?' · RELOADING':'')+'</b><span>'+s.ammo+' <small>/ '+s.reserve+'</small></span>';
  el.classList.toggle('empty-ammo',s.ammo===0);
 }
 hitMarker(result){
  const marker=this.root.querySelector('#hit-confirm');if(!marker)return;
  const label=this.root.querySelector('#hit-label');label.textContent=result?.killed?'ELIMINATED':result?.actor==='person'?'HIT':'';
  marker.classList.remove('show','kill');void marker.offsetWidth;marker.classList.add('show');if(result?.killed)marker.classList.add('kill');
  clearTimeout(this.hitMarkerTimer);this.hitMarkerTimer=setTimeout(()=>marker.classList.remove('show','kill'),230);
 }
 showWeaponWheel(weapons){
  if(this.weaponWheelVisible||this.hasOverlay())return;
  this.weaponWheelVisible=true;this.weaponWheelSelection=weapons.selected;
  document.exitPointerLock?.();
  const wheel=document.createElement('div');wheel.className='weapon-wheel';wheel.id='weapon-wheel';
  const buttons=weapons.loadout.map((w,i)=>'<button data-slot="'+i+'"><kbd>'+(i+1)+'</kbd><b>'+w.name+'</b><span>'+w.ammo+' / '+w.reserve+'</span></button>').join('');
  wheel.innerHTML='<div class="weapon-wheel-ring"><div class="weapon-wheel-center"><small>LOADOUT</small><b>SELECT</b></div>'+buttons+'</div><p>HOLD TAB · SELECT A WEAPON</p>';
  this.root.appendChild(wheel);this.weaponWheel=wheel;
  wheel.querySelectorAll('[data-slot]').forEach(button=>{
   const index=Number(button.dataset.slot);
   button.classList.toggle('selected',index===weapons.selected);
   button.addEventListener('mouseenter',()=>{this.weaponWheelSelection=index;wheel.querySelectorAll('[data-slot]').forEach(b=>b.classList.toggle('selected',Number(b.dataset.slot)===index));});
   button.addEventListener('click',()=>{this.weaponWheelSelection=index;weapons.select(index);this.updateWeaponHUD(weapons);button.querySelector('span').textContent=weapons.active.ammo+' / '+weapons.active.reserve;});
  });
 }
 hideWeaponWheel(weapons){
  if(!this.weaponWheelVisible)return;
  this.weaponWheelVisible=false;this.weaponWheel?.remove();this.weaponWheel=null;
  weapons.select(this.weaponWheelSelection);this.updateWeaponHUD(weapons);
 }
 toggleJournal(){if(this.overlay){this.closeOverlays();return;}this.contracts();}
 profile(){
  const p=this.profile;const el=this.showOverlay(`<section class="app-window"><header><div><small>IDENTITY / LOCAL PROFILE</small><h2>CONTRACTOR PROFILE</h2></div><button class="close">×</button></header><div class="form-grid"><label>CALLSIGN<input id="callsign" maxlength="22" value="${p.name||'NEW CONTRACTOR'}"></label><label>OUTFIT COLOR<input id="outfit" type="color" value="${p.outfit||'#222b34'}"></label><label>SKIN TONE<input id="skin" type="color" value="${p.skin||'#b78362'}"></label></div><button class="primary" id="save-profile">SAVE APPEARANCE</button><p class="muted">This prototype uses a temporary geometric character. A commissioned, rigged character model will replace it in the art-production phase.</p></section>`);
  el.querySelector('.close').onclick=()=>this.phone();el.querySelector('#save-profile').onclick=()=>{p.name=el.querySelector('#callsign').value||'NEW CONTRACTOR';p.outfit=el.querySelector('#outfit').value;p.skin=el.querySelector('#skin').value;this.save.write({...this.save.data,profile:{name:p.name,skin:p.skin,outfit:p.outfit,introSeen:true}});this.toast('Profile saved. Reload to apply the new look.');this.phone();};
 }
 garage(){
  const el=this.showOverlay(`<section class="app-window"><header><div><small>TRANSPORT / CITY</small><h2>VEHICLE REGISTER</h2></div><button class="close">×</button></header><div class="empty">Your personal garage is not available in this prototype slice. Street vehicles are placed around the city: approach one and press E to enter. Use W / S to accelerate and A / D to steer.</div></section>`);
  el.querySelector('.close').onclick=()=>this.phone();
 }
 savePanel(){
  const el=this.showOverlay(`<section class="app-window"><header><div><small>DATA / THIS DEVICE</small><h2>LOCAL SAVE</h2></div><button class="close">×</button></header><p class="muted">Your progress is stored in this browser using local storage. Clearing browser site data can erase it. Export a backup before changing devices.</p><div class="button-row"><button class="primary" id="export">EXPORT SAVE JSON</button><label class="file-button">IMPORT SAVE<input id="import" type="file" accept="application/json"></label><button class="danger" id="reset">RESET SAVE</button></div></section>`);
  el.querySelector('.close').onclick=()=>this.phone();
  el.querySelector('#export').onclick=()=>{const blob=new Blob([this.save.export()],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='contract-save.json';a.click();URL.revokeObjectURL(a.href);};
  el.querySelector('#import').onchange=async e=>{try{this.save.import(await e.target.files[0].text());this.toast('Save imported. Reload to apply.');}catch{this.toast('That save file could not be imported.');}};
  el.querySelector('#reset').onclick=()=>{if(confirm('Delete this local CONTRACT save?')){this.save.reset();location.reload();}};
 }
 settings(){
  const current=this.save.data.settings?.quality||'high';
  const el=this.showOverlay(`<section class="app-window"><header><div><small>PREFERENCES</small><h2>SETTINGS</h2></div><button class="close">×</button></header><div class="setting-row"><span>Graphics quality</span><select id="quality"><option value="high">High</option><option value="medium">Medium</option><option value="low">Low</option></select></div><p class="muted">Right mouse button + drag rotates the camera. Browser fullscreen is available with F11. Graphics quality adjusts render resolution for this browser.</p></section>`);
  el.querySelector('.close').onclick=()=>this.phone();
  const quality=el.querySelector('#quality');quality.value=current;
  quality.onchange=()=>{const value=quality.value;const ratio=value==='low'?1:value==='medium'?Math.min(window.devicePixelRatio||1,1.35):Math.min(window.devicePixelRatio||1,1.75);this.renderer.setPixelRatio(ratio);this.renderer.setSize(window.innerWidth,window.innerHeight);this.save.write({...this.save.data,settings:{...this.save.data.settings,quality:value}});this.toast('Graphics preference saved');};
 }
 showIntro(){
  if(this.save.data.profile?.introSeen)return;
  const el=this.showOverlay(`<section class="intro-panel"><div class="eyebrow">NOVA ORIGINAL · FIRST PROTOTYPE</div><div class="intro-title">CONTRACT<span>.</span></div><p class="intro-sub">SAN AMARO IS OPEN.</p><p class="intro-copy">A city of opportunity, quiet deals and unfinished business. Start with a name, a little cash, and your first lead.</p><div class="intro-actions"><button class="primary" id="begin">ENTER THE CITY</button><button class="subtle" id="customize">CREATE YOUR CONTRACTOR</button></div><div class="intro-foot">PROTOTYPE 0.1 · LOCAL SINGLE-PLAYER SAVE</div></section>`);
  el.querySelector('#begin').onclick=()=>{this.save.write({...this.save.data,profile:{...this.profile,introSeen:true}});this.closeOverlays();};
  el.querySelector('#customize').onclick=()=>{this.closeOverlays();this.profile();};
 }
}
