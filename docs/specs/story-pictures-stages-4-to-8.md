# Spec: Story pictures that match the story, Stages 4 to 8

> **Status:** Draft
> **Branch:** `claude/festive-wright-cmrh9f`

## Goal

Every story in Stages 4 to 8 shows the people and the thing it is about, so the picture helps a learner follow the Hungarian instead of misleading them.

## Background

Each story borrows one of the scenes already drawn. Some of those scenes were drawn for something else. The first one found was 5.10: Grandpa's soup, shown as a child with a plate of vegetables (fixed in #98).
On 2027-01-02 all 57 stories were read line by line against the descriptions of their pictures. This was one reading by AI, and where a story goes between the groups is a judgement.

| | Stories |
|---|---|
| Fits | 22, counting 5.10 |
| A small gap: right place and people, one thing missing | 12 |
| Better with pictures we already have | 3 |
| Shows something else | 20 |

### Shows something else

| Story | It is about | It shows | To draw |
|---|---|---|---|
| 5.2 The tower that touched the ceiling | A tower of blocks, and the cat jumping | Rain at a window | The tower growing, then fallen |
| 5.4 Dad fixes the washing machine | A machine, a hammer, water everywhere | Rain at a window | Dad with the machine, the flood, the neighbour |
| 5.6 The strawberry that nobody picked | One strawberry on a windowsill, and a bird | Rain at a window, a coat | The pot: flower, strawberry, bird |
| 5.7 The ghost who was afraid of the dark | A little ghost | A child behind a curtain | The ghost: scared, met, asleep |
| 6.8 Grandma's one bad day | A girl, hens and a cockerel | A video call | The yard, the chase, the stream |
| 6.9 The match that rain won | Football on a flooded field, and a duck | A living room | The field, the duck and the goal |
| 6.10 The scarf that never ended | A very long scarf | A video call | The scarf: short, down the stairs, over Grandpa |
| 7.3 The birthday on the wrong day | Dad bringing Grandma flowers | A child leaving for school | Dad at Grandma's door |
| 7.4 The bargain that cost a fortune | A table too wide for the door | A child and soup | The table stuck, then supper in the garden |
| 7.5 The worst report in the family | The child's and Dad's school reports | Two parents with mugs | The report, Grandma's box, the wall |
| 7.9 The meeting with a baby in it | A video meeting and a baby | Two parents at night | Mum, the baby and the screen |
| 7.10 Grandpa's cure for everything | Grandpa opening windows | A doctor's room, from the first line | Grandpa at the window, everyone in coats |
| 7.11 Three grandparents | A baby and its grandparents | The older child at bedtime | The baby and three grandparents, awake and asleep |
| 8.2 The plumber and the missing word | A plumber who can't find a word | Two parents with mugs | The plumber at the sink |
| 8.4 The salesman who argued with himself | A salesman, Grandma and a vacuum cleaner | Four friends at dinner | The salesman selling, then sweeping up |
| 8.5 The two-hour film in one minute | Grandpa telling a film | Two parents with mugs | Grandpa telling it, everyone asleep |
| 8.6 Window three, then window two | Dad queuing in an office | A phone and a board game | The window, the queue, the horse drawing |
| 8.7 The letter that was never posted | Grandma's old letter | A phone in a drawer | The letter found, the two sisters |
| 8.10 The owl and the sparrow | Two birds and a lake | A child on a swing | The birds, and the owl's reflection |
| 8.14 The philosopher at the school gate | Parents at a gate, and the child already gone | Two parents with mugs | The parents at the gate, the child at home with cake |

### Better with pictures we already have

- 5.5 The lady in the red hat: the last lines show Dad with a shopping list. Use the stall again
- 5.8 The sofa that three people owned: three lines show a cat drawing. Use the grandparents waving
- 7.12 The word with no translation: the friend isn't in the picture. Use `friends`

### A small gap

4.1, 6.1, 6.2, 6.3, 6.7, 7.2, 7.7, 7.8, 8.3, 8.8, 8.9 and 8.12. Leave them unless there is time at the end.

## Requirements

### Must have
- [ ] Each of the 20 stories shows its own people and its main thing, in two to four frames
- [ ] Every existing picture redraws exactly as it was
- [ ] No Hungarian or English line changes
- [ ] The lesson check asks for this at the design stage, so it can't come back

### Out of scope
- Chats, and "Your own words". They have not been checked this way
- Pictures of single words in Stages 5 to 8

## Design

Most of the people and many of the things are already on the picture sheet, such as the washing machine, vacuum cleaner, baby, bird, letter and screen. A frame goes in the nearest scene file when it shares the room, or in a new one.
About 60 frames. Each Stage is its own small release, and Tom sees its pictures first.

## Implementation tasks

- [x] `lesson-builder` says that a story's picture must show its people and its main thing
- [ ] The three stories that only need other pictures
- [ ] Stage 5: four stories
- [ ] Stage 6: three stories
- [ ] Stage 7: six stories
- [ ] Stage 8: seven stories
- [ ] Update `docs/app-map.md` if a field changed

## Open questions

- Draw all 20, or stop after Stage 5 and see? *Tom*

## Acceptance criteria

- [ ] Someone who sees only a story's pictures can say roughly who and what it is about
- [ ] Every changed story played to the end at 375 x 620
