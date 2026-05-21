import { test, expect } from "@playwright/test";

// TC00028 — Happy path guided onboarding sequence advances through all suggested replies and stores each selection
test.describe("Happy path guided onboarding sequence advances through all suggested replies and stores each selection", () => {
  test("TC00028", async ({ page }) => {
    test.setTimeout(180000);

    // Step 1 — Navigate to the application URL
    await page.goto("https://digital-onboarding-fe.bravesky-d9f9eeb7.eastus2.azurecontainerapps.io/onboard?journey=retail");

    // Step 2 — Click the New Onboarding menu link
    await page.getByRole("link", { name: /New Onboarding/i }).click();

    // Step 3 — Click the Start Onboarding button
    await page.getByRole("button", { name: /Start Onboarding/i }).click();

    // Step 4 — Click Skip and Continue
    await page.getByRole("button", { name: /Skip.*Continue|Skip & Continue/i }).click();

    // Chat is ready with the first set of suggested replies
    await expect(page.getByText(/Suggested replies/i)).toBeVisible({ timeout: 20000 });

    // Helper: expand suggestions if collapsed, click the matching reply, and verify it
    // is echoed in the chat transcript before proceeding to the next step.
    const selectSuggestedReply = async (pattern: RegExp) => {
      const showSuggestions = page.getByRole("button", { name: /Show suggestions/i });
      const reply = page.getByRole("button", { name: pattern }).first();

      // Expand suggestions panel if it is collapsed
      try {
        await expect(reply).toBeVisible({ timeout: 5000 });
      } catch {
        if (await showSuggestions.isVisible({ timeout: 3000 }).catch(() => false)) {
          await showSuggestions.click();
        }
        await expect(reply).toBeVisible({ timeout: 20000 });
      }

      const replyText = (await reply.innerText()).trim();
      await reply.click();

      // Selection is stored in the chat transcript
      await expect(page.getByText(replyText, { exact: false })).toBeVisible({ timeout: 20000 });
    };

    // Step 5 — Select "Personal Checking Account"
    await selectSuggestedReply(/Personal Checking Account/i);

    // Step 6 — Acknowledge the process
    await selectSuggestedReply(/I understand the process, please proceed/i);

    // Step 7 — Provide employment & income details
    await selectSuggestedReply(/I am salaried at Goldman Sachs as Software Engineer/i);

    // Step 8 — Provide SSN / tax / citizenship details
    await selectSuggestedReply(/My SSN is 000-00-0000, I am a US citizen, tax residency United States/i);

    // Step 9 — Accept terms and provide nominee
    await selectSuggestedReply(/I accept terms and privacy policy, nominee is Sarah/i);

    // Flow has completed — application should enter review or confirmation state
    await expect(
      page.getByText(/Application Under Review|Thank you|Onboarding Complete|submitted/i).first()
    ).toBeVisible({ timeout: 30000 });
  });
});