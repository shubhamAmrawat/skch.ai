import { model, Schema } from 'mongoose';

export interface LibraryComponent {
  slug: string;
  name: string;
  category: string;
  access: 'free' | 'premium';
  code: string;
}

const componentSchema = new Schema<LibraryComponent>(
  {
    slug: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    category: { type: String, required: true, index: true },
    access: { type: String, enum: ['free', 'premium'], required: true },
    code: { type: String, required: true },
  },
  { timestamps: true },
);

export const ComponentModel = model('Component', componentSchema);
