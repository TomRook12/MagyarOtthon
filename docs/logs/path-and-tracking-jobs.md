# Job log: learning path and completion tracking

> History only. From 2026-12-28 jobs from every repo go in one shared log, the private **Agent job log** page, used
> through the `agent-job-log` skill. These jobs have been copied there.

Rule: cheapest model and lowest reasoning that does the job. If fewer than 85% of jobs pass, raise
reasoning first, then the model. "Pass" means used with at most small edits by the coordinator.

| # | Job | Model, reasoning | Result | What was fixed or learned |
|---|---|---|---|---|
| 1 | Review 105 new Hungarian entries | Sonnet, low | Pass | 3 small points, all taken: `én bújok el`, "az before a vowel", and -d only on things |
| 2 | Seven validator rules | Haiku, low | Pass | All seven shown to fail on broken data; I tested the "reachable" half of M19 separately |
| 3 | Word lesson player (parses; browser test to come) | Haiku, medium | Pass | Used as written |
| 4 | Home path, progress page, scene finished, practice (parses; browser test to come) | Haiku, high | Pass | Used as written; one level colour changed by me. It also tried to start a separate cloud session, which was blocked |
| 5 | Join the parts, look at every screen | Coordinator | n/a | Home was a wall of 21 cards: now one level open at a time. Practice button moved to the top. Two texts cut off at 620 px fixed |
| 6 | Update three docs | Haiku, low | Pass | Three small inaccuracies corrected |
| 7 | Test word lessons and path | Haiku, medium | Pass | 104 runs. Found double taps skipping a word and the finish screen, unclear two-letter thumbnails, a tick beside "0 known". Fixed |
| 8 | Test scenes, endings, dates, upgrade, offline | Haiku, medium | Pass | All 16 endings and day 27 right. Found the finish screen hiding lines at 620 px, and damaged saved endings blanking the app. Fixed |
| 9 | Sound lessons: spec, content and rules | Coordinator | n/a | 5 lessons, 24 sounds and spelling rules, 13 extra example words |
| 10 | Language check of sound lessons | Sonnet, low | Pass | 8 points: 6 tips, 1 set of wrong answers, 1 word pair. All taken, one with a different pair |
| 11 | Data rules for sound lessons | Haiku, low | Pass | P7 and P8 added; both shown to fail on broken data |
| 12 | Correct old pronunciation guides | Coordinator | Pass | 17 words in old lessons and scenes. A Sonnet, low check confirmed them and found először; a letter-by-letter script then found és |
| 13 | Sound lesson screens | Haiku, medium | Pass | Worked first time. Coordinator fixed 4 small things after looking: jumping buttons, two labels, a giveaway question |
| 14 | Document sound lessons | Haiku, low | Pass | One small inaccuracy corrected |
| 15 | Test sound lessons | Haiku, medium | Pass | 70 runs, no serious fault. 4 small things fixed; 3 kept on purpose |
| 16 | Make 86 word clips | Haiku, medium (as set at launch) | Partial | All made, but 46 could not be confirmed. Lone words came out badly with this voice |
| 17 | Remake weak clips | Coordinator | Pass | About 35 remade by cutting the word out of a spoken phrase, then checked in context. Nobody has listened to them yet |
| 18 | Join with the new Report feature from main, retest all | Coordinator | Pass | Report also works in word lessons, sound lessons and practice |

Delegated jobs that passed first time: 13 of 14. The clip job was the exception: raising the model would not have helped, the voice was the limit.
