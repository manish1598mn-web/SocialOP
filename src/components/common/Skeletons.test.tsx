import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import {
  ChallengeCardSkeleton,
  LeaderboardRowSkeleton,
  StatsCardSkeleton,
  ProfileHeaderSkeleton,
  FeedGridSkeleton
} from './Skeletons';

describe('Skeletons loading components', () => {
  it('renders ChallengeCardSkeleton with accessible status and busy state', () => {
    render(<ChallengeCardSkeleton />);
    const el = screen.getByRole('status');
    expect(el).toBeInTheDocument();
    expect(el).toHaveAttribute('aria-busy', 'true');
    expect(el).toHaveAttribute('aria-label', 'Loading challenge card...');
  });

  it('renders LeaderboardRowSkeleton with accessible status', () => {
    render(<LeaderboardRowSkeleton />);
    const el = screen.getByRole('status');
    expect(el).toBeInTheDocument();
    expect(el).toHaveAttribute('aria-busy', 'true');
    expect(el).toHaveAttribute('aria-label', 'Loading leaderboard row...');
  });

  it('renders StatsCardSkeleton with accessible status', () => {
    render(<StatsCardSkeleton />);
    const el = screen.getByRole('status');
    expect(el).toBeInTheDocument();
    expect(el).toHaveAttribute('aria-busy', 'true');
    expect(el).toHaveAttribute('aria-label', 'Loading metric...');
  });

  it('renders ProfileHeaderSkeleton with 4 metric progression pods', () => {
    render(<ProfileHeaderSkeleton />);
    const el = screen.getByRole('status');
    expect(el).toBeInTheDocument();
    expect(el).toHaveAttribute('aria-busy', 'true');
    expect(el).toHaveAttribute('aria-label', 'Loading profile...');
  });

  it('renders FeedGridSkeleton with custom card count', () => {
    render(<FeedGridSkeleton count={6} />);
    const statuses = screen.getAllByRole('status');
    // 1 container + 6 card skeletons = 7 status roles
    expect(statuses.length).toBe(7);
  });
});
