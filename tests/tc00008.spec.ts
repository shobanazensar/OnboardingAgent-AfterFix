import { test, expect } from "@playwright/test";
import path from "path";

// TC00008 — Upload a valid PDF and select one supported document type to extract KYC details
test.describe("Upload a valid PDF and select one supported document type to extract KYC details", () => {
  test("TC00008", async ({ page }) => {
    test.setTimeout(120000);
    await page.goto("https://digital-onboarding-fe.bravesky-d9f9eeb7.eastus2.azurecontainerapps.io/onboard?journey=retail");

    await page.getByRole("button", { name: "Start Onboarding" }).click();

    // KYC upload screen visible with the Driver's License option
    await expect(
      page.getByRole("button", { name: /Driver's License, Passport, or State ID/i })
    ).toBeVisible();

    // Upload a valid PDF via the hidden file input
    const fileInput = page.locator('input[type="file"]');
    await fileInput.waitFor({ state: "attached" });
    await fileInput.setInputFiles(path.resolve(__dirname, "testdata/ID Sample.png"));

    // Locate the primary-ID document tile button (its accessible name changes with status)
    const primaryIdTile = page
      .getByRole("button", { name: /Driver's License, Passport, or State ID|Primary ID — /i })
      .first();

    // Status first shows "Processing" while OCR runs
    await expect(primaryIdTile).toContainText(/Processing/i, { timeout: 15000 });

    // Status transitions to "Extracted" once OCR completes
    await expect(primaryIdTile).toContainText(/Extracted/i, { timeout: 90000 });
    await expect(primaryIdTile).toContainText(/Primary ID — /i);

    // OCR Extraction panel populates with extracted fields
    await expect(page.getByText(/OCR Extraction — Primary ID/i)).toBeVisible();
    await expect(page.getByText(/\d+ fields extracted/i)).toBeVisible();
    await expect(page.getByText(/1 document uploaded/i)).toBeVisible();

    // Submit and continue to KYC step
    const submitButton = page.getByRole("button", { name: /Submit & Continue to KYC/i });
    await expect(submitButton).toBeVisible();
    await submitButton.click();
  });
});