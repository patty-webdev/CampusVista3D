# Sacred Heart College campus reference analysis

## Reference inventory

| Reference | Interpretation used in the model |
| --- | --- |
| satellite-annotated.jpg | Primary map for landmark locations, footprint corners, and left/right relationships. Black and white annotation strokes identify the landmarks. The roof edges inside those strokes establish the traced outlines. |
| satellite-original.png | Confirms roof corners obscured by markup, the Merchan Street curb, forecourt, lawn, entry island, visible structures and vegetation. The angled image shows roof silhouettes and some facades simultaneously. |
| louise-aerial-front.png | Shows the five levels, central glass pattern and name band, red entrance frame, stage, alternating corridor bands, green roof surfaces, and charcoal edges. |
| louise-aerial-angl.png | Clarifies glazing proportions, gallery rail modules, red framing, pale walls and the courtyard-facing central stage. |
| louise-aerial-other-angle.png | Shows the end wall and corner gallery returns. The pale panel rhythm and cool glazed inserts informed the facade pattern. |
| chapel-front.png | Shows the layered steep canopy, round window, dark entrance, curved stair treads, rails and ramps on both sides. |
| chapel-side.png | Shows the roof layers stepping back into the sanctuary, columns, low eaves and the side access ramp. |
| chapel-side-design.jpg and chapel-side-design-2.jpg | Show the chapel's courtyard-facing veranda, ochre fascia, round columns, tall dark glazed doors and transoms in a recessed stone-toned wall, ornamental railings, shrub border, and a short corner stair beside the front access ramp. |
| Chapel overhead close-up in conversation | Shows a near-rectangular rear roof section and a wider, faceted front section. The roof shoulders and the joint between both sections are modeled from this image. |
| Chapel side elevation in conversation | Shows the shallower main roof behind the entry gables, terracotta tile courses, and a shadow gap between the upper roof edge and lower veranda fascia. |
| Chapel left-side aerial in conversation | The arrow marks the front at the right of the photo. The left veranda uses the same fascia, glazing and column pattern as the right side, with a short stair to the raised walk. |
| Chapel roof aerial in conversation | Shows the continuous main ridge, hips descending toward the faceted eaves, and the lower terracotta roof directly above the veranda. |
| Chapel right rear bay in conversation | Shows the veranda ending at a red panel beside an enclosed cream wall, a small dark window, and a full-height strip of vertical brown cladding above a scored plinth. |
| catherine-aerial.png | Shows a continuous open-air hallway on each of the three main floors. White columns and low guard walls line the lawn edge, with a visible walking surface in front of the recessed turquoise classroom doors. The lowest hallway is raised and opens onto the red landing and paired stairs. |
| Screenshot 2026-12-01 164816.png | Shows the chapel in front of the Louise courtyard as viewed from the left side of the map. The chapel gable is at the streetward end. |
| Screenshot 2026-12-01 164730.png | Ground view shows the Louise street-end red vertical bay, dark spandrels and nearby planting. |
| building-logo-part.png | Close-up establishes the order of the raised white crest panel, full-height red cladding, and four stacked window bands above the glazed ground level. The model uses a simplified, redrawn crest. |
| St. Louise street-side close-up in conversation | Shows the right wing's stacked window bands, white framing, screened vertical bays, deep roof edge, and red corner trim. |
| St. Louise left-side design in conversation | Shows warm vertical slats, stacked white planters with greenery, and white louvered dividers. The model uses a repeated bay pattern across the left wing exterior. |
| St. Louise inner-wing glazing close-ups in conversation | Show continuous upper-floor window bands immediately behind the white exterior railings on both courtyard-facing wings. The recessed covered walkway is at ground level. |
| River-side building photo in conversation | Shows a low green-roofed annex opposite the three-level Saint Vincent De Paul Bldg., named by the user. The model places the pair at the marked placeholder with paved space between them. Dimensions are unverified. |
| River-side block entrance photo in conversation | Shows the open end of the corridor, two recessed window bays, the NET CENTER sign, and exterior metal stairs in the passage beside St. Louise. |
| Saint Vincent De Paul marked overhead view in conversation | The updated footprint follows the longer river-side return and the stepped projection into the passage shown in the red outline. |

## Spatial alignment

Trace vertices use normalized coordinates relative to the full 723 × 512 annotated satellite image. Positive X follows image right, positive Z follows image down toward Merchan Street, and Y is elevation. The Dumacaa River lies beyond the upper edge. Geographic north was unverified.

The screenshot is an oblique view. A single projective correction treats the approximate image-horizontal direction as parallel and uses a depth vanishing point at normalized coordinates (0.17, −4.3), estimated from the intersection of the longest visible side edges of the Catherine and Louise roofs. This minimizes lean on the longest landmark edges without assuming a surveyed orthogonal grid. The inverse projection drives the comparison overlay. Roof eaves and overhangs are used as proxies for building ground footprints, so elevation parallax, lens effects, occluded corners and actual wall setbacks remain approximate.

Louise occupies the image-right edge. Its single concave outline connects an upper wing, a long right-side spine, and a shorter lower wing. The courtyard-facing galleries are on the upper and lower interior edges and the center facade faces image left across the paving. The chapel sits immediately left of the court. Its polygonal sanctuary outline and ridge follow the satellite and aerial views, with the layered entrance placed toward positive Z. Catherine occupies the upper-left quadrant with its long dimension along Z, with projections at either end and public corridors facing positive X toward the lawn.

## Estimates and inferred details

The normalized image spans are assigned approximately 112 scene units across the street edge and 90 from top to bottom. The footprint columns below describe the bounds of the traced polygons after rectification. Height values are the model settings before small architectural trim.

| Landmark | Image-horizontal extent | Image-vertical extent | Height setting |
| --- | ---: | ---: | ---: |
| St. Louise de Marillac Building | 35.4 | 39.9 | 16.5 |
| Sacred Heart Chapel | 15.3 | 16.0 | 8.8 |
| St. Catherine Labouré Building | 17.0 | 31.4 | 10.5 |

All dimensions are scene units. Field measurements, building plans, material samples and exact elevations were unavailable. Roof edge thicknesses, glazing panels, stairs, ramp grades, railing dimensions, door spacing, hidden walls and planting sizes are reconstructed from visible relationships. The ramp geometry represents visible access routes. Its grade and clearances are unverified.

The chapel footprint was lengthened by 20% toward the rear at the user's request, with the street-facing entrance line as the anchor. The latest roof correction mirrors the paired shoulders and front chamfers around the centerline and squares the rear section.

At the user's request, the Louise footprint was squared to the map axes and the projecting wings were given the same depth. Their different lengths and courtyard opening follow the traced layout.

Secondary roof masses follow visible outlines and are identified by their position only. Heights are estimated. The river banks, off-campus edges and grounds behind vegetation are simplified. The satellite shows cluster positions, while tree species, exact trunk locations and the river profile are inferred. The chapel canopy placement and Catherine platform edges include photographic estimates beyond the traced eaves.

Catherine's hallway depth is estimated at 2.7 scene units. The three hallways share the same lawn-facing alignment and wrap into the short projecting end shown in the newer aerial photo. The ground-floor walking surface and red landing are set at approximately 0.64 scene units above the lawn.

The St. Louise courtyard close-up shows a recessed first floor beneath the projecting upper galleries. Its covered walkway is raised above the court, with a broad ramp along the upper wing and a low, wide stair flight beside the central stage. The model mirrors the photographed stair, railed PWD ramp, and landing arrangement on both sides of the stage. The modeled elevations, treads and ramp runs are estimates from the photograph.

## Review and editing

Run `npm run dev` from this project and open `/?compare`. The rectified plan uses the 3D model's underlying footprint geometry. The overlay maps the same geometry back over the annotated image. The amber outline represents the original trace for the selected structure, and the line segments show displacement after adjustment. The pixel readout measures differences from that traced outline. Review alignment visually against the satellite image when revising the trace itself.

Structure controls apply a translation in scene units and a rotation about the footprint bounds center. Export saves the full JSON with those edits. Replace `src/data/campus-layout.json` with the downloaded file to apply the changes to the normal campus scene. Keep the annotated image in the workspace-level `references` directory. Vite serves this one file while running the development server. The production build excludes the comparison interface and private reference image.

