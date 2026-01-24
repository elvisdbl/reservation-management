import { vi } from 'vitest';

export const mockI18n = {
  t: vi.fn((key: string) => key),
  changeLanguage: vi.fn(),
  language: 'es',
};

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: mockI18n.t,
    i18n: mockI18n,
  }),
  I18nextProvider: ({ children }: { children: React.ReactNode }) => children,
}));
