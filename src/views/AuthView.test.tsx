import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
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

  it('renders Google authentication portal with trust resources and clean UI', () => {
    const { container } = render(<AuthView />);
    expect(container).toBeDefined();
    expect(screen.getAllByText(/SocialOP/i).length).toBeGreaterThan(0);
    expect(screen.getByText(/Continue with Google/i)).toBeDefined();
    // Onboarding details box was removed per user requirement
    expect(screen.queryByText(/Instant Google Onboarding/i)).toBeNull();
    // Trust center resources are visible and accessible
    expect(screen.getAllByText(/How to Use/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Privacy Policy/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Safety Guidelines/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Help & Support/i).length).toBeGreaterThan(0);
  });

  it('toggles between Create Account and Sign In modes with Google', async () => {
    render(<AuthView />);
    expect(screen.getByText(/Create your Account/i)).toBeDefined();
    expect(screen.getByText(/Continue with Google/i)).toBeDefined();

    const signInTab = screen.getAllByRole('button', { name: 'Sign In' })[0];
    fireEvent.click(signInTab);

    expect(screen.getByText(/Welcome Back/i)).toBeDefined();
    expect(screen.getByText(/Sign in with Google/i)).toBeDefined();
  });

  it('provides an Explore as Guest fallback link', () => {
    render(<AuthView />);
    const guestBtn = screen.getByRole('button', { name: 'Explore as Guest' });
    expect(guestBtn).toBeDefined();
  });
});
