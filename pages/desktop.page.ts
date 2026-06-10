import { Page, Locator } from '@playwright/test';

export abstract class BaseDesktopPage {
  abstract url: ((routes?: Record<string, unknown>) => string) | string;

  constructor(protected readonly page: Page) {}

  protected locator(selector: string): Locator {
    return this.page.locator(selector);
  }

  async goto(routes?: Record<string, unknown>): Promise<void> {
    const path = typeof this.url === 'function' ? this.url(routes) : this.url;
    await this.page.goto(path);
  }
}
