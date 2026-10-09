import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ChallengeLoopVisual } from './ChallengeLoopVisual';

describe('ChallengeLoopVisual (Phase 46)', () => {
  it('renders all 8 stages of the Social Orbit cycle', () => {
    render(<ChallengeLoopVisual />);

    expect(screen.getByText('Discover')).toBeTruthy();
    expect(screen.getByText('Accept')).toBeTruthy();
    expect(screen.getByText('Create')).toBeTruthy();
    expect(screen.getByText('Submit')).toBeTruthy();
    expect(screen.getByText('Verify')).toBeTruthy();
    expect(screen.getByText('Complete')).toBeTruthy();
    expect(screen.getByText('Challenge')).toBeTruthy();
    expect(screen.getByText('Repeat')).toBeTruthy();
  });

  it('renders title and subtitle properly', () => {
    render(
      <ChallengeLoopVisual
        title="Custom Loop Header"
        subtitle="Custom flywheel explanation"
      />
    );

    expect(screen.getByText('Custom Loop Header')).toBeTruthy();
    expect(screen.getByText('Custom flywheel explanation')).toBeTruthy();
  });

  it('highlights the active stage with distinct active styling', () => {
    const { container } = render(<ChallengeLoopVisual activeStage="complete" />);

    const activeNode = container.querySelector('.stage-active');
    expect(activeNode).toBeTruthy();
    expect(activeNode?.textContent).toContain('Complete');
  });
});
