# Measure & Compare artwork

The game takes place at a neighborhood snack cart in a paved town square. Sproutville supplied the reference for painted outlines, warm bevels, saturated colors, and clear mobile silhouettes.

## Original PNGs

| Files | Purpose |
| --- | --- |
| [square-soft.png](assets/square-soft.png), [square.png](assets/square.png), [cover.png](assets/cover.png) | Soft in-game background, original background, and hub crop |
| [plank.png](assets/plank.png), [post.png](assets/post.png), [block.png](assets/block.png), [trolley.png](assets/trolley.png) | Ramp station and payoff |
| [parcel.png](assets/parcel.png), [large-parcel.png](assets/large-parcel.png), [stone.png](assets/stone.png), [weight.png](assets/weight.png) | Comparison items and equal counterweights |
| [scoop.png](assets/scoop.png), [orange.png](assets/orange.png), [carafe.png](assets/carafe.png), [pitcher.png](assets/pitcher.png) | Capacity activity props and station artwork |
| [hand.png](assets/hand.png) | Transparent gesture cue drawn for the game |
| [scale-stand.png](assets/scale-stand.png), [scale-pan.png](assets/scale-pan.png), [ruler-body.png](assets/ruler-body.png) | Painted skins for the calibrated tools |
| [jug-choice-face.png](assets/jug-choice-face.png) | ImageGen-painted capacity choice tile with a warm cream face and muted teal bevel. The calibrated empty glass sprites sit on a shared baseline. |

The game assembles and animates these PNGs at runtime. Ruler marks, numbers, symbols, guide lines, and buttons are PNG sprites. The balance rotates PNG hardware around its pivot. Each vessel uses aligned PNGs for the body, pre-masked liquid, and foreground glass. The current measurement positions the sprites and reveals the corresponding rows of the liquid layer.

| PNG atlas | Frames |
| --- | --- |
| [ui-png.png](assets/ui-png.png) | Plates, tool wells, prompts, icons, numerals, measurement units, baseline, scale hardware accents, and hints |
| [equipment-png.png](assets/equipment-png.png) | Ramp channel, lift rails and deck, and animated pouring elements |
| [vessels-png.png](assets/vessels-png.png) | Separate glass, liquid, and rim frames for each vessel silhouette |
| [focus.png](assets/focus.png), [retry.png](assets/retry.png) | Keyboard focus and reload cue |

## Final built-in ImageGen prompts

**Town square**

> New 2:3 portrait original environmental texture for a children's 2D game. Reference image is solely a medium/style sample: bright painterly color, warm dark clean outlines, toy-like surfaces, subtle texture, sunny clarity, 2D 3/4 front game perspective. DO NOT depict any object, layout or setting shown in reference. Scene is a neighborhood snack-cart on a colorful little TOWN SQUARE with a broad warm sandstone cobblestone plaza; a small blue/cream kiosk on wheels with a coral awning and drinks occupies the upper middle third, framed across the upper 26% by adjoining two-story townhouses, arched colored doors and shuttered windows, a little circular street lamp and planters. Bottom 70% is a clear broad pale apricot paved pedestrian space with subtle small brickwork and outskirts only, for toy game objects. Original scene, no farm, no meadow, no fields, no split-rail fence, no animals, no farmer, no allusions to farm content. No people, lettering, logo, numbers, graphics, interface. Strong simple clean silhouettes.

**Prop atlas**

> Create ONE truly transparent PNG 4 columns × 3 rows atlas of twelve ORIGINAL isolated 2D painted illustrated game sprites, exact even grid positions and leave generous transparent margins between cells. Use only the provided reference's hand painted 2D game art direction (bold colors, warm dark varied outline, simple face-on silhouettes, light textures and polished bevels). Entirely different props for a neighborhood snack-cart game in a TOWN, no farm objects. Row 1 each cell: short horizontal blue-painted and warm natural wood board with rounded ends; square solid honey-colored counting block; teal urban delivery trolley with one red paper box on top, right-facing side view; tall small-town wooden sign stand with round-topped teal pole and blank cream plaque. Row 2: kraft paper parcel tied with teal ribbon; single small dark green squat counterweight with loop; oversized light lilac paper parcel with airy tissue showing, NOT hay; small charcoal-grey solid stone. Row 3: orange scoop measuring cup with handle to left; orange fruit and leaf; tall narrow glass carafe, face on; short wide glass pitcher, face on. No words or digits. Simpler than the reference so they read on phones. No text, no background, no farming or landscape, never let illustrations cross a cell boundary.


**Soft in-game background**

> Edit the supplied 2:3 portrait PNG environment, for the background layer of a children's measurement game. Keep the layout and content exactly recognizable: snack cart stays at the same coordinates and size, same houses and single lamp, tiled quiet plaza and corner flowers. Retain the original warm painted storybook art direction, but make the entire background visually recede behind separate game controls, with a subtle lens softness, clearly muted saturation and lower-contrast outlines. Significantly simplify little stone brick seams and lines, particularly in the lower two-thirds. A light warm creamy atmosphere can soften the image, and the far rooftops can be softly atmospheric. Keep a readable kiosk silhouette for context. No sharp busy detail, no added shapes or foreground, no play buttons or other UI, no lettering/numbering. Do not change the camera or add content. Deliver a clean, understated, softly focused game backdrop rather than an illustration competing for attention.

## Job completion illustrations

The workbench gives way to a picture of the finished job. A separate result strip shows the estimate and the measured amount. The green button continues and the smaller controls replay the job or return to the stations.

| Artwork | Scene |
| --- | --- |
| [finish-ramp.png](assets/finish-ramp.png) | Delivery trolley across the working blue bridge |
| [finish-sign.png](assets/finish-sign.png) | Fitted sign with the orange picture |
| [finish-lift.png](assets/finish-lift.png), [finish-lift-stone.png](assets/finish-lift-stone.png) | Parcel or heavy stone at the snack-cart counter |
| [finish-juice.png](assets/finish-juice.png) | Juice served in three glasses |

The ramp, lift, and juice pieces use the built-in ImageGen tool with the original square as the style reference. The shared prompt requested a single 4:3 painted landscape in the neighborhood town square, with warm detailed 2D storybook artwork, clean brown outlines, daylight, and strong silhouettes without numbers, writing, controls, panels, or people. The ramp prompt put a teal trolley with a red parcel past a low blue bridge over a shallow gutter, with its wheels on the paving. The lift prompt showed a rope-pulley platform carrying a tied kraft parcel at the cart counter. The juice prompt showed three glasses and two differently shaped vessels on the counter. The sign prompt referenced the teal post sprite and requested a fitted blue plaque with an orange slice picture.

The guide bar, button, completion ribbon, landing highlight, and delivery transition use PNG sprite frames from the UI and equipment atlases. The guide shows a sample move. A player can drag, select and place, or tap a highlighted landing spot when one piece belongs there.

The stone variant uses the built-in ImageGen tool to preserve the lift scene and replace the wrapped parcel with a compact gray stone, based on the stone sprite, in a shallow tray on the same raised platform.

## Station menu artwork

All three cards share the same [painted cream panel with a thin caramel edge](assets/menu-caramel-card.png) and [green play button](assets/menu-play-gloss.png). Each action picture has space on the left. The play button sits in its own column, with [earned stars](assets/menu-star.png) in a separate row below it. The whole card opens the activity. The [painted town backdrop](assets/menu-painted-town.png) keeps the buildings above the cards and leaves the plaza behind them open.

| Menu picture PNG | Action shown |
| --- | --- |
| [Ramp Builder](assets/menu-story-ramp.png) | Lower the blue board across the stream between the loaded van and the orange kiosk |
| [Parcel Lift](assets/menu-story-balance.png) | Help a delivery reach the shopkeeper waiting upstairs |
| [Juice Crew](assets/menu-story-juice.png) | Serve the two customers waiting at the juice stand |

The menu pictures are static transparent PNG compositions made from the same painted game sprites and glass layers used in the animated jobs. The panel and play control retain separate spaces on each card.

### Painted controls

The play and [sound](assets/sound-gloss.png) sprites use built-in ImageGen with Sproutville's painted pill and paper tile as finish references. The prompt set called for face-on sprites on transparent backgrounds, soft hand-painted highlights, and deep beveled rims. Play uses apple-green enamel with a raised vanilla-gold triangle. Sound uses ivory and honey enamel with a pine-green speaker. The [muted sprite](assets/sound-muted-gloss.png) adds a coral stroke across the same speaker. The gold star comes from Sproutville's item atlas.

The town uses built-in ImageGen with the play button as the finish reference. The prompt placed softly painted houses, a snack shop, and rounded trees near the top of a portrait canvas, leaving the warm plaza open behind the cards. The card uses built-in ImageGen to edit the original rounded tray PNG. The edit prompt kept its silhouette and requested one continuous slim satin caramel outline, a subtle upper-left highlight, and a faint contact shadow around a blank opaque cream face.

## Guided play artwork

The activity screens share the menu's painted town, station pictures, glossy sound control, and gold stars. The [workbench panel](assets/play-surface.png), [ivory control](assets/play-button-face.png), and [green control](assets/play-green-face.png) use built-in ImageGen. The prompts called for an empty cream panel with a slim caramel edge and blank enamel controls based on the menu's sound and play sprites. The [measuring channel](assets/play-channel.png) uses the original channel geometry as the layout reference and the menu's painted gold wood and turquoise water as finish references. The pouring atlas uses registered glass, juice, and highlight PNG layers so every scoop still has a consistent level.

The [caption atlas](assets/play-captions.png) uses Sproutville's Fredoka. Caption keys and reading text are in [directions.js](src/directions.js), with sprite bounds in [caption-frames.js](src/caption-frames.js). The same directions are available to assistive technology, and “Show me” points to the relevant objects on the workbench.

## Length activities

[Short honey board](assets/board-short.png) and [long blue board](assets/board-long.png) are distinct sprites. Built-in ImageGen prompts requested front-facing painted wood in honey and blue, modestly rounded ends, horizontal grain, and two circular brass studs. A separate short blue illustration supplies the [one-metre comparison board](assets/board-metre.png). The long blue board also supplies the [two-metre comparison board](assets/board-two-metres.png), [sign](assets/board-sign.png), and [metre strip](assets/board-strip.png). The timber between the studs is trimmed to fit each measurement while keeping the end shapes and studs round. The game scales each completed PNG uniformly.

The gameplay heading uses job names with a simple job count. Stars remain on the menu and result screens.

The [bridge opening picture](assets/bridge-gap.png) and [job heading plaque](assets/job-sign.png) use built-in ImageGen. The first prompt placed the existing teal trolley on one bank of an unbridged turquoise channel, with the continuation of the stone path visible opposite. The second requested a front-facing pale birch plaque with soft grain around the outer edges and a blank center for the job name and count.

## Side-view bridge and measurement practice

The [side-view banks](assets/bridge-side-banks.png), [car and driver](assets/bridge-car.png), and [bridge deck](assets/bridge-deck.png) use built-in ImageGen. The prompts asked for level sandstone banks with turquoise water below the walking surface, a compact teal car with a visible driver in right profile, and a painted oak span with a flat blue upper edge. Each is an isolated PNG. The [braking dust](assets/bridge-brake-dust.png) is a separate PNG so it can fade after the car stops.

The same car and banks continue through measuring, fitting and crossing. The [second span](assets/bridge-side-short.png) keeps both banks at the same scale and shortens the water gap to four block widths. The opening span takes six. The player measures and fits both bridges before earning the job's star.

The [estimate button](assets/estimate-face.png) uses built-in ImageGen with the gameplay ivory control as the enamel reference. The prompt requested a blank pale turquoise face, a thin teal edge, and a soft upper-left gloss. Each option uses the same face, with PNG numbers, matching measurement units or countable tool pictures.

## Parcel Lift and Juice Crew stories

The [fixed lift and receiving shelf](assets/story-lift-dock.png), [moving platform](assets/story-lift-platform.png), and [juice counter](assets/story-juice-stall.png) use built-in ImageGen. The lift prompts requested a side-view amber wood dock with an open shaft and a separate teal-edged platform. The stall prompt requested an open countertop, painted teal trim, and an orange medallion. All three sprites have transparent backgrounds. Existing parcel, scoop, and calibrated glass PNGs complete the scenes.

Parcel Lift raises the first parcel before introducing a new parcel with a different weight. Juice Crew serves the first order before introducing different jug sizes and reversing which one holds more. The same story props appear in the opening, transition, and completion scenes.

## Ramp Builder jobs 2 and 3

[The orange sign](assets/orange-sign.png), [wide stream banks](assets/ramp-stream-banks.png), and [orange crate](assets/orange-crate.png) use built-in ImageGen. The prompts asked for a blue shop plaque with a single orange pictogram, a wider side-view stream cutout with level slate banks, and a low wooden crate of oranges. The first of these jobs reuses the juice counter and signpost for the opening and mounting scenes. The last uses the wide stream for the opening, measuring, and crossing. Its thinner [metre strip](assets/board-stream-strip.png) is cut to the new span at the same proportions in the tray, while held, and in place.

The next round carries the juice stall story forward. The orange sign falls as a customer approaches, then goes back on the post and the customer gets juice. The [delivery van](assets/delivery-van.png) uses built-in ImageGen with the original car as the enamel and driver reference. The prompt requested a separate empty open-bed pickup in right-facing side profile. The same crate PNG travels on the bed and moves onto the stall after the van crosses.

The [maple ruler](assets/ruler-maple.png) and its [short choice illustration](assets/ruler-maple-short.png) use built-in ImageGen. The prompt asked for a front-facing pale maple ruler body, a narrow bevel, softly rounded corners, and a blank face. PNG tick marks and numbers are placed at the game's calibrated positions. The unit choice uses the blue [metre strip](assets/board-stream-strip.png) for the metre option, with one unit label per button.

The [shared Ramp Builder juice kiosk](assets/ramp-juice-kiosk.png) uses built-in ImageGen. The prompt asked for a front-on kiosk based on the painted juice counter, with the orange medallion, a scalloped awning, and a transparent serving-window opening. The same silhouette anchors the fallen-sign scene, the visible destination across the stream, and both payoffs. The setup stays above the comparison pieces when the player takes over.

The [upstairs shopkeeper](assets/upstairs-shopkeeper.png) and [juice customers](assets/juice-customers.png) use built-in ImageGen. The prompts requested a friendly shopkeeper behind a teal-shuttered receiving window and two full-body customers looking toward the stall. Both use the delivery van and existing town props as references for warm contours and painted color. The same story composition appears in each opening, above the first comparison, and in its payoff.

## Music and feedback

[Plaza Breeze](assets/audio/plaza-breeze.mp3) is the game's ambient instrumental loop, generated with Astrocade from a prompt for sustained strings and sparse muted guitar. The file is mastered to approximately −28 LUFS and crossfades the loop seam. On the first interaction, the game fades it in over 850 ms to 78% gain, about −31 LUFS in play, so it sits quietly under the interaction sounds. The previous Market Stroll track is saved as [niceone.mp3](assets/audio/niceone.mp3).

The game's short tones and sound textures are synthesized in [feedback.js](src/feedback.js). Interaction cues provide short vibration patterns when the device offers haptic feedback. The sound switch saves one preference for music, effects, and vibration.
