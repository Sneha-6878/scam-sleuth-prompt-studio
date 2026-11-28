export type RiskLevel = "Low" | "Medium" | "High" | "Critical";

export type ScamIndicator = {
  id: string;
  title: string;
  explanation: string;
};

export type ScamAnalysis = {
  score: number;
  level: RiskLevel;
  indicators: ScamIndicator[];
  actions: string[];
};

export type ScamInput = {
  message: string;
  sender?: string;
  url?: string;
};

const rules: Array<ScamIndicator & { weight: number; pattern: RegExp }> = [
  {
    id: "urgency",
    title: "Urgent or threatening language",
    explanation: "Pressure or threats can make people act before checking a message.",
    pattern: /\b(urgent|immediately|act now|final warning|within \d+ hours?|today only|last chance|expire soon)\b/i,
    weight: 12,
  },
  {
    id: "secrets",
    title: "Request for a secret code or credential",
    explanation: "Legitimate services should not ask you to share an OTP, PIN, or password in a message.",
    pattern: /\b(otp|one[- ]time password|verification code|passcode|pin|password|cvv)\b/i,
    weight: 25,
  },
  {
    id: "kyc",
    title: "KYC verification claim",
    explanation: "Unexpected KYC messages can imitate a real service to collect identity details.",
    pattern: /\bkyc\b.{0,80}\b(update|complete|verify|expire|suspend|blocked|required|pending)\b|\b(update|complete|verify)\b.{0,80}\bkyc\b/i,
    weight: 18,
  },
  {
    id: "suspension",
    title: "Account suspension threat",
    explanation: "A threat to block or suspend an account is a common pressure tactic.",
    pattern: /\b(account|card|wallet|service)\b.{0,70}\b(suspend|block|deactivat|restrict|freeze)\w*\b|\b(suspend|block|deactivat|restrict|freeze)\w*\b.{0,70}\b(account|card|wallet)\b/i,
    weight: 20,
  },
  {
    id: "prize",
    title: "Prize or lottery claim",
    explanation: "Unexpected winnings may be used to lure people into paying a fee or sharing details.",
    pattern: /\b(lottery|won|winner|prize|lucky draw|claim your reward|congratulations)\b/i,
    weight: 23,
  },
  {
    id: "payment",
    title: "Suspicious payment request",
    explanation: "Requests for advance fees, transfers, or urgent payments deserve independent verification.",
    pattern: /\b(processing fee|registration fee|delivery fee|pay now|pay a fee|send money|wire transfer|upi payment|advance payment|claim fee|payment required)\b/i,
    weight: 18,
  },
  {
    id: "personal-info",
    title: "Request for personal or financial information",
    explanation: "Unsolicited requests for identity, banking, or card information can put you at risk.",
    pattern: /\b(aadhaar|pan card|bank details|card number|date of birth|personal information|identity proof|account number|social security|passport details)\b/i,
    weight: 18,
  },
  {
    id: "impersonation",
    title: "Possible bank or government impersonation",
    explanation: "Scammers may borrow the name of a bank, government office, or delivery service to appear official.",
    pattern: /\b(bank|government|tax department|customs|police|revenue department|post office|courier|parcel service)\b/i,
    weight: 14,
  },
];

const shortenerPattern = /(?:https?:\/\/)?(?:www\.)?(?:bit\.ly|tinyurl\.com|t\.co|is\.gd|cutt\.ly|ow\.ly|rb\.gy|shorturl\.at)(?:\/|\b)/i;
const linkPattern = /(?:https?:\/\/|www\.)[^\s<>"']+/i;

export function analyzeScam(input: ScamInput): ScamAnalysis {
  const message = [input.message, input.sender ?? "", input.url ?? ""].join(" ");
  const indicators = rules
    .filter((rule) => rule.pattern.test(message))
    .map(({ id, title, explanation }) => ({ id, title, explanation }));

  const hasLink = linkPattern.test(input.message) || Boolean(input.url?.trim());
  const hasShortLink = shortenerPattern.test(input.message) || shortenerPattern.test(input.url ?? "");

  if (hasLink) {
    indicators.push({
      id: "unknown-link",
      title: "Link included",
      explanation: "A message link cannot be trusted from its appearance alone; check the official site independently.",
    });
  }
  if (hasShortLink) {
    indicators.push({
      id: "short-link",
      title: "Shortened link",
      explanation: "A shortened link hides its destination, making it harder to verify safely.",
    });
  }

  const score = Math.min(
    100,
    rules.reduce((sum, rule) => sum + (indicators.some((indicator) => indicator.id === rule.id) ? rule.weight : 0), 0) +
      (hasLink ? 9 : 0) +
      (hasShortLink ? 22 : 0),
  );
  const level: RiskLevel = score >= 80 ? "Critical" : score >= 55 ? "High" : score >= 30 ? "Medium" : "Low";

  const actions = ["Verify the message through the service's official app or contact details you find independently."];
  if (indicators.some((indicator) => indicator.id === "secrets")) {
    actions.unshift("Never share an OTP, PIN, password, or card security code with anyone.");
  }
  if (hasLink) actions.push("Do not open the link; type the known official address into your browser instead.");
  if (indicators.some((indicator) => indicator.id === "payment" || indicator.id === "prize")) {
    actions.push("Do not pay an unexpected fee to receive a prize, parcel, or job offer.");
  }
  if (level === "High" || level === "Critical") {
    actions.push("Block or report the sender if the claim cannot be verified.");
  }

  return { score, level, indicators, actions: [...new Set(actions)] };
}

export function redactSensitiveContent(value: string): string {
  return value
    .replace(/((?:one[- ]time password|otp|verification code|passcode)\s*(?:is|:|=)?\s*)([a-z0-9]{4,10})/gi, "$1[REDACTED]")
    .replace(/((?:password|passphrase|pin|security code|cvv|card number)\s*(?:is|:|=)\s*)([^\s,;]+)/gi, "$1[REDACTED]");
}

export type PromptTechnique = "zero-shot" | "few-shot" | "role-based" | "context-based" | "structured";

export type LabPromptInput = {
  technique: PromptTechnique;
  task: string;
  exampleOneInput: string;
  exampleOneOutput: string;
  exampleTwoInput: string;
  exampleTwoOutput: string;
  role: string;
  background: string;
  audience: string;
  format: string;
};

export function generateLabPrompt(input: LabPromptInput): string {
  const task = input.task.trim();
  if (input.technique === "few-shot") {
    return [
      "Learn the requested pattern from these examples, then complete the task.",
      `Example 1 — Input: ${input.exampleOneInput.trim() || "[add an example input]"}`,
      `Example 1 — Output: ${input.exampleOneOutput.trim() || "[add the matching output]"}`,
      `Example 2 — Input: ${input.exampleTwoInput.trim() || "[add an example input]"}`,
      `Example 2 — Output: ${input.exampleTwoOutput.trim() || "[add the matching output]"}`,
      `Now: ${task || "[describe the task]"}`,
      "Follow the examples consistently. If a new case is ambiguous, state the uncertainty rather than inventing a rule.",
    ].join("\n\n");
  }
  if (input.technique === "role-based") {
    return [
      `Act as a ${input.role}.`,
      `Task: ${task || "[describe the task]"}`,
      "Use accurate, plain-language explanations and distinguish verified facts from assumptions.",
      input.format ? `Present the response as ${input.format}.` : "Organize the response with clear headings.",
    ].join("\n\n");
  }
  if (input.technique === "context-based") {
    return [
      `Background: ${input.background.trim() || "[add relevant background]"}`,
      `Audience: ${input.audience.trim() || "[describe the audience]"}`,
      `Task: ${task || "[describe the task]"}`,
      "Use only relevant context, explain any necessary assumptions, and tailor the detail to the audience.",
      input.format ? `Output: ${input.format}` : "Output: a concise, clearly organized response.",
    ].join("\n\n");
  }
  if (input.technique === "structured") {
    return [
      `Task: ${task || "[describe the task]"}`,
      "Requirements: Address each part of the task. Do not invent facts; flag missing information.",
      `Output format: ${input.format || "JSON"}`,
      input.format.toLowerCase() === "json"
        ? 'Return valid JSON only, with descriptive keys and no trailing commentary.'
        : "Keep the requested structure consistent from start to finish.",
    ].join("\n\n");
  }
  return [
    `Task: ${task || "[describe the task]"}`,
    "Work from the information provided. Be accurate, direct, and explicit about uncertainty.",
    input.format ? `Output format: ${input.format}` : "Use a concise, easy-to-scan response.",
  ].join("\n\n");
}

export type OptimizerInput = {
  original: string;
  task: string;
  audience: string;
  context: string;
  format: string;
};

export function optimizePrompt(input: OptimizerInput): string {
  const audience = input.audience.trim() || "a general audience";
  const context = input.context.trim() || "Use only details supplied in the original request; do not assume missing facts.";
  const format = input.format.trim() || "A concise response with clear headings";
  return [
    "ROLE\nAct as a careful, knowledgeable assistant for the subject of this task.",
    `TASK\n${input.task.trim() || input.original.trim()}`,
    `CONTEXT\n${context}\nAudience: ${audience}.\nOriginal request: ${input.original.trim()}`,
    "CONSTRAINTS\nStay focused on the task. Do not invent facts or present assumptions as confirmed. Avoid asking for passwords, PINs, or one-time codes. If essential information is missing, state what is needed.",
    `OUTPUT FORMAT\n${format}`,
    "QUALITY REQUIREMENTS\nBe specific, clear, and appropriately detailed. Check that every requested part is addressed and that the final answer follows the requested format.",
  ].join("\n\n");
}

export type PromptCategory = {
  name: string;
  score: number;
  maximum: number;
  note: string;
};

export type PromptEvaluation = {
  total: number;
  categories: PromptCategory[];
  strengths: string[];
  missing: string[];
};

export function evaluatePrompt(prompt: string): PromptEvaluation {
  const words = prompt.trim().split(/\s+/).filter(Boolean);
  const wordCount = words.length;
  const action = /\b(analy[sz]e|write|create|summari[sz]e|explain|compare|identify|evaluate|generate|classify|list|convert|draft|review|describe)\b/i.test(prompt);
  const context = /\b(background|context|scenario|audience|for|about|assume)\b/i.test(prompt);
  const specific = /\d/.test(prompt);
  const detail = /\b(exactly|at least|criteria|include|such as|example|steps|word limit|word count)\b/i.test(prompt);
  const constraintCount = [
    /\bmust\b/i,
    /\b(?:do not|don't|never)\b/i,
    /\bavoid\b/i,
    /\blimit\b/i,
    /\bno more than\b/i,
  ].filter((pattern) => pattern.test(prompt)).length;

  const categories: PromptCategory[] = [
    { name: "Clarity", score: (action ? 12 : 4) + (wordCount >= 10 ? 8 : 2) + (/[.!?:]/.test(prompt) ? 5 : 1), maximum: 25, note: action ? "A clear task is present." : "State a direct action or outcome." },
    { name: "Context", score: (context ? 10 : 0) + (wordCount >= 20 ? 10 : 0), maximum: 20, note: context ? "Background or audience context is included." : "Add relevant background or audience details." },
    { name: "Specificity", score: (specific ? 10 : 0) + (detail ? 10 : 0), maximum: 20, note: specific || detail ? "Some measurable or concrete detail is present." : "Add criteria, an example, or a measurable detail." },
    { name: "Constraints", score: Math.min(15, constraintCount * 5), maximum: 15, note: constraintCount > 0 ? "At least one boundary is stated." : "Specify boundaries, exclusions, or a length limit." },
    { name: "Output format", score: /\b(json|bullet points?|numbered list|table|markdown|schema|output format|format as)\b/i.test(prompt) ? 10 : 0, maximum: 10, note: /\b(json|bullet points?|numbered list|table|markdown|schema|output format|format as)\b/i.test(prompt) ? "A response structure is requested." : "Name the format you want back." },
    { name: "Role definition", score: /\b(?:you are|act as|as a|as an)\b/i.test(prompt) ? 10 : 0, maximum: 10, note: /\b(?:you are|act as|as a|as an)\b/i.test(prompt) ? "A perspective or role is defined." : "Give the assistant a useful role or perspective." },
  ];
  return {
    total: categories.reduce((sum, category) => sum + category.score, 0),
    categories,
    strengths: categories.filter((category) => category.score >= category.maximum * 0.6).map((category) => category.name),
    missing: categories.filter((category) => category.score < category.maximum).map((category) => category.note),
  };
}

export function calculateQuizScore(answers: number[], correctAnswers: number[]): { correct: number; total: number } {
  let correct = 0;
  for (let index = 0; index < correctAnswers.length; index += 1) {
    const answer = answers[index];
    const expected = correctAnswers[index];
    if (answer !== undefined && expected !== undefined && answer === expected) correct += 1;
  }
  return { correct, total: correctAnswers.length };
}