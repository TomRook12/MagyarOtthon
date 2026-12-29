// Who speaks in the Path's Hungarian: the name shown on screen, the side of the screen, and the voice that says
// the line. A line's `who` picks its speaker: "child" is the child; "parent" and "praise" are the parent. The app
// reads PEOPLE for the labels and sides, and the voice script (.claude/skills/hungarian-voice/generate.py) reads
// PEOPLE and VOICES for the clips, so a change here reaches the screen and the clips made after it.
export const PEOPLE={
  parent:{name:"You",side:"right",voice:"parent"},
  praise:{name:"You",side:"right",voice:"parent"},
  child:{name:"Your child",side:"left",voice:"child"},
};
// Speech settings per voice. Above 1 is slower, for a beginner. The child's speech is raised and sped up
// from a longer take, so the clip stays about a second or more.
export const VOICES={
  parent:{lengthScale:1.3},
  child:{lengthScale:2.25,pitchUp:1.25},
};
