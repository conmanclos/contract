/**
 * SAN AMARO — authored city plan.
 *
 * The city is the only playable region in this prototype phase. District and
 * road coordinates are kilometres relative to the downtown datum (0, 0).
 * X increases east toward the barrier island; Z increases south.
 *
 * This is a layout specification, not a list of six city placeholders.
 */
const freeze = value => Object.freeze(value);

export const WORLD_ATLAS = freeze({
  id: 'san-amaro',
  name: 'San Amaro',
  boundsKm: freeze({ west: -7.2, east: 7.2, north: -7.0, south: 7.4 }),
  datum: freeze({ x: 23, z: 20 }),
  cities: freeze([
    freeze({
      id: 'san-amaro',
      name: 'San Amaro',
      inspiration: 'South Florida coastal metropolis',
      x: 23, z: 20, radiusKm: 7.2,
      biome: 'subtropical-peninsula',
      character: 'A dense mainland city facing a broad tidal bay and a long barrier island, with wetlands and port infrastructure at its southern edge.',
      districts: ['Central San Amaro', 'Little Palms', 'West Haven', 'Northshore', 'Ironpoint', 'Solara Beach', 'Palmetto Keys', 'Port San Amaro'],
    }),
  ]),
  districts: freeze([
    freeze({ id:'central', name:'Central San Amaro', x:0.05, z:0.05, rx:1.3, rz:1.8, angle:-0.08, blockX:175, blockZ:125, streetWidth:15, style:'downtown', density:1, color:'#a8aaa4' }),
    freeze({ id:'little-palms', name:'Little Palms', x:-1.85, z:1.35, rx:1.65, rz:1.45, angle:0.18, blockX:145, blockZ:115, streetWidth:10, style:'residential', density:.92, color:'#9aa58c' }),
    freeze({ id:'west-haven', name:'West Haven', x:-3.65, z:0.15, rx:1.75, rz:2.05, angle:-0.24, blockX:205, blockZ:155, streetWidth:11, style:'suburban', density:.78, color:'#87977d' }),
    freeze({ id:'northshore', name:'Northshore', x:-0.15, z:-3.25, rx:1.55, rz:1.55, angle:0.05, blockX:215, blockZ:150, streetWidth:12, style:'mixed', density:.86, color:'#89998b' }),
    freeze({ id:'ironpoint', name:'Ironpoint', x:-3.75, z:3.15, rx:2.1, rz:1.65, angle:-0.12, blockX:265, blockZ:205, streetWidth:17, style:'industrial', density:.72, color:'#8d9188' }),
    freeze({ id:'solara-beach', name:'Solara Beach', x:4.75, z:-0.2, rx:.72, rz:4.75, angle:0.015, blockX:135, blockZ:185, streetWidth:11, style:'art-deco', density:.94, color:'#c0b39c' }),
    freeze({ id:'palmetto-keys', name:'Palmetto Keys', x:4.8, z:4.35, rx:.65, rz:1.2, angle:0.22, blockX:175, blockZ:145, streetWidth:9, style:'island-residential', density:.72, color:'#9caa8b' }),
    freeze({ id:'port', name:'Port San Amaro', x:-.2, z:3.25, rx:1.55, rz:.85, angle:-0.1, blockX:290, blockZ:220, streetWidth:19, style:'port', density:.7, color:'#858e8b' }),
  ]),
  roads: freeze([
    freeze({ id:'biscayne-boulevard', name:'Biscayne Boulevard', class:'arterial', width:30, points:[[-.35,-6.2],[-.2,-4.6],[-.25,-3.1],[-.1,-1.7],[.18,-.2],[.42,1.3],[.55,3.0],[.28,4.7]] }),
    freeze({ id:'flagler-avenue', name:'Flagler Avenue', class:'boulevard', width:25, points:[[-4.9,.45],[-3.4,.35],[-1.9,.18],[-.4,.02],[.55,-.08],[1.25,-.14]] }),
    freeze({ id:'palm-avenue', name:'Palm Avenue', class:'arterial', width:24, points:[[-5.9,-4.9],[-4.6,-3.7],[-3.3,-2.45],[-1.8,-1.2],[-.35,-.1],[.55,1.05],[.85,2.45],[.65,4.25]] }),
    freeze({ id:'ocean-drive', name:'Ocean Drive', class:'coastal', width:17, points:[[5.0,-5.4],[5.12,-3.7],[5.05,-1.8],[5.0,.1],[4.9,2.0],[4.8,3.8],[4.55,5.4]] }),
    freeze({ id:'causeway', name:'San Amaro Causeway', class:'causeway', width:29, bridge:true, points:[[.5,-.55],[1.45,-.62],[2.45,-.55],[3.55,-.48],[4.55,-.42],[5.05,-.35]] }),
    freeze({ id:'north-loop', name:'Northshore Parkway', class:'expressway', width:31, elevated:true, points:[[-5.7,-4.35],[-4.5,-5.0],[-2.6,-5.25],[-.4,-5.05],[1.15,-4.25],[1.2,-2.85],[1.1,-1.65]] }),
    freeze({ id:'south-connector', name:'Port Connector', class:'expressway', width:28, elevated:true, points:[[-5.0,2.2],[-3.65,2.05],[-2.2,2.35],[-.65,2.75],[.5,3.0],[1.3,3.0]] }),
    freeze({ id:'marina-drive', name:'Marina Drive', class:'local-arterial', width:17, points:[[4.35,-4.9],[4.4,-3.4],[4.45,-1.7],[4.5,.0],[4.55,1.7],[4.6,3.2],[4.75,4.7]] }),
    freeze({ id:'palmetto-parkway', name:'Palmetto Parkway', class:'boulevard', width:21, points:[[-4.9,4.2],[-3.5,4.45],[-1.9,4.35],[-.25,4.1],[.7,4.0],[1.25,4.1]] }),
  ]),
  water: freeze([
    freeze({ id:'biscayne-bay', name:'Biscayne Bay', kind:'bay', x:2.8, z:-.05, rx:1.25, rz:5.65 }),
    freeze({ id:'atlantic-ocean', name:'Atlantic Ocean', kind:'ocean', edge:'east' }),
    freeze({ id:'south-marsh', name:'Palmetto Marsh', kind:'wetland', x:-5.1, z:5.35, rx:2.2, rz:1.9 }),
    freeze({ id:'port-channel', name:'Port Channel', kind:'canal', points:[[-4.9,3.35],[-3.4,3.1],[-1.9,2.75],[-.45,2.25],[.85,1.5],[1.65,.75]] }),
    freeze({ id:'little-river', name:'Little River', kind:'canal', points:[[-4.9,-2.55],[-3.5,-2.35],[-2.0,-1.9],[-.6,-1.25],[.9,-.65],[1.85,-.3]] }),
    freeze({ id:'garden-canal', name:'Garden Canal', kind:'canal', points:[[-4.6,.8],[-3.2,.95],[-1.8,1.15],[-.3,1.4],[1.0,1.55]] }),
  ]),
  parks: freeze([
    freeze({ id:'bayfront-commons', x:1.0, z:-.8, rx:.42, rz:.78, name:'Bayfront Commons' }),
    freeze({ id:'civic-green', x:-.65, z:-.45, rx:.38, rz:.3, name:'Civic Green' }),
    freeze({ id:'arrival-square', x:0, z:0, rx:.18, rz:.18, name:'Arrival Square' }),
    freeze({ id:'northshore-park', x:-1.0, z:-3.15, rx:.8, rz:.42, name:'Northshore Park' }),
    freeze({ id:'mangrove-reserve', x:-5.15, z:5.15, rx:1.35, rz:1.0, name:'Palmetto Mangrove Reserve' }),
    freeze({ id:'solara-gardens', x:4.55, z:2.1, rx:.3, rz:.65, name:'Solara Gardens' }),
  ]),
  landmarks: freeze([
    freeze({ id:'civic-tower', kind:'tower', x:.15, z:-.25, scale:1 }),
    freeze({ id:'stadium', kind:'stadium', x:-1.65, z:-4.15, scale:1 }),
    freeze({ id:'airport', kind:'airport', x:-4.9, z:-3.0, scale:1 }),
    freeze({ id:'cruise-terminal', kind:'port', x:1.0, z:3.25, scale:1 }),
    freeze({ id:'solara-hotel', kind:'hotel', x:4.85, z:-1.2, scale:1 }),
    freeze({ id:'marina', kind:'marina', x:4.45, z:2.55, scale:1 }),
  ]),
});
