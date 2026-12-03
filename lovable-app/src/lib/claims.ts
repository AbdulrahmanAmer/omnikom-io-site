/**
 * Claims omnikom.io may show only after doc/claims-register.md (main repo) marks them APPROVED or REWORDED.
 * false = the claim renders nothing (project rule). Flip one to true only when the owner approves it there.
 */
export const CLAIMS: { recordsAllowance: boolean; seatTotals: boolean } = {
  /** C-20 (NEEDS-PROOF): "Up to 10,000 skip-traced records per caller monthly". */
  recordsAllowance: false,
  /** C-26 (PROPOSED): Advisor seat totals such as "3 callers = $3,897 per month". */
  seatTotals: false,
};
