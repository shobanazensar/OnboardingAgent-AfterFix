import { test, expect } from "@playwright/test";
import path from "path";

// TC00011 — Reject an unsupported file format on the KYC upload screen
test.describe("Reject an unsupported file format on the KYC upload screen", () => {
  test("TC00011", async ({ page }) => {
    await page.goto("https://digital-onboarding-fe.bravesky-d9f9eeb7.eastus2.azurecontainerapps.io/onboard?journey=retail");

    await page.getByRole("button", { name: "Start Onboarding" }).click();

    // KYC upload screen visible with the Driver's License option
    await expect(
      page.getByRole("button", { name: /Driver's License, Passport, or State ID/i })
    ).toBeVisible();

    // The dropzone advertises only the supported formats
    await expect(page.getByText(/JPG, PNG, PDF/i)).toBeVisible();

    // The native file input restricts selection to supported formats only —
    // unsupported extensions like .txt are rejected by the picker.
    const fileInput = page.locator('input[type="file"]').first();
    await fileInput.waitFor({ state: "attached" });
    const accept = await fileInput.getAttribute("accept");
    expect(accept).not.toBeNull();
    expect(accept!.toLowerCase()).not.toContain(".txt");
    expect(accept!.toLowerCase()).toMatch(/\.pdf/);

    // Upload a PDF that the OCR pipeline cannot extract structured fields from.
    // Expectation: the app should surface a clear ERROR message to the user
    // (e.g. "unsupported", "invalid", "could not be processed", "rejected", "failed").
    // Today the app only shows an info note ("No structured fields extracted…")
    // and silently accepts the upload — so this assertion is expected to fail
    // until a proper error message is implemented.
    const pdfPath = path.join(__dirname, "testdata", "test.pdf");
    await fileInput.setInputFiles(pdfPath);

    // Wait for the upload to finish processing.
    await expect(page.getByText(/Document uploaded/i)).toBeVisible({ timeout: 30000 });

    // An explicit error/rejection message must be visible to the user.
    await expect(
      page.getByText(/unsupported|invalid|rejected|failed|could not be processed|error/i)
    ).toBeVisible({ timeout: 5000 });

    // And the OCR Extraction Results panel must NOT advance with a success state.
    await expect(
      page.getByRole("button", { name: /Submit & Continue to KYC/i })
    ).toBeHidden();
  });
});