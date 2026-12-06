# CONTRACT — World Atlas

**World name:** The Meridian State (working name)  
**Playable world:** One continuous, seamless open world  
**Map phase:** Phase 1 / Step 1 — geography and macro-layout  
**Status:** Macro atlas implemented in the browser as an early streamed 3D graybox. This is a playable foundation, not final terrain, city art or completed district production.

## Design promise

The world is a fictional American mega-region inspired by the geographic character of California, Florida, Nevada, New York, Chicago and Detroit. It is not a collage of six real cities. Those references inform climate, architecture, infrastructure, industry and urban rhythm; every city, street grid, landmark, company and neighborhood in CONTRACT is original.

The player can travel between every region without a city-selection screen, loading gate or disconnected map. Mountains, water, farmland, suburbs, industrial belts and smaller towns create the transitions that make the distance feel earned.

## Macro geography

The initial world-planning envelope is approximately **72 km west-to-east by 56 km north-to-south**. This is a planning scale, not a promise that every square metre is densely built or that the first browser build streams the full area at final fidelity.

- **West:** Pacific coastline, sea cliffs, coves, beaches, coastal mountains and a major port metropolis.
- **West-central interior:** high mountain spine, pine forests, reservoirs, canyon passes and alpine roads.
- **Central interior:** high desert, salt flats, dry lake, mesas, solar fields, freight routes and isolated settlements.
- **North-east:** a vast freshwater lake and its river outlet, with two distinct industrial/financial metropolitan areas on different shores.
- **East:** Atlantic-facing coast, barrier islands, tidal estuary, dense old-city waterfront and outer boroughs.
- **South-east:** a long subtropical peninsula with wetlands, mangrove-like coastal ecology, canals, causeways, resort towns and hurricane-shaped coastal infrastructure.
- **South-central:** broad river delta, agricultural plain, freight junctions and smaller county seats.

The coastline and lake system are deliberately irregular. Avoid a rectangular island, a flat plane with water pasted on one edge, or a simple ring-road city.

## Six metropolitan identities

### 1. Vesper Bay — Pacific metropolis
California inspiration. A long coastal city built between the ocean and steep inland hills. Its identity comes from a working container port, a dense downtown basin, hillside neighborhoods, film/creative districts, beach towns, canyon roads and expensive northern enclaves. The city should stretch along the coast rather than form one circular downtown.

### 2. San Amaro — subtropical peninsula metropolis
Florida inspiration and the existing CONTRACT setting name. A warm, humid coastal metro on the south-east peninsula: canals, causeways, barrier islands, marinas, mangrove wetlands, art-deco-inspired hotel strips, inland suburbs, a cruise/freight port and a modern downtown. Keep the existing San Amaro identity, but expand it from a single compact city into a major region.

### 3. Red Mesa — interior desert basin
Nevada inspiration. A bright, dry basin ringed by rust-red mountains, with a resort/entertainment strip, older low-rise neighborhoods, a casino-and-convention core, airfield, dry lake, mining settlements, solar installations and long highway approaches. The city must not be only casinos: its outskirts and industrial/service economy matter.

### 4. Crown Harbor — Atlantic megacity
New York inspiration. The densest urban environment in the world: multiple borough-like districts, a historic street grid, financial towers, civic core, waterfront parks, elevated and underground transit, bridges, tunnels, ferries, dense mixed-use neighborhoods and a major harbor. Its skyline is a landmark visible from across the estuary.

### 5. Lakehaven — Great Lakes metropolis
Chicago inspiration. A major city on the south-western shore of the inland freshwater lake. Give it a broad river/canal system, monumental civic architecture, a recognizable central skyline, elevated rail, lakefront parks, beaches, freight yards and a strong neighborhood grid. The lakefront is a major public space, not a decorative border.

### 6. Ironwood — industrial river metropolis
Detroit inspiration. A separate city east/south-east of Lakehaven, connected by a busy river strait, bridges, freight rail and industrial suburbs. Its identity is automotive manufacturing, old factory districts, supplier parks, warehouses, worker neighborhoods, music venues, a revitalized riverfront and a modern design/engineering corridor. Balance decline and renewal; do not portray the whole city as abandoned.

## Spatial relationships

Coordinates use kilometres from the map centre. X increases east; Z increases south. These are macro anchors for the world data, not exact street addresses.

| Anchor | Approx. X | Approx. Z | Geographic role |
|---|---:|---:|---|
| Vesper Bay | -27 | -5 | Pacific coast |
| Red Mesa | -5 | 2 | Inland desert basin |
| Lakehaven | 13 | -17 | South-west Great Lakes shore |
| Ironwood | 23 | -12 | River strait east of the lake |
| Crown Harbor | 30 | -1 | Atlantic harbor |
| San Amaro | 23 | 20 | Subtropical peninsula |

Keep meaningful travel distance between city centres. The countryside between them is designed space, not empty padding.

## Regional transitions and connective tissue

- Vesper Bay to Red Mesa: coastal foothills → pine/high desert pass → dry basin. One spectacular interstate pass and several slower canyon roads.
- Red Mesa to Lakehaven: desert edge → scrubland → agricultural plateau → river valley → freshwater shoreline.
- Lakehaven to Ironwood: continuous outer suburbs and freight infrastructure, then a major river/strait crossing. Their downtowns remain distinct.
- Ironwood to Crown Harbor: older industrial towns → forested ridges → dense commuter belt → tidal estuary and harbor approaches.
- Crown Harbor to San Amaro: outer coastal plain → wetlands and river delta → subtropical peninsula. Long bridges and causeways are signature routes.
- San Amaro to Vesper Bay: southern coast and agricultural interior → rolling dry country → western mountains → Pacific coastal plain. This is the long cross-world drive.

Every major route needs intermediate towns, service stations, rest stops, motels, industrial parks, scenic overlooks and occasional unexpected locations. Do not fill the map with identical repeated suburbs.

## Primary transport network

- **Meridian Interstate:** the principal cross-country route linking Vesper Bay, Red Mesa, Lakehaven and the eastern corridor.
- **Coastal Parkway:** a slower scenic route along the Pacific-facing coast, with cliff sections, beach towns and port access.
- **Lake Shore Expressway:** links Lakehaven and Ironwood while following the freshwater coast.
- **Atlantic Beltway:** distributes traffic around Crown Harbor and its outer boroughs.
- **Peninsula Causeway:** the signature route into San Amaro, crossing wetlands, tidal channels and barrier islands.
- **Freight spine:** rail and industrial roads connect the western port, desert logistics yards, Lakehaven's freight district, Ironwood's factories and the eastern harbor.
- **Secondary network:** county roads, canyon routes, farm roads, old highways, bridge approaches and neighbourhood streets provide alternatives to the interstates.

Roads should follow terrain and land use. Avoid a uniform grid outside urban cores. Use interchanges sparingly and make each major junction legible from the road.

## Landscape and environmental rules

- Elevation must shape sightlines, road grades, skyline reveals and neighbourhood boundaries.
- Water has a drainage logic: rivers flow from uplands to lake, estuary or sea; wetlands sit in low areas; reservoirs sit upstream.
- The desert has dry washes and seasonal flood channels. Do not place lush lawns everywhere.
- The peninsula has floodplains, canals, marsh edges and raised causeways. Do not make all of it beach.
- The Great Lakes region has temperate seasons, broad deciduous tree cover and lake-effect weather potential.
- The Pacific region has coastal fog, dry hills and greener mountain pockets.
- Weather and vegetation change gradually across transition zones rather than switching abruptly at an invisible line.

## City structure standard

Each metro is composed of a recognisable central core, multiple neighbourhoods, an employment/industrial edge, suburbs, transport hubs and a rural/outer ring. Each neighbourhood needs a reason to exist: topography, age, industry, transit, wealth, port access, campus, tourism or civic function.

A district is not complete because it has a label. It needs a distinct street pattern, building massing, public realm, vegetation, traffic profile, signage language, ambient sound and a small number of memorable landmarks.

## World production and streaming

The map is authored as a continuous coordinate space but built and streamed in cells. The initial planning cell size is 1 km, with smaller sub-cells for dense downtowns and larger aggregation for remote terrain. A cell definition should eventually own terrain, roads, render assets, collision, navigation, traffic lanes, spawn points, entrances, district metadata and ambient rules.

Use authored geography and road corridors first. Procedural placement may fill validated areas, but must not decide the macro coastline, city silhouettes, major roads or landmark locations. All random generation must be deterministic and seeded. The browser runtime must stream around the player; do not attempt to render the entire 72 × 56 km world at full detail at once.

## Quality gates for Step 1

Step 1 is not complete until:
- The continuous coastline, lake, river, mountain and desert layout is coherent.
- All six metro anchors have distinct geography and enough room to grow.
- Every metro is connected by at least two viable routes where geography permits.
- The countryside between metros has authored points of interest and believable land use.
- Road grades and bridges respect terrain and water.
- The world map UI can communicate the whole region and the player's position.
- Streaming-cell boundaries do not create visible seams or artificial loading walls.
- The player can travel across regional boundaries without a scene transition.

The current runtime is an early macro-world graybox. It does not yet satisfy all quality gates above: bridge engineering, alternate regional routes, authored towns/landmarks, detailed district identities, and seam/performance playtesting remain open. Buildings, interiors, shop placement and detailed interaction points belong to later steps.
