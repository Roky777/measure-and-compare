# Build, Balance & Pour

**Game design document · W19 Measure & Compare · v1.1**

The player helps open a neighbourhood snack cart. They fix its ramp and signs, loads the delivery lift, and fills the juice orders. Each job uses a different gesture and ends with a visible payoff. The ramp carries a delivery, the lift rises when its load balances, and the juice station hands over a finished order.

**Design targets:** Ages 5–6, portrait-first browser play on phones and tablets, touch and mouse, three independently playable stations. Target 60–90 seconds for a starter job. Treat age, timing, and platform assumptions as playtest targets. The required learning sequence for each station is **Compare → Estimate → Measure**.

## 1. What the reference games do well

| Reference | What the child does | How it informs this game |
|---|---|---|
| [KidloLand](https://apps.apple.com/in/app/kidloland-kids-toddler-games/id533412119) | The supplied screenshots show sorting into bins, topping a pizza, tapping balloons, filling a letter slot, and placing a road tile. | Give each screen one obvious object to handle and a visible place to put it. Use the road-tile example as a benchmark for showing how a successful placement changes the scene. |
| [ABC Kids – Tracing & Phonics](https://play.google.com/store/apps/details?id=com.rvappstudios.abc_kids_toddler_tracing_phonics) | Children follow a finger path to trace; the listing reports 50M+ Google Play downloads. | Show one animated gesture at the first interaction, then fade it once the child takes over. This is a usability benchmark from a widely downloaded app. |
| [PBS KIDS measurement games](https://www.pbs.org/parents/measuring) | Happy Camel uses a balance to look for a hidden toy. Down The Tubes makes measurement part of a repair. | Give weighing a reason and let a measured piece fix something the child can see. |
| [Curious George train activity](https://www.pbs.org/parents/things-that-go) | Children add train cars until the trains are the same length. | Make equal units snap end to end so the child sees how counting produces a length. |
| [TapLearn: A Meadow Adventure with Inchy](https://taplearn.co.uk/play/measuring-for-kids) | Compares lengths and heights, measures with cubes and a ruler, uses a balance, and pours cups. | Use as the coverage benchmark. Give our version original jobs, props and reactions, and add explicit estimates and metre tasks. |

The strongest references for the actual measurement mechanics are PBS KIDS and TapLearn. The store download count above belongs to ABC Kids and serves as a popularity signal for its interaction style.

## 2. How a job plays

1. **Compare.** The narrator gives a spoken goal with a short caption. The player taps or moves two objects to compare a property. The objects respond immediately.
2. **Estimate.** Show a single sample unit and up to three large, spoken estimate choices. Keep the full ruler or count hidden until the child picks. Keep their guess visible as a small marker during measuring.
3. **Measure.** The child moves the tool or adds equal units. The game shows the measured result beside the guess. An estimate can be any offered choice and always proceeds to measuring.
4. **Use the result.** The measured object completes the job. Show one short reaction and offer **Next job**, **Replay**, and **Stations**. Give one completion stamp per station. No timer, lives, or streak penalty.

The camera holds the workspace still. The prompt stays at the top and the tool tray stays at the bottom. Each stage activates only its relevant controls. A replay button repeats the current instruction. Drag actions also support tap-select then tap-place, with focusable buttons for keyboard play.

## 3. The three mini-games

### Ramp Builder · Drag and snap

**Job:** Fit a ramp across a gap so a delivery cart can cross.

- **Compare.** Tap the longer of two planks after lining up their left ends. For a signpost round, place both posts on the same ground line and tap the taller one.
- **Estimate.** The starter gap is six blocks long. Show one block and ask “About how many blocks across?” with choices 4, 6, and 8.
- **Measure.** Drag six identical blocks into a continuous row from one end of the gap to the other. A block released over a gap or occupied slot returns to the tray. Accepted placements snap and count aloud. The player fits the matching plank, and the cart rolls across.
- **Progression.** Move from blocks to a zero-aligned centimetre ruler for small props (such as an 8 cm label), then use a 1 m measuring strip twice for a 2 m ramp. Use a new item to practise choosing cm for a small object and m for a larger one. Represent both tools at a consistent scale within each scene.
- **Feedback line:** “You guessed 8 blocks. It took 6. Now the ramp fits!”

### Parcel Lift · Load and balance

**Job:** Balance the delivery lift so it can carry a parcel to the snack cart.

- **Compare.** Drag two same-size parcels onto the balance. The heavier one goes down. Later use a small heavy parcel and a large light parcel, then teach equal weight with level pans.
- **Estimate.** Leave the target parcel on one pan and show one sample counterweight. Ask how many equal weights might balance it. Starter example: choose 2, 4, or 6 for a parcel that balances at 4.
- **Measure.** Add and remove identical counterweights on the other pan. The tilt visibly updates after each change. Read the count when the pans level. The child confirms, the lift rises, and the parcel arrives.
- **Progression.** Start with identical weights and whole numbers. Later introduce comparisons across different-looking parcels and optional labelled equal weights for metric extensions.
- **Feedback line:** “This side went down. It’s heavier. Try one less weight.” Show the tilt as well as saying it.

### Juice Crew · Pour and fill

**Job:** Find which container can serve a big order, then pour the right amount.

- **Compare.** First tap the full, half-full, or empty cup in a set of identical clear cups. Next predict which empty container holds more. Use a tall narrow flask and a short wide jug, so height gives an interesting guess to test.
- **Estimate.** Show one scoop of juice and let the child guess how many equal scoops fill the container. Starter pair: the flask holds 3 scoops; the wide jug holds 5.
- **Measure.** Tap Pour or drag the scoop to add exactly one full scoop. Count each pour aloud. Fill both containers to a visible full line with the same scoop and compare the resulting counts. Once full, the container stops accepting pours. The child chooses the bigger-capacity jug and serves the big order.
- **Progression.** Start with identical vessels at different fill levels. Move to differently shaped vessels and repeat with a larger scoop in a later round to show why the unit must be shared within a comparison.
- **Feedback line:** “The flask held 3 scoops. The jug held 5. The jug holds more.”

## 4. W19 curriculum and progression

| W19 outcome | First encounter | Independent check |
|---|---|---|
| Tall/short and long/short | Ramp Builder, shared ground line or shared left edge | Compare new objects with deliberate starting offsets and line them up first. |
| Nonstandard measures | Ramp blocks, balance weights and juice scoops | Measure a new item with equal units, with no skipped or overlapping length units. |
| Centimetres and metres | Small label on a cm ruler, large ramp with m strips | Pick the appropriate length unit for a pencil or a long table, then measure. |
| Heavy/light and weight | Parcel Lift, watch which pan drops | Compare misleading object sizes and balance a new parcel with equal weights. |
| Full/empty and capacity | Juice Crew, identify fill levels and count pours | Use equal scoops to compare a tall narrow container and a short wide one. |
| Measurement estimates | Predict before using the tool in each station | Record a guess and verify it through the tool, including when the guess differs from the result. |

Each station has a guided, independent and transfer job. The guided job shows the hand gesture once. The independent job changes the objects and quantities. The transfer job targets a misconception or changes the tool. Completion means the child performed the measurement and applied the result. Track first unaided comparisons and measurements separately from assisted completions. Record estimate and measured value together to observe emerging judgement. A near estimate is encouraged without being scored as an exact-answer question.

## 5. Scenes, feedback and accessibility

- **Station menu:** Three illustrated cards named **Build a Ramp**, **Balance a Parcel**, and **Pour Juice**. Each reads its name aloud when focused or selected by the appropriate input. Keep the last station available for replay.
- **Workspace:** Reserve the centre for the tool and props. Use large hit areas, padded drop zones, distinct silhouettes and labels. Show tilt, fill lines and ruler zero with shapes and motion as well as colour.
- **Background music:** The Plaza Breeze loop fades in on the first interaction and stays just audible beneath gameplay cues. The sound switch controls music, effects, and vibration. Audio pauses when the game tab is hidden. See [Audio assets](ASSETS.md#music-and-feedback).
- **First incorrect response:** Re-show the physical evidence (a shared baseline, scale tilt or fill line). **After a repeat:** Animate one valid action and let the child perform the next. No loss sound or failure screen. Offer mute and a reduced-motion equivalent for success and hints.
- **Asset list:** gesture cues and success animations, cart and ramp pieces, signposts, blocks, cm ruler, metre strip, balance pans, parcels, weights, scoop, two jug silhouettes with fill masks, three stamps, and short spoken prompts. Create original art and layouts for each scene.

## 6. Implementation and release scope

**Vertical slice:** Build one starter job at each station with the full compare–estimate–measure loop, then use those three jobs to test whether children can start and measure independently. **W19 release:** Nine authored jobs (three per station), including vertical alignment, zero-aligned centimetres, metre strips, equality on the balance, and the two-container capacity comparison. The nine jobs may contain short sub-rounds to teach paired concepts.

**Shared state:** Station select → compare → estimate → measure → job payoff → replay or next. Keep job records data-driven with scene type, prompts and audio keys, target property, object values, unit, estimates, hint rules and payoff animation. Persist completed job IDs locally.

**Deterministic tools:** Length uses ordered integer unit slots and a shared origin. Balance tilt derives from the signed difference between pan totals. Pouring uses integer scoops and fill masks; keep one capacity per vessel independent of the rendered height. Commit a move once per gesture, allow undo while measuring, and lock during the payoff. Replays start from the same job setup.

**Acceptance checks**

- Each station requires a comparison, allows any estimate, and requires a tool action before delivering the job payoff.
- Length never counts the same slot twice, and measurement starts at the marked zero or shared baseline. A 2 m ramp consumes two 1 m strips.
- The pan with the higher total goes down even when its parcel looks smaller. The lift triggers only at equal totals.
- Every accepted pour adds one scoop. The wide 5-scoop jug holds more than the tall 3-scoop flask. Rapid tapping cannot overflow either.
- Every required action works by touch, mouse and keyboard. The first job is playable with audio muted and with reduced motion.
- During the pilot, observe whether children can repeat the same skill with different objects and explain what they saw with a word, gesture, or demonstration. Revise any screen where children repeatedly need adult help to discover the next action.
