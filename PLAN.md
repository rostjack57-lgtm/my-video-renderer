# "The Amazon River Files": the plan

~63 s, 1080 x 1920, 30 fps. Format change on purpose: a facts short (the script keeps the hook, the "You see," hinge,
a turn, a reason and a statement ending; turn/reason percentages print FIX and are kept). Narration: Kokoro
`am_michael` paced by tools/pace.py; word times `voice/words.json`. One view per script line (14), the camera moving on
every line and re-aiming inside the longest lines, so nothing is held more than ~2.5 s. All sets/positions in WORLD
space; one set: forest (x = 1500).

## Sets and their spots

| Set | Origin | What it is (time of day, light, mood) | Spots (names) | Functions the story calls |
|---|---|---|---|---|
| forest | [1500, 0, 0] | Amazon river bend, warm humid morning; sun through the canopy, green shade, warm haze shafts | `bank`, `river`, `macaw`, `macawLook`, `monkey`, `jaguar`, `jaguarGround`, `canoe`, `bridge`, `canopy`, `canopyLook`, `canopyPerch`, `skylook`, `skyup`, `vista`, `vistaLook`, `walk`, `bigTree` | `heightAt` (flat) |

## The cast

| Name | Who | From (library name or new) | Faces and poses the views need |
|---|---|---|---|
| narrator | the teller, an explorer in a felt cap | `villager` c | talks (mouth on the words), one finger up on the hook, `bob` |
| boatman | a man in the dugout canoe | `villager` a | pulls his paddle (both arms stroke), `bob` |
| macaw | scarlet macaw on the branch over the water | new `macaw` | `wing` opens on its line, `tail` sways, `look` round |
| monkey | small brown monkey on the bank near the canoe | new `monkey` | `ear` flicks, `look` up on "Look up", `chitter` on "they make it" |
| jaguar | jaguar on the fallen log | new `jaguar` | `walk` pads on the log, `crouch` low with ears back on "Cut them down" |
| macawFly | the same macaw in the air over the canopy (views 8, 9, 14) | new `macaw` | `wing` flaps, `tail` sways; its place is staging, a function of t |

## Who speaks on screen

`[[0.0, 4.6, "narrator"]]` — the narrator's mouth flaps on the spoken words of line 1 (retimed from words.json).

## The views (14), timed to the words

`python3 tools/views.py` turns this table into `views.js`. Times are word starts from `voice/words.json`. Each view's
camera (start, end and inner moves) is in `story.js` under `RT.CAMERAS`, by view number.

| # | In (s) | How | Set | Aim at (spot) | What we see | Words |
|---|---|---|---|---|---|---|
| 1 | 0.00 | open | forest | bank | close on the narrator on the bank, finger up; the river and the broken landing behind him | The Amazon River carries ... combined. |
| 2 | 4.60 | W24 | forest | river | out over the water: the river wide, its far bank far off | You see, one in every five mouthfuls ... |
| 3 | 9.60 | D7 | forest | bridge | the broken landing: two piles, a gap, a plank leaning into the water | No bridge crosses it. Not one ... |
| 4 | 13.54 | W24 | forest | canoe | down to the dugout canoe: the boatman pulls his paddle | Thirty million people ... the road is the river. |
| 5 | 16.68 | D7 | forest | macaw | up to the scarlet macaw on the branch; it opens a wing; in close on the head, then wide | About sixteen thousand species ... |
| 6 | 23.12 | D7 | forest | monkey | the monkey on the bank stops and looks up on "Look up" | But the river is the smaller half ... |
| 7 | 25.82 | W30 | forest | skyup | tilt up through the canopy gap to the open sky, then up above the canopy looking out | Above this forest floats another river ... |
| 8 | 30.01 | D7 | forest | canopy | high over the treetops: the canopy breathing, mist in the hollows; re-aim to a crowned tree | You see, every tree here breathes water ... |
| 9 | 35.62 | D7 | forest | vista | the whole forest from high: haze rising off it like steam, the macaw crossing it | Hundreds of billions of trees ... |
| 10 | 42.15 | D7 | forest | skylook | low on the bank looking straight up: clouds crossing the gap | The wind carries it west ... |
| 11 | 45.53 | D7 | forest | canopyLook | the canopy from below the rim, close; a slow drift along the crowns | Then the forest catches that rain ... |
| 12 | 52.09 | W21 | forest | monkey | down fast to the monkey under the canopy; it chitters at the sky | So the trees do not only grow in the rain ... |
| 13 | 55.01 | D7 | forest | jaguar | the jaguar pads a step on the log and crouches low, ears flat | Cut them down ... |
| 14 | 58.11 | D7 | forest | vista | wide: the forest in haze, dimming a shade; the macaw drifting; hold to the end | The rain that fed this forest ... |
