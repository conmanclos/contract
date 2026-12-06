const KEY='contract.save.v1';
const DEFAULT={version:1,profile:{name:'NEW CONTRACTOR',skin:'#b78362',outfit:'#222b34'},money:1500,notoriety:0,completed:[],position:[23000,0,20000],settings:{quality:'high',cameraSensitivity:1}};
export class SaveGame{
 constructor(){this.data=this.read();}
 read(){try{const raw=localStorage.getItem(KEY);return raw?{...DEFAULT,...JSON.parse(raw)}:structuredClone(DEFAULT);}catch{return structuredClone(DEFAULT);}}
 load(){const position=this.data.position||DEFAULT.position;const outsideSanAmaro=Math.hypot(position[0]-23000,position[2]-20000)>7000;return {...this.data.profile,...this.data,position:outsideSanAmaro?DEFAULT.position:position};}
 write(data){this.data={...this.data,...data,updatedAt:new Date().toISOString()};try{localStorage.setItem(KEY,JSON.stringify(this.data));return true;}catch{return false;}}
 reset(){localStorage.removeItem(KEY);this.data=structuredClone(DEFAULT);return this.data;}
 export(){return JSON.stringify(this.data,null,2);}
 import(json){const parsed=JSON.parse(json);if(parsed.version!==1)throw new Error('Unsupported save version');this.write(parsed);return parsed;}
}
