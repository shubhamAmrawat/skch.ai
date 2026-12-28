import { expect, it } from 'vitest';
import { createLibraryService } from '../src/library/library.service';

// A fake storekeeper: it always returns this premium component.
const service = createLibraryService({
  list: () => Promise.resolve([]),
  findBySlug: () =>
    Promise.resolve({
      slug: 'pricing-table',
      name: 'Pricing table',
      category: 'pricing',
      access: 'premium',
      code: 'secret code',
    }),
});

it('never sends the code of a premium component', async () => {
  const component = await service.getBySlug('pricing-table');

  expect(component.name).toBe('Pricing table');
  expect(component.code).toBeNull();
});
