import { describe, expect, it } from "vitest";
import { scoreClass } from "@/lib/api/client";
import { analyzeSchema, contactSchema } from "@/lib/validation/schemas";
import { config } from "@/lib/config";

describe("scoreClass", () => {
  it("bands scores honestly", () => {
    expect(scoreClass(90)).toBe("high");
    expect(scoreClass(60)).toBe("mid");
    expect(scoreClass(20)).toBe("low");
    expect(scoreClass(null)).toBe("");
    expect(scoreClass(undefined)).toBe("");
  });
});

describe("config flags", () => {
  it("exposes honest integration flags", () => {
    expect(typeof config.clerkConfigured).toBe("boolean");
    expect(typeof config.convexConfigured).toBe("boolean");
    expect(config.apiUrl).toBeTruthy();
    expect(config.clerkConfigured).toBe(Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY));
  });
});

describe("analyzeSchema", () => {
  it("rejects short documents", () => {
    const result = analyzeSchema.safeParse({
      resume_text: "too short",
      job_description: "also short",
    });
    expect(result.success).toBe(false);
  });

  it("accepts a valid analyze request", () => {
    const text = "x".repeat(100);
    const result = analyzeSchema.safeParse({
      resume_text: text,
      job_description: text,
      job_title: "",
      company: "",
    });
    expect(result.success).toBe(true);
  });
});

describe("contactSchema", () => {
  it("requires a valid email and a real message", () => {
    const bad = contactSchema.safeParse({ name: "T", email: "not-an-email", message: "hi" });
    expect(bad.success).toBe(false);
    const good = contactSchema.safeParse({
      name: "Test User",
      email: "test@example.com",
      subject: "",
      message: "A message longer than ten characters.",
    });
    expect(good.success).toBe(true);
  });
});
