# CONTRACT — Game Design Document

**Product:** CONTRACT  
**Setting:** San Amaro, a fictional coastal American city  
**Format:** Browser, 3D, third-person, single-player  
**Release intent:** Complete product; no public early-access release  
**Prototype:** 0.1 vertical slice  
**Status note:** Confirmed direction is separated from proposed content. Nothing in this document implies that future systems are already implemented.

## 1. High concept

CONTRACT is a grounded open-world crime sandbox about an independent contractor building a life and reputation in San Amaro. The player accepts authored and repeatable contracts, explores a detailed coastal city, drives and collects vehicles, earns and spends money, develops relationships with a cast of recurring characters, and chooses how to spend time between campaign missions.

The design combines the systemic freedom and city-life fantasy of a modern open-world crime game with the mission briefing, target intelligence, social access, and replayability of a stealth sandbox. It must have its own world, characters, writing, interface, brands, visual identity, and audio.

## 2. Confirmed pillars

1. **A city worth inhabiting.** Free roam is a first-class mode, not filler between missions.
2. **Player-authored approaches.** Missions should support planning and multiple valid approaches.
3. **A grounded criminal career.** Money, properties, vehicles, reputation, and contacts form a legible progression arc.
4. **A authored campaign.** Recurring characters, consequences, and a coherent story carry the player through the world.
5. **A bespoke production identity.** No generic AI-game look. Real models, animation, lighting, sound and art direction are required for final quality.
6. **Browser-first engineering.** Fast startup, stable frame pacing, accessible controls, streaming/instancing, and robust local saves.

## 3. Confirmed product decisions

- Title: CONTRACT.
- Third-person camera.
- Realistic visual direction.
- Large open-world city.
- Full story campaign plus free roam.
- Single-player only.
- Balanced difficulty.
- Fully customizable player character.
- Local browser saves only; no cloud save requirement.
- Hybrid missions: authored campaign and repeatable generated contracts.
- Complete release, not early access.

## 4. Setting: San Amaro

San Amaro is an original fictional coastal city with a dense central core, beachfront resort strip, residential neighborhoods, industrial waterfront, and wealthy northern enclaves. It should be recognizable through architecture, street furniture, signage, vegetation, road layouts, skyline silhouettes, and soundscape—not through copied real-world game maps.

### District identities

- **Central San Amaro:** financial towers, hotels, civic buildings, restaurants, transit and nightlife.
- **Solara Beach:** promenade, hotels, beach clubs, marina and tourist traffic.
- **West Haven:** residential streets, gated estates, schools, parks and quiet shopping.
- **Little Palms:** dense mixed-use blocks, apartments, local businesses and street life.
- **Ironpoint:** docks, logistics yards, warehouses, workshops and rail infrastructure.
- **Northshore:** luxury retail, waterfront homes, marinas and private venues.
- **Red Valley (future expansion within the large-city plan):** outer roads, low-density settlements and rural properties.

### World simulation goals

The city should have a believable daily rhythm: traffic density changes, pedestrians travel between meaningful destinations, venues have opening hours, weather and lighting shift, and ambient events create discoverable stories. Simulation should be tiered by distance: full behavior near the player, simplified updates at medium range, and statistical/offline state at long range.

## 5. Player fantasy and identity

The player is a customizable independent contractor. Appearance, name/callsign, wardrobe and personal spaces should express progression. The character is not a predefined famous assassin; the story should leave room for player identity while providing authored dialogue choices and a clear campaign arc.

### Customization
- Face, skin tone, hair, facial hair and body proportions within a curated art style.
- Outfit presets, individual clothing pieces, accessories and saved looks.
- Outfit silhouette and social context can affect access to fictional venues and dialogue.
- Customization must be data-driven and compatible with modular character meshes.

### Progression
Progression should broaden options rather than inflate stats without limit:
- **Mobility:** driving skill and vehicle familiarity.
- **Composure:** movement, social access and recovery under pressure.
- **Intel:** quality and depth of mission information.
- **Network:** contacts, introductions and contract availability.
- **Enterprise:** business operations and income opportunities.

## 6. Core loops

### Minute-to-minute
Explore → notice an opportunity or objective → interact → make a choice → receive feedback → continue.

### Contract loop
Browse lead → inspect client, target, location, reward and optional intel → accept → prepare → enter mission space → complete objective using a chosen approach → leave the area → receive payout and consequence summary.

### Career loop
Earn → spend or invest → unlock a new space, vehicle, contact or opportunity → take on more complex authored content → develop reputation.

### Free-roam loop
Drive, walk, shop, race, socialize, explore, manage property, discover side stories, or simply inhabit the city.

## 7. Contract and mission design

Mission content is hybrid:
- **Handcrafted campaign missions:** bespoke spaces, characters, set pieces, branching objectives and authored dialogue.
- **Repeatable contract framework:** reusable mission templates populated with validated combinations of client, target archetype, venue, schedule, intel, optional objectives and extraction conditions.
- **Side activities:** racing, exploration, collection, business management and character-life activities.

Generated missions must be assembled from authored building blocks, not arbitrary random text. Every combination needs a tested route, objective logic, reward range, fail state, and readable briefing. Generated contracts must never replace the campaign's authored narrative.

### Mission quality and consequence
Evaluate completion using objective success, optional objectives, detection/attention, collateral impact and time/approach variety. Consequences should be understandable and recoverable. Avoid punishing a player with a permanently broken save or blocking the main story because of one mistake.

### Mission content safety and tone
The game is fictional and stylized as a crime thriller. Avoid graphic gore as a quality shortcut. Use camera language, sound, reactions and aftermath to convey stakes without requiring explicit detail.

## 8. Vehicles and transport

Vehicles are both traversal and collection systems:
- Street vehicles are temporary world assets.
- Owned vehicles are persistent, garage-stored assets.
- Vehicle classes: compact, sedan, SUV, sports, supercar, muscle, motorcycle, commercial, utility and boat.
- Handling profiles should differ in mass, grip, acceleration, braking and damage response.
- Dealerships, repair/customization shops and garages should be physical places with menus and vehicle presentation.
- Theft, police attention and ownership are fictional game systems with clear rules; no real-world instruction is represented.

## 9. Economy and property

Money should have meaningful uses at every career stage. The opening balance is intentionally modest. Contracts, side activities, businesses and story rewards provide income.

Potential sinks:
- Clothing and appearance.
- Vehicle purchase, repair, storage and customization.
- Rent, property purchase, furnishings and upkeep.
- Business acquisition and upgrades.
- Optional recreation and collectibles.

Business income should be modest, transparent, and balanced against upkeep. Avoid idle-income systems that make contracts irrelevant. All economy values remain tunable data, not hard-coded narrative assumptions.

## 10. Law, notoriety and consequences

Separate immediate wanted attention from persistent notoriety:
- **Attention:** local, short-lived response to a current incident.
- **Notoriety:** longer-term recognition and access consequences.

Witness reports, investigation state and district pressure should be legible. The player needs recovery paths: cool down, change routine, pay legitimate costs where appropriate, or progress story content that resolves pressure. Do not make the whole map permanently hostile.

## 11. Story framework (proposal)

Working campaign subtitle: **The Contract**.

The player begins with a small independent job that connects them to a broker, a fixer, and a network of clients whose interests overlap. As their reputation grows, a series of contracts reveals a wider conflict between business elites, criminal groups, and private security interests. A trusted connection's betrayal reframes the player's early work. The final act resolves the conflict through choices shaped by relationships and campaign decisions.

Potential cast roles:
- The Broker: source of work and early mentor.
- The Fixer: logistics and introductions.
- The Rival: competing contractor with an evolving relationship.
- The Detective: investigator tracking patterns, not a random omniscient enemy.
- The Insider: access to elite social spaces and information.
- The Mentor: a character tied to the protagonist's past.

Names, biographies, voice, casting, dialogue, mission order and endings require a dedicated narrative pass.

## 12. Activities and lifestyle

Planned activities include street racing, shopping, restaurants, nightlife, boating, exploration, collectibles, property management, vehicle customization, gyms/recreation, and character relationships. These should be implemented only when they support the core pillars and can be given satisfying interactions.

## 13. Interface

The in-world phone is the primary personal interface:
- Contracts
- Contacts and messages
- Bank and transaction history
- Vehicle register and garage
- Property management
- City map and navigation
- Business management
- Statistics and achievements
- Settings and save management

HUD should be quiet, readable and diegetic-inspired without obscuring play. Menus should be keyboard, mouse and controller navigable.

## 14. Art direction

Target: grounded, cinematic realism with original coastal-city identity. The production bible should define:
- Architectural language by district.
- Color and material palette.
- Scale and proportion rules.
- Vehicle brand language (fictional marks).
- Character silhouette and wardrobe rules.
- Lighting and weather references.
- UI typography and motion rules.
- Texture density and PBR calibration.
- Animation timing and locomotion standards.

Temporary blockout geometry is acceptable for prototyping only. Final release requires professionally produced or properly licensed 3D models, textures, rigs, animation, sound and VFX. Each asset needs source provenance, license/commission record, optimization settings, collision proxy and review sign-off. AI imagery may be used only as internal mood reference if desired, never as a fake substitute for a functioning 3D model.

## 15. Audio direction

Build a layered city soundscape: district ambiences, traffic beds, pedestrians, interior room tones, weather, vehicle-specific sound, UI feedback, music and authored score. The soundtrack should be original or properly licensed. Dialogue should be written and recorded to a consistent casting and direction standard.

## 16. Accessibility and player comfort

- Remappable keyboard controls.
- Adjustable camera sensitivity and inversion.
- Field-of-view setting.
- Subtitles with speaker labels and size options.
- Color-safe objective indicators plus shape/icon language.
- HUD scale and contrast options.
- Motion blur toggle and camera shake slider.
- Audio mix controls.
- Pause and resume behavior.
- Clear save/export warnings.

## 17. Non-goals

- No multiplayer or co-op.
- No live-service dependency.
- No required account or server.
- No cloud save requirement.
- No copying GTA or Hitman maps, characters, UI, dialogue, brands, music or mission expression.
- No shipping placeholder primitives as final character/vehicle/environment art.
- No giant empty map created only to claim scale.
