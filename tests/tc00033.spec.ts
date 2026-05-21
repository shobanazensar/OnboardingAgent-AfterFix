import { test, expect } from "@playwright/test";

// TC00033 — Selecting a blank suggested reply does not advance the guided onboarding flow
test.describe("Selecting a blank suggested reply does not advance the guided onboarding flow", () => {
  test("TC00033", async ({ page }) => {
    await page.goto("https://digital-onboarding-fe.bravesky-d9f9eeb7.eastus2.azurecontainerapps.io/onboard?journey=retail");

    await page.getByRole("button", { name: "Start Onboarding" }).click();
    await page.getByRole("button", { name: /Skip & Continue/i }).click();

    // Chat appears with suggested replies
    await expect(page.getByText("Suggested replies")).toBeVisible({ timeout: 15000 });

    const replyInput = page.getByPlaceholder(/Type your response/i);
    await expect(replyInput).toBeVisible();

    // Attempt to send a blank reply — flow must not advance
    await replyInput.fill("");
    await replyInput.press("Enter");

    // Initial greeting and the original suggested replies remain visible
    await expect(page.getByText(/Hello, I'd like to start onboarding\./i)).toBeVisible({ timeout: 10000 });
    await expect(
      page.getByRole("button", { name: /I want to open a personal checking account/i })
    ).toBeVisible({ timeout: 10000 });

    // Now attempt to send INVALID input — whitespace-padded gibberish that is not
    // a meaningful name/data payload. The app should reject it and display a
    // validation/error message to the user (e.g. "invalid", "please enter a valid",
    // "not recognized", "error"). Today the app silently accepts the text and
    // even autofills unrelated form fields (ZIP), so this assertion is expected
    // to fail until proper input validation is implemented.
    const invalidInput = "   !@#$%   12345   ";
    await replyInput.fill(invalidInput);
    await replyInput.press("Enter");

    // A clear validation/error message must be visible to the user.
    await expect(
      page.getByText(/invalid|not recognized|please enter a valid|please provide|could not understand|error/i)
    ).toBeVisible({ timeout: 5000 });

    // The garbage input must NOT be echoed into the chat transcript as an accepted reply.
    await expect(page.getByText(/!@#\$%/)).toBeHidden();
  });
});