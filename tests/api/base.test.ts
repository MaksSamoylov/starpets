import { test as base, APIRequestContext, request } from '@playwright/test';

type ApiFixtures = {
  apiContext: APIRequestContext;
};

export const test = base.extend<ApiFixtures>({
  apiContext: async ({}, use: (ctx: APIRequestContext) => Promise<void>) => {
    const ctx = await request.newContext({
      baseURL: 'https://dummyjson.com',
      extraHTTPHeaders: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
    });
    await use(ctx);
    await ctx.dispose();
  },
});

export { expect } from '@playwright/test';
