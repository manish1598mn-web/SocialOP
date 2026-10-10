import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { AuthView } from './AuthView';

vi.mock('../context/AppContext', () => ({
  useApp: () => ({
    user: {
      id: 'usr_guest',
      username: 'guest',
      displayName: 'Guest',
      isGuest: true
    },
    isGuest: true,
    navigateTo: vi.fn(),
    login: vi.fn(),
    adoptCloudUser: vi.fn(),
    authReturnView: 'home'
  }),
  writePendingOnboardingFlag: vi.fn(),
  clearPendingOnboardingFlag: vi.fn()
}));

vi.mock('../context/ToastContext', () => ({
  useToast: () => ({ showToast: vi.fn() })
}));

describe('AuthView', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('renders sign up and sign in forms without crashing', () => {
    const { container } = render(<AuthView />);
    expect(container).toBeDefined();
    expect(screen.getAllByText(/SocialOP/i).length).toBeGreaterThan(0);
    expect(screen.getByText(/Continue with Google/i)).toBeDefined();
  });
});
