// Words the lesson screens repeat: praise, button names, step kinds, times and results. Plain data and
// functions, no React. A string used in one place stays in that place.

export const PRAISE="Ügyes vagy!";
export const NOT_QUITE="Not quite.";
export const BUTTON={next:"Next",check:"Check",showMe:"Show me",gotIt:"Got it",nearly:"Nearly",could:"I could",slower:"Slower",normalSpeed:"Normal speed",notYet:"Not yet",done:"Done",start:"Start",continue:"Continue",iSaidIt:"I said it",myLine:"That's my line"};
export const LESSON_FINISHED="Lesson finished";
export const STAGE_DONE="You can stop here and it's still yours. A little practice keeps it.";
export const NEEDS_ANOTHER_GO="needs another go";
export const about=n=>`about ${n} minutes`;
export function levelLine(level,done){return done===level.steps.length?`Level finished: ${level.title}`:`${level.title} · ${done} of ${level.steps.length} steps done`;}

// The names of the four word levels, and of the kinds of step after the words and sounds.
export const LEVEL_NAMES=["New","Learning","Sticking","Known"];
export const KIND_NAMES={p:"Pattern",x:"Mix",c:"Chat",t:"Story",o:"Your own words"};
export const STEP_NOTES={p:"One new idea · about 4 minutes",x:"Nothing new · about 4 minutes",c:"A conversation · about 3 minutes",t:"Listen · about 2 minutes",o:"You talk · about 2 minutes"};
