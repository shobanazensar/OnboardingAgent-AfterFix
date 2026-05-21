import { Page, Locator } from '@playwright/test';

export default class DashboardPage {
  readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  async goto(url?: string): Promise<void> { await this.page.goto(url || "https://digital-onboarding-fe.bravesky-d9f9eeb7.eastus2.azurecontainerapps.io/"); }

  get formFieldInput(): Locator {
    return this.page.getByPlaceholder('Search applications…');
  }

  async enterFormField(value: string): Promise<void> {
    await this.formFieldInput.fill(value);
  }

  get submitButton(): Locator {
    return this.page.getByRole('button', { name: '3' });
  }

  async clickSubmit(): Promise<void> {
    await this.submitButton.click();
  }

  get submitButton2(): Locator {
    return this.page.locator('button').nth(1);
  }

  async clickSubmitButton2(): Promise<void> {
    await this.submitButton2.click();
  }

  get submitButton3(): Locator {
    return this.page.getByRole('button', { name: 'New Retail' });
  }

  async clickSubmitButton3(): Promise<void> {
    await this.submitButton3.click();
  }

  get submitButton4(): Locator {
    return this.page.getByRole('button', { name: 'Review Queue' });
  }

  async clickSubmitButton4(): Promise<void> {
    await this.submitButton4.click();
  }

  get submitButton5(): Locator {
    return this.page.getByRole('button', { name: 'Batch Upload' });
  }

  async clickSubmitButton5(): Promise<void> {
    await this.submitButton5.click();
  }

  get submitButton6(): Locator {
    return this.page.getByRole('button', { name: 'View all' });
  }

  async clickSubmitButton6(): Promise<void> {
    await this.submitButton6.click();
  }

  get naLink(): Locator {
    return this.page.getByRole('link', { name: 'Dashboard' });
  }

  async openNa(): Promise<void> {
    await this.naLink.click();
  }

  get naLink2(): Locator {
    return this.page.getByRole('link', { name: 'New Onboarding' });
  }

  async openNaLink2(): Promise<void> {
    await this.naLink2.click();
  }

  get naLink3(): Locator {
    return this.page.locator('a').nth(2);
  }

  async openNaLink3(): Promise<void> {
    await this.naLink3.click();
  }

  get naLink4(): Locator {
    return this.page.getByRole('link', { name: 'Batch Upload' });
  }

  async openNaLink4(): Promise<void> {
    await this.naLink4.click();
  }

  get naLink5(): Locator {
    return this.page.getByRole('link', { name: 'Applications' });
  }

  async openNaLink5(): Promise<void> {
    await this.naLink5.click();
  }

  get naLink6(): Locator {
    return this.page.getByRole('link', { name: 'Audit Trail' });
  }

  async openNaLink6(): Promise<void> {
    await this.naLink6.click();
  }

  get naLink7(): Locator {
    return this.page.getByRole('link', { name: 'Agents' });
  }

  async openNaLink7(): Promise<void> {
    await this.naLink7.click();
  }

  get naLink8(): Locator {
    return this.page.locator('a').nth(7);
  }

  async openNaLink8(): Promise<void> {
    await this.naLink8.click();
  }

  get naLink9(): Locator {
    return this.page.getByRole('link', { name: 'Activity' });
  }

  async openNaLink9(): Promise<void> {
    await this.naLink9.click();
  }

  get naLink10(): Locator {
    return this.page.getByRole('link', { name: 'Settings' });
  }

  async openNaLink10(): Promise<void> {
    await this.naLink10.click();
  }

  get headingHeading(): Locator {
    return this.page.getByText('Dashboard').nth(0);
  }

  async expectHeadingVisible(): Promise<void> {
    await this.headingHeading.waitFor({ state: 'visible' });
  }

  get headingHeading2(): Locator {
    return this.page.getByText('ZenLabs AgentFoundry');
  }

  async expectHeadingHeading2Visible(): Promise<void> {
    await this.headingHeading2.waitFor({ state: 'visible' });
  }
}