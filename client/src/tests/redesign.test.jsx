import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';

import { QuickSearch } from '../components/QuickSearch';
import { FeatureCarousel } from '../components/FeatureCarousel';
import { DeleteButton } from '../components/DeleteButton';
import { matchesSearch } from '../utils/search';

describe('Workspace search', () => {
  it.each(['physcis', 'PHYSIC', 'physsics', 'physiCs  TEST', 'test phYsics', 'tést', ''])(
    'matches "%s" with spacing, accents and one edit per word',
    (term) => expect(matchesSearch('Physics Test', term)).toBe(true),
  );
  it('does not broaden unrelated queries', () => {
    expect(matchesSearch('Physics Test', 'Physics maths')).toBe(false);
    expect(matchesSearch('Physics Test', 'teszq')).toBe(false);
    expect(matchesSearch('Maths', 'max')).toBe(false);
  });
  it('opens by keyboard, filters recent pages and hides teacher actions for students', () => {
    render(
      <MemoryRouter>
        <QuickSearch links={[{ label: 'Results', to: '/results' }]}
          recent={[{ label: 'Physics Test', to: '/exams/1/instructions' }]} canCreate={false} />
      </MemoryRouter>,
    );
    fireEvent.keyDown(window, { key: 'k', ctrlKey: true });
    expect(screen.queryByText('New exam')).toBeNull();
    fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'physcis' } });
    expect(screen.getByRole('link')).toHaveAttribute('href', '/exams/1/instructions');
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).toBeNull();
  });
});

it('navigates the feature slides in both directions and wraps', () => {
  render(<FeatureCarousel />);
  fireEvent.click(screen.getByLabelText('Previous feature'));
  expect(screen.getByText('Results')).toBeVisible();
  fireEvent.click(screen.getByLabelText('Next feature'));
  expect(screen.getByText('Autosave')).toBeVisible();
  fireEvent.click(screen.getByLabelText('Exam timer'));
  expect(screen.getByText('Exam timer')).toBeVisible();
});

it('requires a second activation for a short press and cancels on blur', () => {
  const onConfirm = vi.fn();
  render(<DeleteButton label="Delete exam" onConfirm={onConfirm} />);
  const button = screen.getByRole('button');
  fireEvent.click(button);
  expect(button).toHaveTextContent('Confirm deletion');
  expect(fireEvent.keyDown(button, { key: 'Enter', repeat: true })).toBe(false);
  fireEvent.blur(button);
  fireEvent.click(button);
  expect(onConfirm).not.toHaveBeenCalled();
  fireEvent.click(button);
  expect(onConfirm).toHaveBeenCalledTimes(1);
});

it('blocks a pending deletion and clears a previous confirmation when busy changes', () => {
  const onConfirm = vi.fn();
  const view = (busy) => <DeleteButton label="Delete exam" busy={busy} onConfirm={onConfirm} />;
  const { rerender } = render(view(false));
  const button = screen.getByRole('button');
  fireEvent.click(button);
  expect(button).toHaveTextContent('Confirm deletion');
  rerender(view(true));
  expect(button).toBeDisabled();
  fireEvent.click(button);
  fireEvent.keyDown(button, { key: 'Enter' });
  fireEvent.pointerDown(button, { button: 0, isPrimary: true });
  fireEvent.pointerUp(button);
  expect(onConfirm).not.toHaveBeenCalled();
  rerender(view(false));
  expect(button).toHaveTextContent('Delete exam');
  fireEvent.click(button);
  expect(onConfirm).not.toHaveBeenCalled();
});
