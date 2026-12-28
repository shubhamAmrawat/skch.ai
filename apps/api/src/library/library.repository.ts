import { ComponentModel, type LibraryComponent } from './library.model';

export type ComponentSummary = Omit<LibraryComponent, 'code'>;

export interface LibraryRepository {
  list(category?: string): Promise<ComponentSummary[]>;
  findBySlug(slug: string): Promise<LibraryComponent | null>;
}

export const libraryRepository: LibraryRepository = {
  list: (category) =>
    ComponentModel.find(category ? { category } : {})
      .select('-_id slug name category access')
      .sort({ name: 1 })
      .limit(100)
      .lean(),

  findBySlug: (slug) =>
    ComponentModel.findOne({ slug }).select('-_id slug name category access code').lean(),
};
