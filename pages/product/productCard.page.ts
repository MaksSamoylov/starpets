import { BaseDesktopPage } from '@pages/desktop.page';

export class ProductCardPage extends BaseDesktopPage {
  url = (routes?: { petId?: string }) => {
    const base = '/adopt-me';
    return routes?.petId ? `${base}/${routes.petId}` : base;
  };

  cardById = (id: string) => this.locator(`[data-testid="card-${id}"]`);

  readonly petName   = this.locator('[data-testid="pet-name"]');
  readonly petRarity = this.locator('[data-testid="pet-rarity"]');
  readonly petPrice  = this.locator('[data-testid="pet-price"]');

  readonly btnBuyAndWithdraw = this.locator('[data-testid="btn-buy-withdraw"]');
  readonly btnWithdraw       = this.locator('[data-testid="btn-withdraw"]');

  readonly orderStatusBlock = {
    label: this.locator('[data-testid="order-status-block"] [data-testid="order-status"]'),
  };

  async waitForStatus(expectedStatus: string, timeoutMs = 20_000): Promise<void> {
    await this.page.waitForFunction(
      ({ selector, status }: { selector: string; status: string }) =>
        document.querySelector(`[data-testid="${selector}"]`)?.textContent?.trim() === status,
      { selector: 'order-status', status: expectedStatus },
      { timeout: timeoutMs },
    );
  }
}
