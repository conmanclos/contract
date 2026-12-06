const money=n=>'$'+Math.floor(n).toLocaleString('en-US');
export class GameUI{
 constructor(ctx){Object.assign(this,ctx);this.root=document.querySelector('#ui-root');this.overlay=null;this.toastTimer=null;this.lastAutosave=0;this.build();}
 build(){
  this.root.innerHTML=`
   <div class="hud">
    <div class="brand"><span class="brand-mark">C</span><div><b>CONTRACT</b><small>SAN AMARO · SINGLE PLAYER</small></div></div>
    <div class="hud-right"><div class="clock">09:30</div><div class="cash" id="cash">$1,500</div><div class="wanted" id="wanted">NOTORIETY <span>—</span></div></div>
    <div class="objective" id="objective"><small>CURRENT OBJECTIVE</small><b>Free roam</b><span>Open your phone to browse available contracts</span></div>
    <div class="interaction" id="interaction">E <span>INTERACT</span></div>
    <div class="controls"><kbd>W A S D</kbd> MOVE <i>·</i> <kbd>SHIFT</kbd> RUN <i>·</i> <kbd>E</kbd> INTERACT <i>·</i> <kbd>P</kbd> PHONE <i>·</i> <kbd>M</kbd> MAP <i>·</i> <kbd>RMB</kbd> CAMERA</div>
    <div class="toast" id="toast"></div>
   </div><div id="overlay-host"></div>`;
  this.cashEl=this.root.querySelector('#cash');this.objEl=this.root.querySelector('#objective');this.toastEl=this.root.querySelector('#toast');this.interactionEl=this.root.querySelector('#interaction');
 }
 setClock(t){const el=this.root.querySelector('.clock');if(el)el.textContent=t;}
 toast(text){this.toastEl.textContent=text;this.toastEl.classList.add('show');clearTimeout(this.toastTimer);this.toastTimer=setTimeout(()=>this.toastEl.classList.remove('show'),2600);}
 update(player,vehicles,missions,dt){
  this.cashEl.textContent=money(missions.money);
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
  const el=this.showOverlay(`<section class="app-window map-window"><header><div><small>SAN AMARO / NAVIGATION</small><h2>CITY MAP</h2></div><button class="close">×</button></header><canvas id="big-map" width="720" height="520"></canvas><p class="muted">A working district map. Markers show your current contract and safehouse.</p></section>`);
  el.querySelector('.close').onclick=()=>this.closeOverlays();this.drawMap(el.querySelector('canvas'),true);
 }
 drawMap(canvas,large=false){
  const c=canvas.getContext('2d'),w=canvas.width,h=canvas.height;c.fillStyle='#182127';c.fillRect(0,0,w,h);
  const scale=large?1.25:.28,cx=w/2,cy=h/2;
  c.strokeStyle='#4c5558';c.lineWidth=large?9:3;
  for(let i=-7;i<=7;i++){let p=cx+i*37*scale;c.beginPath();c.moveTo(p,0);c.lineTo(p,h);c.stroke();c.beginPath();c.moveTo(0,cy+i*37*scale);c.lineTo(w,cy+i*37*scale);c.stroke();}
  c.fillStyle='#3c7b83';c.fillRect(w*.86,0,w*.14,h);
  c.fillStyle='#bca987';c.fillRect(w*.79,0,w*.07,h);
  const p=this.player.position;c.fillStyle='#8ce2d2';c.beginPath();c.arc(cx+p.x*scale,cy+p.z*scale,large?8:4,0,Math.PI*2);c.fill();
  if(this.missions.active){const m=this.missions.active;c.fillStyle='#e5b966';c.beginPath();c.arc(cx+m.x*scale,cy+m.z*scale,large?7:3,0,Math.PI*2);c.fill();}
  c.fillStyle='#8ce2d2';c.beginPath();c.arc(cx-7*scale,cy+9*scale,large?6:3,0,Math.PI*2);c.fill();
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
