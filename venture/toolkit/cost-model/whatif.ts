// Three what-ifs for costs the cost model leaves out: redoing a wrong month, onboarding a new customer,
// and review and support time that grows with the number of transactions.
// Written by Claude on 10 December 2026 after Codex's second review, to the tests in whatif.test.ts.
// Before that, the same sums were inline in report.ts with no test.
// Nothing here is a line in month(). Each function takes a plan's assumptions, calls month() from model.ts
// (with changed inputs where it has to) and adds one sum. The amounts a caller passes in (onboarding minutes,
// a number of transactions) and the rules themselves (one more pass per refunded month; time in step with
// volume) are illustrations until the founder's own figures replace them.
//
// Added by Claude on 10 December 2026, about 08:55 UTC: the three assumptions are now set, and the last function
// in this file, withThreeAssumptions(), applies them together. They are Claude's picks: the founder went through them in chat that day and kept all three. They are guesses, not evidence, and a timed
// pilot replaces them. They are still not lines in month(): model.ts, its inputs and its figures are unchanged.
// The first three functions stay as they were, for the report's three what-if tables.

import { month, withValue, type Assumptions } from "./model.ts";

export type Redo = {
  /** Share of months refunded (the plan's refundShare). */
  share: number;
  /** One more pass of one month's work: model calls + review + support. Runtime, data and the card fee are not repeated. */
  secondPass: number;
  /** share x secondPass: the extra cost in an average month. */
  extra: number;
  /** Contribution I as the model has it, with the refunded fee only. */
  contribution: number;
  /** Contribution I with the extra cost taken off. */
  withRedo: number;
};

/**
 * What if the work of every refunded month is also done a second time?
 * The second pass repeats the model work, the review and our support time. It holds runtime and data and storage
 * flat and adds no second card fee, so it is less than a whole second month.
 */
export function redo(a: Assumptions): Redo {
  const x = month(a);
  const share = a.inputs.refundShare.value;
  const secondPass = x.modelCost + x.review + x.support;
  const extra = share * secondPass;
  return { share, secondPass, extra, contribution: x.contribution, withRedo: x.contribution - extra };
}

export type Onboarding = {
  minutes: number;
  months: number;
  /** The minutes at the plan's support hourly rate, once. */
  cost: number;
  /** Contribution I in an ordinary month, as the model has it. */
  contribution: number;
  /** Contribution I in the customer's first month: the one-off cost counted on top of that month's support minutes. */
  firstMonth: number;
  /** The same cost spread evenly over the months. */
  costPerMonth: number;
  /** The same minutes spread evenly over the months. */
  minutesPerMonth: number;
  /** The plan's own support minutes a month. */
  supportMinutes: number;
  /** minutesPerMonth minus supportMinutes. Above zero, the spread onboarding alone is more than the plan's support minutes. */
  overSupport: number;
};

/**
 * What if a new customer takes this many minutes of our time to set up, at the support rate?
 * firstMonth counts the cost on top of the plan's support minutes, as if those minutes covered no onboarding.
 * minutesPerMonth and overSupport show the other reading: the same minutes spread over the months and set
 * against the plan's support minutes. Which reading is right is the founder's assumption; none is set.
 */
export function onboarding(a: Assumptions, minutes: number, months = 12): Onboarding {
  if (!Number.isFinite(minutes) || minutes < 0) throw new Error(`onboarding minutes must be zero or more, got ${minutes}`);
  if (!Number.isFinite(months) || months < 1) throw new Error(`months to spread onboarding over must be 1 or more, got ${months}`);
  const x = month(a);
  const cost = (minutes / 60) * a.inputs.supportHourly.value;
  const supportMinutes = a.inputs.supportMinutes.value;
  const minutesPerMonth = minutes / months;
  return {
    minutes,
    months,
    cost,
    contribution: x.contribution,
    firstMonth: x.contribution - cost,
    costPerMonth: cost / months,
    minutesPerMonth,
    supportMinutes,
    overSupport: minutesPerMonth - supportMinutes,
  };
}

/** A number without trailing zeros, to one decimal place. */
const plain = (n: number) => `${+n.toFixed(1)}`;

/** The spread minutes a month, and how far they are over or under the plan's support minutes, in words for the report. */
export function spreadInWords(o: Onboarding): string {
  const over = +o.overSupport.toFixed(1);
  const against =
    over > 0
      ? `${plain(over)} over the plan's ${plain(o.supportMinutes)} support minutes`
      : over < 0
        ? `${plain(-over)} under the plan's ${plain(o.supportMinutes)} support minutes`
        : `the same as the plan's ${plain(o.supportMinutes)} support minutes`;
  return `${plain(o.minutesPerMonth)} a month, ${against}`;
}

export type Volume = {
  lines: number;
  /** lines divided by the lines the plan's monthly price includes: 2 at 800 lines on a 400-line plan. */
  factor: number;
  /** Review + support minutes a month as the model has them: the same at any number of lines. */
  minutesFixed: number;
  /** The same minutes multiplied by the factor. */
  minutesGrown: number;
  /** Contribution I at this number of lines with the model's fixed minutes. */
  fixed: number;
  /** Contribution I at this number of lines with review and support minutes multiplied by the factor. */
  grown: number;
};

/**
 * What if review and support time moved in step with the number of transactions?
 * The model keeps both the same at any volume. Here both are multiplied by lines / included lines.
 * The rule is proportional both ways, so below the included lines it shrinks the time; the report prints only 800 and 1,200.
 */
export function timeInStepWithVolume(a: Assumptions, lines: number): Volume {
  const included = a.inputs.tierIncludedLines.value;
  if (!(included > 0)) throw new Error(`tierIncludedLines must be above 0 to set time in step with volume, got ${included}`);
  const factor = lines / included;
  const review = a.inputs.reviewMinutes.value;
  const support = a.inputs.supportMinutes.value;
  const fixed = withValue(a, "linesPerMonth", lines);
  const grown = withValue(withValue(fixed, "reviewMinutes", review * factor), "supportMinutes", support * factor);
  return {
    lines,
    factor,
    minutesFixed: review + support,
    minutesGrown: (review + support) * factor,
    // month() checks the inputs, so a negative or non-numeric line count is refused there, by name.
    fixed: month(fixed).contribution,
    grown: month(grown).contribution,
  };
}

// ---------------------------------------------------------------------------------------------------------------
// The three assumptions together (Claude's picks, 10 December 2026; guesses).
// ---------------------------------------------------------------------------------------------------------------

export type Picks = {
  /** Share of months done a second time at our cost, whether or not the fee is refunded. Its own figure: the plan's refundShare is not used for it. */
  redoShare: number;
  /** Minutes of our time to set up one new customer, once, paid at the plan's support rate, on top of its support minutes. */
  onboardingMinutes: number;
  /** Months the onboarding cost is spread over. Twelve assumes the customer stays a year, which nothing shows yet. */
  onboardingMonths: number;
  /** True: review and support minutes grow in step with transactions above the plan's included lines. False: held flat at any volume, as month() has them. */
  minutesGrowWithVolume: boolean;
};

/**
 * Claude's picks of 10 December 2026 for a chosen plan: 5% of months redone; 120 onboarding minutes for a new owner
 * (Books, Books checked) and 30 for each new practice client file, spread over 12 months; review and support
 * minutes that grow in step with transactions above the plan's included lines.
 * The other options looked at and not chosen: 10% of months redone; all the onboarding in the first month;
 * minutes held flat at any volume, as month() has them.
 */
export function picksFor(name: "books" | "booksChecked" | "practiceFile"): Picks {
  return { redoShare: 0.05, onboardingMinutes: name === "practiceFile" ? 30 : 120, onboardingMonths: 12, minutesGrowWithVolume: true };
}

export type Combined = {
  lines: number;
  /** How far review and support minutes grow: lines / included lines, and never below 1. It is 1 when the minutes are held flat. */
  factor: number;
  /** Contribution I from month() at this many lines, with the plan's own minutes. */
  model: number;
  /** What the grown review and support minutes add to the month's cost. Zero at or below the included lines. */
  volumeExtra: number;
  /** The redo share of one more pass of this month's model work, review and support, at the grown minutes. */
  redoExtra: number;
  /** One month's part of the onboarding cost. It does not grow with volume and is not repeated in a redo. */
  onboardingPerMonth: number;
  /** model - volumeExtra - redoExtra - onboardingPerMonth. */
  contribution: number;
};

/**
 * One customer's monthly Contribution I at a number of transactions, with the three assumptions applied together:
 * review and support minutes grow in step with transactions above the plan's included lines (when that is switched on);
 * a share of months is done a second time (model work, review and support, as redo() counts a pass, at that month's
 * own minutes); and onboarding minutes at the support rate are spread over a number of months, on top of the
 * support minutes. Runtime, data and storage, refunds and the card fee stay as month() has them.
 * With a redo share of 0, no onboarding minutes and the minutes held flat, it gives month()'s own figure.
 */
export function withThreeAssumptions(a: Assumptions, lines: number, picks: Picks): Combined {
  const { redoShare, onboardingMinutes, onboardingMonths, minutesGrowWithVolume } = picks;
  if (!Number.isFinite(redoShare) || redoShare < 0 || redoShare > 1) throw new Error(`share of months redone must be between 0 and 1, got ${redoShare}`);
  const included = a.inputs.tierIncludedLines.value;
  if (minutesGrowWithVolume && !(included > 0)) throw new Error(`tierIncludedLines must be above 0 to set time in step with volume, got ${included}`);
  // onboarding() refuses minutes below zero and fewer than 1 month, and says the value it got.
  const onboardingPerMonth = onboarding(a, onboardingMinutes, onboardingMonths).costPerMonth;
  // month() checks the inputs, so a negative or non-numeric line count is refused there, by name.
  const atLines = withValue(a, "linesPerMonth", lines);
  const fixed = month(atLines);
  const factor = minutesGrowWithVolume ? Math.max(1, lines / included) : 1;
  const grown = month(withValue(withValue(atLines, "reviewMinutes", a.inputs.reviewMinutes.value * factor), "supportMinutes", a.inputs.supportMinutes.value * factor));
  const volumeExtra = fixed.contribution - grown.contribution;
  const redoExtra = redoShare * (grown.modelCost + grown.review + grown.support);
  return {
    lines,
    factor,
    model: fixed.contribution,
    volumeExtra,
    redoExtra,
    onboardingPerMonth,
    contribution: grown.contribution - redoExtra - onboardingPerMonth,
  };
}
