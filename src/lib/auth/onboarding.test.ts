import { describe, expect, it } from "bun:test";
import {
  buildOnboardingUrl,
  resolveSafeRedirectTarget,
  validateOnboardingPatch,
} from "./onboarding";

describe("validateOnboardingPatch", () => {
  it("accepts a valid angkatan step update", () => {
    expect(validateOnboardingPatch({ angkatan: 2023 })).toEqual({
      ok: true,
      data: { angkatan: 2023 },
    });
    expect(validateOnboardingPatch({ angkatan: "2024" })).toEqual({
      ok: true,
      data: { angkatan: 2024 },
    });
  });

  it("rejects empty or invalid angkatan", () => {
    expect(validateOnboardingPatch({ angkatan: "" }).ok).toBe(false);
    expect(validateOnboardingPatch({ angkatan: null }).ok).toBe(false);
    expect(validateOnboardingPatch({ angkatan: 1980 }).ok).toBe(false);
    expect(validateOnboardingPatch({ angkatan: 2024.5 }).ok).toBe(false);
  });

  it("normalizes optional nimOrNidn and githubUsername", () => {
    expect(validateOnboardingPatch({ nimOrNidn: "  2110511001  " })).toEqual({
      ok: true,
      data: { nimOrNidn: "2110511001" },
    });
    expect(validateOnboardingPatch({ nimOrNidn: "   " })).toEqual({
      ok: true,
      data: { nimOrNidn: null },
    });
    expect(validateOnboardingPatch({ githubUsername: " @@octo-cat " })).toEqual(
      {
        ok: true,
        data: { githubUsername: "octo-cat" },
      },
    );
  });

  it("rejects invalid githubUsername and empty payloads", () => {
    expect(
      validateOnboardingPatch({ githubUsername: "https://github.com/user" }).ok,
    ).toBe(false);
    expect(validateOnboardingPatch({ githubUsername: "bad name" }).ok).toBe(
      false,
    );
    expect(validateOnboardingPatch({}).ok).toBe(false);
  });
});

describe("onboarding redirect helpers", () => {
  it("keeps internal relative redirects and rejects unsafe targets", () => {
    expect(resolveSafeRedirectTarget("/inisiatif-proyek")).toBe(
      "/inisiatif-proyek",
    );
    expect(resolveSafeRedirectTarget("//evil.com")).toBe("/");
    expect(resolveSafeRedirectTarget("https://evil.com")).toBe("/");
    expect(resolveSafeRedirectTarget(null)).toBe("/");
  });

  it("builds onboarding url with redirect and invite params", () => {
    expect(buildOnboardingUrl({})).toBe("/lengkapi-profil");
    expect(
      buildOnboardingUrl({
        redirect: "/inisiatif-proyek",
        invite: "abc",
        email: "user@kampus.ac.id",
      }),
    ).toBe(
      "/lengkapi-profil?redirect=%2Finisiatif-proyek&invite=abc&email=user%40kampus.ac.id",
    );
  });
});
