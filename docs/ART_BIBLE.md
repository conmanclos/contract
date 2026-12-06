# CONTRACT — Art Direction & Asset Production Bible

**Status:** Production standard for all final game assets  
**Prototype rule:** Blockout geometry is temporary and must be visibly tracked as such.

## 1. Visual identity

CONTRACT is a grounded, cinematic coastal crime thriller. San Amaro should feel sun-worn, humid, affluent in some districts, practical and lived-in in others. The visual language is contemporary and believable—not cyberpunk, not exaggerated neon, not a generic asset-store mashup.

### Palette by environment
- Sunlit city: warm limestone, faded stucco, concrete, asphalt, aged white paint.
- Coastal areas: muted turquoise water, sun-bleached sand, salt-worn timber and pale concrete.
- Wealth districts: restrained stone, glass, brushed metal, dark timber and manicured planting.
- Industrial district: weathered steel, concrete, faded safety paint, oil staining and practical work lights.
- Night: deep navy/charcoal shadows, warm practical lighting, restrained signage and selective cool reflections.

Avoid using saturated neon as a substitute for lighting or detail. Materials should derive their character from plausible roughness, wear, scale and lighting.

## 2. Non-negotiable quality rules

1. Final characters, vehicles, buildings and props must be real 3D assets with appropriate geometry, materials and collision.
2. No generated image may be placed on a flat plane and presented as a finished 3D environment.
3. No random collection of incompatible marketplace assets. Every asset must pass the same art-direction review.
4. Hero assets need clean topology, correct scale, authored UVs, PBR materials, LODs and collision proxies.
5. Animation must be authored or properly licensed and retargeted/tested; do not ship default mannequin movement.
6. Audio must be original or properly licensed, with source and license recorded.
7. Every final asset must have source provenance and an approval state in the asset register.
8. Temporary prototype geometry must never silently become release content.

## 3. Asset technical standard

### Coordinate and export conventions
- Blender source units: metric, 1 Blender unit = 1 metre.
- Runtime: Three.js Y-up, metres, forward direction documented per asset type.
- Runtime format: GLB/glTF 2.0.
- Apply transforms before export; keep pivots intentional.
- Use descriptive object, mesh, material, action and bone names.
- Keep source .blend files and texture masters in the production source library; commit optimized runtime exports to the game repository or approved asset storage.
- Use consistent naming: CATEGORY_Subject_Variant_LOD#, e.g. CHR_Player_Base_LOD0.glb.

### Materials and textures
- Metallic/roughness PBR workflow.
- Base color textures use sRGB; normal, roughness, metallic and AO data use linear interpretation.
- Prefer packed ORM maps where the pipeline supports them.
- Use 2K as the normal hero-asset starting point; reserve 4K for close-up hero assets where profiling justifies it.
- Compress runtime textures to GPU-friendly formats (KTX2/Basis where supported).
- Texture texel density must be consistent within a scene.
- Wear, dirt and damage should be authored to match the object's material and use—not added as a universal grunge overlay.

### Geometry and LOD
- LOD0: close inspection and gameplay distance.
- LOD1: medium distance, preserve silhouette and key details.
- LOD2: far distance, simplified silhouette and material response.
- LOD3/impostor: skyline or distant traffic only where visually acceptable.
- Keep collision geometry separate from render geometry.
- Avoid unnecessary interior geometry for objects that are never visible or accessible.
- Use modular architecture and instancing for repeated city elements.

## 4. Initial asset budgets (targets to profile)

These are starting budgets, not hard limits. Visual review and browser profiling decide final values.

| Asset class | LOD0 target | Runtime texture target |
|---|---:|---|
| Player hero character | 60k–90k triangles | 2K–4K |
| Main story NPC | 35k–65k triangles | 2K |
| Ambient pedestrian | 12k–30k triangles | 1K–2K |
| Hero vehicle exterior + interior | 80k–140k triangles | 2K–4K |
| Common traffic vehicle | 35k–75k triangles | 1K–2K |
| Modular building kit piece | 2k–20k triangles | Shared 2K atlases |
| Street prop | 500–8k triangles | Shared 1K–2K |
| Vegetation hero asset | 1k–12k triangles | 1K–2K |

Crowd and traffic budgets must be measured at scene scale, not approved one asset at a time in isolation.

## 5. Character production

### Player hero
- Customizable face, hair, skin tone and body proportions within a consistent base rig.
- Modular clothing with tested deformation at shoulders, elbows, hips and knees.
- Separate materials for skin, eyes, hair, cloth, leather and metal accessories.
- Correctly weighted hands and fingers for phone, steering wheel and interaction poses.
- LODs preserve face and silhouette readability.
- Outfit variants should share a consistent skeleton and naming standard.

### Animation set
Minimum release set:
- Idle variations, walk, jog, sprint, starts/stops and directional turns.
- Slopes, stairs and basic traversal transitions.
- Phone use, conversation, door use and object interaction.
- Vehicle enter, exit, seated idle, steering and recovery.
- Mission-specific acting and authored cinematic animation.
- Animation events must sync with footsteps, interaction prompts and sound.

Use in-place locomotion where the gameplay controller owns movement. Document root-motion exceptions for cinematics.

## 6. Vehicle production

Each vehicle must include:
- Authored exterior and visible interior.
- Correct wheel centres, steering pivot, suspension travel and door pivots.
- Headlights, tail lights, brake lights, indicators and emissive behavior.
- Glass with controlled transparency and reflections.
- Separate collision hull and damage zones.
- LODs and texture budgets.
- Interior and exterior audio states.
- Handling metadata in a data file rather than hard-coded model logic.

Fictional manufacturers and badges must be original to CONTRACT.

## 7. San Amaro environment production

Each district receives a visual reference sheet and modular kit before production.

### Modular kit
- Building shell modules, corners, rooflines, parapets and service areas.
- Window, balcony, awning, signage and storefront systems.
- Sidewalk, curb, road marking and street furniture modules.
- Utility boxes, poles, hydrants, bins, benches and transit stops.
- Interior kits for spaces the player can enter.

### Hero locations
At minimum, the campaign needs bespoke hero locations such as:
- A distinctive opening apartment/safehouse.
- The Broker's meeting place.
- A luxury hotel or private venue.
- An industrial waterfront location.
- A major campaign finale location.

Each hero location receives custom composition, lighting, dressing, audio and navigation review.

### Interiors
An interior is considered playable only when it has:
- A real entrance/exit and clear navigation.
- Correct scale and collision.
- Authored lighting and material setup.
- Functional mission or sandbox interactions where promised.
- Appropriate ambient and surface audio.

Do not imply that a building is enterable if it is only a facade.

## 8. Audio production standard

Track source, license, sample rate, loop points and runtime format for each sound. Create separate buses for ambience, dialogue, music, vehicles, world effects and UI. Use spatial attenuation and occlusion where it adds value. Avoid repetitive, obviously looped city ambience.

## 9. Asset review checklist

An asset cannot move to approved until all applicable checks pass:
- [ ] Original or licensed source verified and recorded.
- [ ] Matches CONTRACT visual bible.
- [ ] Correct scale, orientation and pivot.
- [ ] Clean topology and UVs.
- [ ] PBR materials calibrated in the game renderer.
- [ ] LODs generated and visually reviewed.
- [ ] Collision proxy supplied and tested.
- [ ] Runtime file optimized and loads correctly.
- [ ] Animation/material variants tested if applicable.
- [ ] Performance impact measured in a representative scene.
- [ ] Source file and version archived.
- [ ] Final art review approved.

## 10. Asset intake workflow

1. Define the asset brief and intended camera distance.
2. Decide whether to commission, create in Blender, or license a model.
3. Verify commercial game-use rights before integration.
4. Review source quality and art-direction fit.
5. Create/retarget LODs, collision, materials and animation.
6. Export GLB and validate in a dedicated asset viewer.
7. Integrate into a representative district scene.
8. Profile performance and memory.
9. Record source, license, version and reviewer in the asset register.
10. Mark approved only after the checklist is complete.
