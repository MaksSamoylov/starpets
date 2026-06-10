import { test as base, Page } from '@playwright/test';
import { ProductCardPage } from '@pages/product/productCard.page';

type UiFixtures = {
  productCardPage: ProductCardPage;
};

export const test = base.extend<UiFixtures>({
  productCardPage: async ({ page }: { page: Page }, use: (po: ProductCardPage) => Promise<void>) => {
    await use(new ProductCardPage(page));
  },
});

export { expect } from '@playwright/test';
