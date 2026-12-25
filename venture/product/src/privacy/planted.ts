// Step 44: the made-up details of step 31's planted test, for the check that runs on every release (src/learning/releases.ts).
// None belongs to a real person. test/learning/releases.node.ts fails if they and test/privacy/kit.ts differ.
export const PLANTED_DETAILS = {
  person: "Zorvane Quillbeck",
  address: "9182 Fennimarsh Loop, Mesa, AZ 85299",
  secret: "Osprey!Vault-5518",
  phone: "(480) 555-0191",
  email: "zq.fenn@example.org",
  account: "7719 0042 8836",
} as const;
/** The six in one sentence, as a person would write them: an account number is only known as one beside the word. */
export const PLANTED_NOTE = `Paid ${PLANTED_DETAILS.person} 450.00 in October to account ${PLANTED_DETAILS.account}, call ${PLANTED_DETAILS.phone} or ${PLANTED_DETAILS.email}, at ${PLANTED_DETAILS.address}. Password ${PLANTED_DETAILS.secret}.`;

// Assumed by Claude:
// - None.
