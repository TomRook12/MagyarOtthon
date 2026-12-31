// Who speaks in the Path's Hungarian: the name shown on screen, the side of the screen, and the voice that says
// the line. A line's `who` picks its speaker: "child" is the child; "parent" and "praise" are the parent. The app
// reads PEOPLE for the labels and sides, and the voice script (.claude/skills/hungarian-voice/generate.py) reads
// PEOPLE and VOICES for the clips, so a change here reaches the screen and the clips made after it.
export const PEOPLE={
  parent:{name:"You",side:"right",voice:"parent"},
  praise:{name:"You",side:"right",voice:"parent"},
  child:{name:"Your child",side:"left",voice:"child"},
  // From Stage 4: grown-ups who are not you. A line carries the name shown (Grandma, The doctor).
  man:{name:"A man",side:"left",voice:"man"},
  woman:{name:"A woman",side:"left",voice:"woman"},
};
// Speech settings per voice. Above 1 is slower, for a beginner. The child's speech is raised and sped up
// from a longer take, so the clip stays about a second or more.
export const VOICES={
  parent:{lengthScale:1.3},
  child:{lengthScale:2.25,pitchUp:1.25},
  man:{lengthScale:1.3},
  woman:{lengthScale:1.3},
};
// From Stage 8 other people's lines in chats, and every story line, are said at normal speed: the slow settings above
// divided by SLOWED. "Slower" in the app plays the same clip that much slower, so no second clip is needed.
export const NORMAL_SPEED=["s8"], SLOWED=1.3;
// Which voice each named speaker has. The build stops at a name that is not here, so nobody is given a voice by accident.
export const SPEAKERS={
  child:["Your child","The cat","The boy","The girl","The ghost"],
  man:["Dad","Grandpa","The man","The stallholder","The waiter","The frog","The prince","The neighbour"],
  woman:["Mum","Grandma","The lady","The teacher","The nurse","The doctor","The boss","Kata","Eszter"],
};
