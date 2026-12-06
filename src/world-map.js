/**
 * CONTRACT world atlas — canonical macro geography.
 *
 * Coordinates are kilometres from the world centre (X east, Z south).
 * This file is design data for the continuous world, not a claim that every
 * region is already rendered. Runtime terrain/road streaming consumes this
 * data in a later world implementation step.
 */
export const WORLD_ATLAS = Object.freeze({
  id: 'meridian-state',
  name: 'The Meridian State',
  boundsKm: Object.freeze({ west: -36, east: 36, north: -28, south: 28 }),
  cellSizeKm: 1,
  cities: Object.freeze([
    Object.freeze({
      id: 'vesper-bay',
      name: 'Vesper Bay',
      inspiration: 'California Pacific coast',
      x: -27, z: -5, radiusKm: 7.5,
      biome: 'pacific-coast',
      character: 'Coastal megacity between the Pacific, port flats and steep hills',
      districts: ['Oceanfront', 'Port Meridian', 'Civic Basin', 'Canyon Heights', 'Studio Quarter', 'North Coast'],
    }),
    Object.freeze({
      id: 'red-mesa',
      name: 'Red Mesa',
      inspiration: 'Nevada desert basin',
      x: -5, z: 2, radiusKm: 6.2,
      biome: 'high-desert',
      character: 'Entertainment and logistics city in a mountain-ringed dry basin',
      districts: ['The Strip', 'Old Mesa', 'Convention Core', 'Dry Lake', 'Airfield', 'Cinder Ridge'],
    }),
    Object.freeze({
      id: 'lakehaven',
      name: 'Lakehaven',
      inspiration: 'Chicago and Great Lakes',
      x: 13, z: -17, radiusKm: 6.8,
      biome: 'great-lakes',
      character: 'Monumental lakefront city shaped by a river and freight rail',
      districts: ['The Loop', 'River Ward', 'Lakefront', 'Uptown', 'Stockyards', 'West Yards'],
    }),
    Object.freeze({
      id: 'ironwood',
      name: 'Ironwood',
      inspiration: 'Detroit and industrial Michigan',
      x: 23, z: -12, radiusKm: 5.8,
      biome: 'industrial-lakes',
      character: 'Automotive and design city on the river strait east of the Great Lake',
      districts: ['Motor Works', 'Foundry Row', 'East Riverfront', 'New Center', 'Factory Belt', 'Garden District'],
    }),
    Object.freeze({
      id: 'crown-harbor',
      name: 'Crown Harbor',
      inspiration: 'New York and the Atlantic harbor',
      x: 30, z: -1, radiusKm: 8.2,
      biome: 'atlantic-estuary',
      character: 'Dense multi-borough megacity around a deep tidal harbor',
      districts: ['Financial Island', 'Old Borough', 'Midtown', 'North Borough', 'Outer Harbor', 'Civic Heights'],
    }),
    Object.freeze({
      id: 'san-amaro',
      name: 'San Amaro',
      inspiration: 'Florida subtropical peninsula',
      x: 23, z: 20, radiusKm: 7.8,
      biome: 'subtropical-peninsula',
      character: 'Canal-cut coastal metropolis on a warm wetland peninsula',
      districts: ['Central San Amaro', 'Solara Beach', 'Little Palms', 'West Haven', 'Ironpoint', 'Northshore', 'Palmetto Keys'],
    }),
  ]),
  biomes: Object.freeze([
    Object.freeze({ id: 'pacific-coast', name: 'Pacific Coast', x: -33, z: -5, radiusKm: 11, palette: ['#315b68', '#a8b6a9', '#6d7761'] }),
    Object.freeze({ id: 'coastal-range', name: 'Western Range', x: -20, z: -4, radiusKm: 8, palette: ['#405346', '#777c68', '#a99c7e'] }),
    Object.freeze({ id: 'high-desert', name: 'Red Mesa Basin', x: -5, z: 2, radiusKm: 13, palette: ['#b78a60', '#a66e4e', '#76634f'] }),
    Object.freeze({ id: 'river-plain', name: 'Meridian Riverlands', x: 8, z: 1, radiusKm: 12, palette: ['#75845c', '#9a9a6e', '#647e82'] }),
    Object.freeze({ id: 'great-lakes', name: 'Lake Meridian', x: 17, z: -17, radiusKm: 13, palette: ['#456d78', '#667c64', '#a3a18c'] }),
    Object.freeze({ id: 'atlantic-estuary', name: 'Crown Estuary', x: 30, z: -2, radiusKm: 12, palette: ['#416b79', '#879b88', '#a5a08d'] }),
    Object.freeze({ id: 'subtropical-peninsula', name: 'Palmetto Peninsula', x: 23, z: 20, radiusKm: 14, palette: ['#397a79', '#6f8761', '#c2aa7f'] }),
  ]),
  water: Object.freeze([
    Object.freeze({ id: 'pacific', name: 'Pacific Ocean', kind: 'ocean', edge: 'west' }),
    Object.freeze({ id: 'lake-meridian', name: 'Lake Meridian', kind: 'freshwater-lake', x: 16, z: -19, widthKm: 17, heightKm: 11 }),
    Object.freeze({ id: 'crown-estuary', name: 'Crown Estuary', kind: 'tidal-estuary', x: 31, z: -3 }),
    Object.freeze({ id: 'palmetto-bay', name: 'Palmetto Bay', kind: 'coastal-bay', x: 24, z: 24 }),
    Object.freeze({ id: 'meridian-river', name: 'Meridian River', kind: 'river', from: [-7, -12], to: [17, 4] }),
  ]),
  routes: Object.freeze([
    Object.freeze({ id: 'meridian-interstate', name: 'Meridian Interstate', class: 'interstate', connects: ['vesper-bay', 'red-mesa', 'lakehaven', 'ironwood', 'crown-harbor'] }),
    Object.freeze({ id: 'coastal-parkway', name: 'Coastal Parkway', class: 'scenic-highway', connects: ['vesper-bay', 'san-amaro'] }),
    Object.freeze({ id: 'lake-shore-expressway', name: 'Lake Shore Expressway', class: 'expressway', connects: ['lakehaven', 'ironwood'] }),
    Object.freeze({ id: 'atlantic-beltway', name: 'Atlantic Beltway', class: 'beltway', connects: ['ironwood', 'crown-harbor'] }),
    Object.freeze({ id: 'peninsula-causeway', name: 'Peninsula Causeway', class: 'causeway', connects: ['crown-harbor', 'san-amaro'] }),
    Object.freeze({ id: 'southern-cross-country', name: 'Southern Cross-Country', class: 'highway', connects: ['san-amaro', 'red-mesa'] }),
  ]),
});
