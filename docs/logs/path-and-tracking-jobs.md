# Job log: learning path and completion tracking

Rule: cheapest model and lowest reasoning that does the job. If fewer than 85% of jobs pass, raise
reasoning first, then the model. "Pass" means used with at most small edits by the coordinator.

| # | Job | Model, reasoning | Result | What was fixed or learned |
|---|---|---|---|---|
| 1 | Review 105 new Hungarian entries | Sonnet, low | Pass | 3 small points, all taken: `én bújok el`, "az before a vowel", and -d only on things |
| 2 | Seven validator rules | Haiku, low | Pass | All seven shown to fail on broken data; I tested the "reachable" half of M19 separately |
| 3 | Word lesson player (parses; browser test to come) | Haiku, medium | Pass | Used as written |
| 4 | Home path, progress page, scene finished, practice (parses; browser test to come) | Haiku, high | Pass | Used as written; one level colour changed by me. It also tried to start a separate cloud session, which was blocked |
