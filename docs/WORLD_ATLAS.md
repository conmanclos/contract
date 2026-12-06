# CONTRACT — San Amaro City Plan

**Playable region:** San Amaro only  
**World phase:** City foundation / authored urban layout  
**Status:** First-pass authored city graybox. The six-region state map is deliberately out of scope while this city is rebuilt.

## The goal

San Amaro must read as a real coastal American city with a reason for every district, road, waterway and edge condition. It is not a grid of interchangeable blocks, and it is not a collection of disconnected themed zones.

This phase is about urban structure before final art assets:
- A legible mainland, tidal bay and barrier island.
- A coherent street hierarchy with arterial roads, boulevards, local streets, causeways and industrial access.
- Neighborhoods with distinct street grain, density and land use.
- Parks, civic spaces, port infrastructure, an airport, stadium, marina and beach frontage placed as part of the plan.
- A gradual transition from downtown to residential districts, industry and wetlands.
- A city map that describes the playable city rather than an unrelated regional atlas.

The current geometry remains placeholder massing. It is not final architecture, landscaping, traffic, interiors or finished environment art.

## Geographic datum and scale

The downtown datum is world coordinate **(23,000 m east, 20,000 m south)**. The city plan uses local kilometres relative to that point: X increases east, Z increases south.

The authored planning envelope is approximately 14.4 km east-west by 14.4 km north-south. The built-up area is not a rectangle: the mainland tapers toward the southern marsh, Biscayne Bay cuts into the eastern edge, and a narrow barrier island follows the Atlantic shore.

### Land and water

- **Mainland:** western and central landmass, with the civic core close to the bay.
- **Biscayne Bay:** long north-south tidal water body separating downtown from the barrier island.
- **Barrier island:** narrow strip east of the bay, carrying Solara Beach and Palmetto Keys.
- **Atlantic Ocean:** open water east of the island, with a changing coastal edge.
- **Palmetto Marsh:** low, wet southern-western fringe with mangrove habitat.
- **Canal network:** Little River, Garden Canal and Port Channel drain inland neighborhoods toward the bay and port.

The causeway is the principal mainland-to-island connection. It should feel like a real piece of infrastructure with a clear approach, bridge span and landing, not a road painted across water.

## District plan

### Central San Amaro
The civic and commercial center sits on the mainland near the bayfront. Its street blocks are compact and slightly irregular, with a few taller office and residential towers, mid-rise mixed-use streets, a civic plaza and a waterfront park. The skyline should be concentrated here rather than spread uniformly across the entire city.

### Little Palms
An older, dense residential neighborhood south-west of downtown. Smaller blocks, narrow local streets, detached homes, duplexes, corner shops and mature palms. The starter safehouse is here. It should feel lived-in and connected to the center without looking like a suburban subdivision.

### West Haven
A lower-density mainland neighborhood with curving residential streets, larger lots, school/church/community parcels and green verges. Its road pattern intentionally departs from the central grid.

### Northshore
A mixed northern district with a stadium, neighborhood retail, apartment buildings and a large public park. A curving parkway carries traffic around its northern edge and feeds the central boulevard system.

### Ironpoint
The western-southern employment and industrial district. Larger parcels, warehouses, service roads, freight yards and port-related businesses. Its block sizes and road widths are deliberately larger than residential areas.

### Port San Amaro
A working cruise and freight waterfront south of downtown. Terminal buildings, container yards, service roads, loading aprons and crane silhouettes. The port is a functional industrial edge, not a decorative collection of docks.

### Solara Beach
A narrow barrier-island resort and entertainment strip. Art-deco-inspired hotel massing, a coastal boulevard, smaller side streets, beach access and public gardens. The island is separated from the mainland by the bay and reached by the San Amaro Causeway.

### Palmetto Keys
A quieter southern island neighborhood with lower-density homes, marinas, palms and access to the southern coastal road. It provides a transition from the resort strip to the city's southern waterfront.

## Road hierarchy

The network is authored around a small number of recognizable routes. Local streets are generated within district footprints and inherit each district's block dimensions and street character.

- **Biscayne Boulevard:** primary north-south mainland spine, linking Northshore, downtown and the southern city.
- **Flagler Avenue:** major east-west commercial street terminating at the bayfront.
- **Palm Avenue:** diagonal mainland arterial that ties the western neighborhoods into the central grid and southern port approaches.
- **Northshore Parkway:** elevated northern distributor, skirting the stadium and feeding the downtown approaches.
- **Port Connector:** wide southern industrial route linking Ironpoint, the port and the mainland arterial network.
- **San Amaro Causeway:** signature bridge across Biscayne Bay to Solara Beach.
- **Ocean Drive:** barrier-island coastal boulevard.
- **Marina Drive:** island-side waterfront route connecting beach and marina districts.
- **Palmetto Parkway:** southern mainland boulevard, terminating before the bay and marsh edge.

Local streets are not one universal square grid. Central blocks are compact; Little Palms is tighter; West Haven and Palmetto Keys use curved residential streets; Ironpoint and the port use broad industrial parcels; Solara Beach uses a narrow island street pattern.

## Landmarks and public realm

The first graybox plan reserves distinct footprints for:
- Civic tower and arrival square in the central district.
- Northshore stadium and park.
- Mainland airport and terminal apron.
- Cruise terminal and working port.
- Solara Beach hotel cluster and beachfront.
- Island marina and docks.
- Bayfront Commons, Civic Green, Solara Gardens and Palmetto Mangrove Reserve.

Landmark clearances and park parcels are excluded from ordinary building placement. They must remain legible open spaces rather than being filled by procedural buildings.

## Procedural rules

Procedural placement is allowed to fill authored district blocks, not invent the city's overall structure.

- District boundaries, street hierarchy, shoreline, waterways, bridges and landmark positions come from `src/world-map.js`.
- Terrain, building lots, trees and placeholder building massing are generated deterministically from coordinates.
- Buildings sit inside blocks between streets; they must not spawn on road centerlines, parks, plazas, canals or landmark footprints.
- Building typology changes by district. Downtown massing, residential houses, industrial sheds and Art Deco hotel silhouettes must not be interchangeable boxes with different heights.
- Chunk streaming changes what is loaded, not the underlying city plan. Roads and district geometry must remain continuous across chunk boundaries.
- The existing character movement and vehicle handling are not part of this world-layout pass.

## Production sequence

1. **City layout:** landform, water, districts, road hierarchy, bridges, parks and landmark footprints.
2. **Blockout validation:** drive and walk every major route; inspect district transitions, collision, streaming seams and sightlines.
3. **Asset integration:** use the project's available environment assets to replace placeholder building and street massing with authored architecture.
4. **Street life:** traffic, pedestrians, signage, street furniture, lighting, sounds and storefronts.
5. **Interiors and gameplay:** shops, safehouses, mission spaces, parking, access points and district-specific activities.

Do not start broad asset dressing until the layout has been tested and accepted. A detailed building on top of a bad street plan is still a bad city.

## Current limitations and acceptance gates

This implementation is an authored first-pass graybox, not a finished realistic city. It still requires in-game visual inspection and route testing. The assistant has not performed a live browser playtest.

The layout phase should not be called complete until:
- Downtown, residential, industrial, beach and island districts are visually distinct from one another.
- The bay, mainland shoreline, island and wetlands read clearly from street level and on the map.
- The causeway connects both sides without floating roads, broken approaches or missing collision.
- Major roads connect logically; local roads do not dead-end arbitrarily or cross water without bridges.
- Buildings occupy blocks and respect streets, parks, canals and landmark clearances.
- The player can move through each district without visible chunk seams or severe frame-rate drops.
- The city has a recognizable skyline and meaningful long-distance sightlines.
