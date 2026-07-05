import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { Button } from './button';

describe('Button', () => {
  it('renders its children as an accessible button', () => {
    render(<Button>Start meeting</Button>);
    expect(screen.getByRole('button', { name: 'Start meeting' })).toBeInTheDocument();
  });

  it('applies the destructive variant classes', () => {
    render(<Button variant="destructive">Delete</Button>);
    expect(screen.getByRole('button', { name: 'Delete' }).className).toContain('bg-destructive');
  });

  it('renders as a child element when asChild is set', () => {
    render(
      <Button asChild>
        <a href="/app">Go</a>
      </Button>,
    );
    const link = screen.getByRole('link', { name: 'Go' });
    expect(link).toBeInTheDocument();
    expect(link.getAttribute('href')).toBe('/app');
  });
});
