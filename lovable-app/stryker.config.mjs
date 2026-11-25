// StrykerJS mutation tests: it plants small bugs in the code that decides whether a lead is stored and what the
// Advisor says, and checks that a test fails for each one. Run it before a deploy, not on every commit:
//   bun run test:mutation      (on the owner's laptop wrap it in ~/.claude/scripts/heavy.mjs; it is CPU heavy)
// Report: reports/mutation/index.html. A surviving mutant is a bug the tests would not catch; read each one, then
// add a test or mark it as noise in the report notes, never lower the thresholds to pass.
/** @type {import("@stryker-mutator/api/core").PartialStrykerOptions} */
export default {
  testRunner: "vitest",
  plugins: ["@stryker-mutator/vitest-runner"],
  vitest: { configFile: "vitest.config.ts" },
  mutate: [
    "deploy/lib/lead.js",
    "deploy/lib/advisor.js",
    "src/lib/advisor-script.ts",
    "src/lib/advisor-answers.ts",
  ],
  coverageAnalysis: "perTest",
  ignoreStatic: true,
  reporters: ["clear-text", "progress", "html", "json"],
  htmlReporter: { fileName: "reports/mutation/index.html" },
  jsonReporter: { fileName: "reports/mutation/mutation.json" },
  thresholds: { high: 80, low: 60, break: null },
  concurrency: 4,
  timeoutMS: 10000,
  tempDirName: ".stryker-tmp",
  ignorePatterns: [
    ".output",
    ".wrangler",
    ".tanstack",
    ".nitro",
    "dist",
    "reports",
    "deploy/public",
  ],
};
