import { describe, expect, it } from "vitest";

import {
  analyzeScam,
  calculateQuizScore,
  evaluatePrompt,
  optimizePrompt,
  redactSensitiveContent,
} from "@/lib/scamlens";

describe("SCAMLENS educational rules", () => {
  it("flags a fake KYC message that asks for an OTP and includes a shortened link as critical", () => {
    const result = analyzeScam({
      message: "URGENT: Your bank account will be suspended. Complete KYC now and share your OTP at https://bit.ly/claim",
    });

    expect(result.level).toBe("Critical");
    expect(result.score).toBe(100);
    expect(result.indicators.map((indicator) => indicator.id)).toEqual(
      expect.arrayContaining(["urgency", "secrets", "kyc", "suspension", "impersonation", "short-link"]),
    );
  });

  it("recognizes a prize claim paired with an advance fee", () => {
    const result = analyzeScam({ message: "Congratulations, you won a prize. Pay a processing fee to claim it." });

    expect(result.score).toBe(41);
    expect(result.level).toBe("Medium");
    expect(result.indicators.map((indicator) => indicator.id)).toEqual(expect.arrayContaining(["prize", "payment"]));
  });

  it("leaves a routine appointment reminder at low risk", () => {
    const result = analyzeScam({ message: "Reminder: your clinic appointment is tomorrow at 10:30. Call reception to reschedule." });

    expect(result.score).toBe(0);
    expect(result.level).toBe("Low");
    expect(result.indicators).toHaveLength(0);
  });

  it("redacts codes and credentials before scan text is saved", () => {
    expect(redactSensitiveContent("OTP: 443921; PIN is 2580; password=secret123")).toBe(
      "OTP: [REDACTED]; PIN is [REDACTED]; password=[REDACTED]",
    );
  });

  it("awards full prompt-evaluation points when every requested signal is present", () => {
    const prompt = "You are a cybersecurity analyst. Analyze this message for a college student. Background: A suspicious message claims a missed delivery. Include exactly 3 warning indicators and the reasons for each. Do not invent facts; avoid jargon; limit each reason to 20 words. Return a JSON object with message, indicators, and advice.";

    expect(evaluatePrompt(prompt).total).toBe(100);
  });

  it("keeps optimizer output explicit about each prompt section", () => {
    const prompt = optimizePrompt({ original: "Explain phishing", task: "Explain phishing", audience: "new students", context: "A college safety workshop", format: "Numbered list" });

    expect(prompt).toContain("ROLE\n");
    expect(prompt).toContain("TASK\nExplain phishing");
    expect(prompt).toContain("CONTEXT\nA college safety workshop");
    expect(prompt).toContain("CONSTRAINTS\n");
    expect(prompt).toContain("OUTPUT FORMAT\nNumbered list");
    expect(prompt).toContain("QUALITY REQUIREMENTS\n");
  });

  it("scores the quiz from submitted answers", () => {
    expect(calculateQuizScore([1, 0, 2, 1], [1, 2, 2, 0])).toEqual({ correct: 2, total: 4 });
  });
});