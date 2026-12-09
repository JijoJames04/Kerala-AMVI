# Adding New Mock Papers (YAML Format)

To add a new mock question paper to the site without modifying any Astro, Vue, or TypeScript files:

1. Create a new `.yaml` file inside `src/content/mocks/` (for example, `amvi-mock-paper-02.yaml`).
2. Follow the validated schema enforced by `src/content.config.ts`:
   - `slug`: URL slug (`/exam/<slug>`)
   - `title`, `subtitle`, `paperType` (`full-mock` | `pyq-verified` | `module-drill` | `starter-verified`)
   - `totalQuestions`, `totalMarks`, `durationSeconds` (5400 = 90 mins for 100 Qs)
   - `marksPerCorrect` (1), `negativeMarkPerWrong` (0.3333333333333333)
   - `verifiedQuestionCount`, `sourceCollectionNote`, `lastVerified`
   - `questions`: list of questions with `id`, `number`, `module`, `topic`, `difficulty`, `question`, `options` (4 strings), `correctIndex` (0–3), `explanation`, `memoryTip`, `improvementArea`, and `source` (`siteName`, `url`, `reference`, `verifiedAt`, `status`).
3. Run `bun run verify-mocks` (automatically runs on `bun run build`) — verifies YAML syntax, Zod schema, duplicate IDs/options, answer-key consistency (`isDeleted` vs `correctIndex`), provisional-key notes, and official pace alignment before building `/exam/<slug>`.
