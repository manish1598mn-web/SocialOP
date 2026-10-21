import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { TrustCenterModal } from './TrustCenterModal';

describe('TrustCenterModal', () => {
  it('renders nothing when isOpen is false', () => {
    const { container } = render(
      <TrustCenterModal isOpen={false} onClose={vi.fn()} />
    );
    expect(container.firstChild).toBeNull();
  });

  it('renders "How to Use" tab by default and switches between tabs', () => {
    const handleClose = vi.fn();
    render(
      <TrustCenterModal isOpen={true} initialTab="how" onClose={handleClose} />
    );

    // Initial tab content
    expect(screen.getByText(/How SocialOP Works/i)).toBeDefined();
    expect(screen.getByText(/Create & Share Proof/i)).toBeDefined();

    // Switch to Privacy tab
    const privacyBtn = screen.getByRole('tab', { name: /Privacy Policy/i });
    fireEvent.click(privacyBtn);
    expect(screen.getByText(/Google Authentication Data/i)).toBeDefined();
    expect(screen.getByText(/Zero Ad Trackers & Data Brokers/i)).toBeDefined();

    // Switch to Safety tab
    const safetyBtn = screen.getByRole('tab', { name: /Safety Guidelines/i });
    fireEvent.click(safetyBtn);
    expect(screen.getByText(/Community Safety Standards/i)).toBeDefined();
    expect(screen.getByText(/dangerous heights/i)).toBeDefined();

    // Switch to Help tab
    const helpBtn = screen.getByRole('tab', { name: /Help & Support/i });
    fireEvent.click(helpBtn);
    expect(screen.getByText(/Need Direct Assistance\?/i)).toBeDefined();
    expect(screen.getByText(/support@socialop\.app/i)).toBeDefined();

    // Close button
    const closeBtn = screen.getByRole('button', { name: /Close dialog/i });
    fireEvent.click(closeBtn);
    expect(handleClose).toHaveBeenCalledTimes(1);
  });
});
