import { test, expect } from '../base.test';

test.describe('Product Card', () => {
  test('User can buy a pet card successfully', async ({productCardPage,}) => {
    const cardId = '9992141';

    await productCardPage.goto();
    await productCardPage.cardById(cardId).isVisible();

    await expect(productCardPage.petName).toBeVisible();
    await expect(productCardPage.petRarity).toBeVisible();
    await expect(productCardPage.petPrice).toBeVisible();
    await expect(productCardPage.btnWithdraw).not.toBeVisible();

    await productCardPage.btnBuyAndWithdraw.click();

    await productCardPage.btnWithdraw.waitFor({ state: 'visible' });
    await productCardPage.btnWithdraw.click();

    await productCardPage.waitForStatus('Success');
    await expect(productCardPage.orderStatusBlock.label).toHaveText('Success');
  });
});
