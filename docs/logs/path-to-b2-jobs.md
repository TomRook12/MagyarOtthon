# Job log: the path to B2, part A

> History only. From 2026-12-28 jobs from every repo go in one shared log, the private **Agent job log** page, used
> through the `agent-job-log` skill. These jobs have been copied there.

Rule: cheapest model and lowest reasoning that does the job (Haiku before Sonnet before Opus, low before medium before
high), in parallel where jobs don't share files. If fewer than 85% of a kind of job pass, raise reasoning first, then
the model. "Pass" means used with at most small edits by the coordinator.

| # | Job | Model, reasoning | Result | What was fixed or learned |
|---|---|---|---|---|
| 1 | Content, step screens, review by sentence, rules T1 to T10 | Coordinator | n/a | Built before the log was started. Own testing found a silent story and an untaught `az` |
| 2 | Decision record and ADR 0012 | Haiku, low | Partial | Clear and well shaped, but 4 claims were not true of the code and one rejected option was made up. Corrected |
| 3 | Glossary, CLAUDE.md, skills and agents | Haiku, low | Pass | Three small corrections |
| 4 | Review of the Stage 2 Hungarian | Haiku, low | Fail | Its only finding was wrong: it called `Kérem a tejet!` formal. Not trusted to clear the rest, so run again with more reasoning and planted mistakes |
| 5 | App map, architecture and conventions | Haiku, low | Pass | One line corrected |
| 6 | Second review of the Stage 2 Hungarian, with six planted mistakes | Haiku, medium | Pass | Found all six, and 3 real word-order points (4 phrases changed). 3 of its pronunciation points were wrong and refused. Use Haiku, medium for this job from now on |
| 7 | Test the new level by hand | Haiku, low | Partial | Found one real fault (Report unlocked the story questions early, fixed), but left most chat branches and five steps untested. Rest given to Haiku, medium |
| 8 | Test chat branches, leaving and Report mid-step | Haiku, medium | Pass | All 14 replies and both sizes covered. Found the story stuck after Report, and a read-back list that scrolled. Both fixed |
| 9 | 78 clips | Coordinator (scripts) | Partial | 15 of 66 lines failed their check first time; 13 passed when cut out of a longer phrase. Two in the child voice still fail: `c-offer` (heard as sajtót) and `t-5` (heard as lebest). Nobody has listened to any of them yet |

Delegated jobs: 4 of 7 passed. By reasoning level: Haiku, low 2 of 5; Haiku, medium 2 of 2. Low was below 85%, so
delegated work starts at **Haiku, medium** from here. Low is still fine for plain updates to existing docs.
