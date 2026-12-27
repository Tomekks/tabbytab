NOW web-app-evaluation
branch: Tomekks/web-app-performance-and-architecture-evaluation
last commit: 628ac6e plans: web-app evaluation findings
changed: plans/web-app-evaluation/web-app-evaluation.md
next task: - [ ] Measure playback and page speed, then give the owner the evaluation with a ranked fix list
next action: Measure playback re-render cost on the largest song (Sheet and Fretboard, production build) and rerun the 2 failed browser tests serially, then give the owner the evaluation
gotcha: Use .context/tmp/pw.config.ts: server on 127.0.0.1:3117, analytics off; start it with npx next start -H 127.0.0.1 -p 3117
