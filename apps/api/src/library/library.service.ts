import { AppError } from '../lib/app-error';
import type { LibraryRepository } from './library.repository';

export function createLibraryService(repository: LibraryRepository) {
  return {
    list: (category?: string) => repository.list(category),

    async getBySlug(slug: string) {
      const component = await repository.findBySlug(slug);
      if (!component) throw new AppError('NOT_FOUND', 'Component not found.');

      // Premium code is never sent until the user has unlocked it.
      return { ...component, code: component.access === 'free' ? component.code : null };
    },
  };
}

export type LibraryService = ReturnType<typeof createLibraryService>;
