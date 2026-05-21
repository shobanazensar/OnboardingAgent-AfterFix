import { test, expect } from "@playwright/test";

// TC00041 — Continue where I left off resumes onboarding and shows completion message after compliance approval
test.describe("Continue where I left off resumes the saved onboarding at the last incomplete step and shows the completion message", () => {
  test("TC00041", async ({ page }) => {
    test.setTimeout(300000);

    const baseUrl = "https://digital-onboarding-fe.bravesky-d9f9eeb7.eastus2.azurecontainerapps.io";
    const onboardUrl = `${baseUrl}/onboard?journey=retail`;

    // ── Step 1: Navigate to the application URL ──────────────────────────────
    await page.goto(onboardUrl);

    // ── Step 2: Click the New Onboarding menu link ───────────────────────────
    await page.getByRole("link", { name: /New Onboarding/i }).click();

    // ── Step 3: Click Start Onboarding ───────────────────────────────────────
    await page.getByRole("button", { name: /Start Onboarding/i }).click();

    // ── Step 4: Click Skip and Continue ──────────────────────────────────────
    await page.getByRole("button", { name: /Skip.*Continue|Skip & Continue/i }).click();
    await expect(page.getByText(/Suggested replies/i)).toBeVisible({ timeout: 20000 });

    // Helper: expand suggestions if collapsed, click reply, verify in transcript
    const selectSuggestedReply = async (pattern: RegExp) => {
      const showSuggestions = page.getByRole("button", { name: /Show suggestions/i });
      const reply = page.getByRole("button", { name: pattern }).first();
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
      await expect(page.getByText(replyText, { exact: false })).toBeVisible({ timeout: 20000 });
    };

    // ── Step 5: Select "Personal Checking Account" ───────────────────────────
    await selectSuggestedReply(/Personal Checking Account/i);

    // ── Step 6: Acknowledge the process ──────────────────────────────────────
    await selectSuggestedReply(/I understand the process, please proceed/i);

    // ── Step 7: Provide employment & income details ───────────────────────────
    await selectSuggestedReply(/I am salaried at Goldman Sachs as Software Engineer/i);

    // ── Step 8: Provide SSN / tax / citizenship details ───────────────────────
    await selectSuggestedReply(/My SSN is 000-00-0000, I am a US citizen, tax residency United States/i);

    // ── Step 9: Accept terms and provide nominee ──────────────────────────────
    await selectSuggestedReply(/I accept terms and privacy policy, nominee is Sarah/i);

    // Wait for application state to settle and capture the application ID
    await page.waitForTimeout(3000);
    const mainAfterChat = await page.locator("main").innerText().catch(() => "");
    const appIdMatch = mainAfterChat.match(/APP-[A-F0-9]+/i);
    const appId = appIdMatch?.[0] ?? null;

    // ── Step 10: Navigate to Compliance Queue ─────────────────────────────────
    await page.getByRole("link", { name: /Compliance Queue/i }).click();
    await page.waitForTimeout(2000);

    // ── Step 11: Approve the first form in the queue ──────────────────────────
    // If we captured an app ID, locate its row; otherwise fall back to first item
    if (appId) {
      const appRow = page.locator(`text=${appId}`).first();
      if (await appRow.isVisible({ timeout: 3000 }).catch(() => false)) {
        // Click the Approve button in the same card/row as our app ID
        await appRow.locator("..").getByRole("button", { name: /^Approve$/i }).click();
      } else {
        await page.getByRole("button", { name: /^Approve$/i }).first().click();
      }
    } else {
      await page.getByRole("button", { name: /^Approve$/i }).first().click();
    }
    await page.waitForTimeout(2000);

    // Handle any confirmation modal that may appear
    for (const label of ["Confirm", "Yes", "Yes, Approve"]) {
      const btn = page.getByRole("button", { name: new RegExp(`^${label}$`, "i") }).first();
      if (await btn.isVisible({ timeout: 1500 }).catch(() => false)) {
        await btn.click();
        await page.waitForTimeout(2000);
        break;
      }
    }

    // ── Step 12: Navigate back to New Onboarding and click Continue ───────────
    await page.getByRole("link", { name: /New Onboarding/i }).click();
    await page.waitForTimeout(3000);

    const continueBtn = page.getByRole("button", { name: /Continue where I left off/i });
    await expect(continueBtn).toBeVisible({ timeout: 15000 });
    await continueBtn.click();
    await page.waitForTimeout(3000);

    // ── Step 13: Verify "Form complete! Ready for submission" message ──────────
    await expect(
      page.getByText(/Form complete.*Ready for submission|Ready for submission/i).first()
    ).toBeVisible({ timeout: 20000 });
  });
});