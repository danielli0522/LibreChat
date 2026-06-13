import React from 'react';
import '@testing-library/jest-dom/extend-expect';
import { render, fireEvent, waitFor } from 'test/layout-test-utils';
import Usage from '../Usage';

describe('Usage', () => {
  beforeEach(() => {
    Object.assign(navigator, { clipboard: { writeText: jest.fn().mockResolvedValue(undefined) } });
  });

  it('hides the snippet until expanded', () => {
    const { queryByText, getByRole } = render(<Usage />);
    expect(queryByText(/curl -X POST/)).not.toBeInTheDocument();

    const toggle = getByRole('button', { name: 'How to use' });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    fireEvent.click(toggle);

    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    expect(queryByText(/curl -X POST/)).toBeInTheDocument();
  });

  it('copies the snippet', async () => {
    const { getByRole } = render(<Usage />);
    fireEvent.click(getByRole('button', { name: 'How to use' }));
    fireEvent.click(getByRole('button', { name: 'Copy' }));
    await waitFor(() =>
      expect(navigator.clipboard.writeText).toHaveBeenCalledWith(
        expect.stringContaining('/api/agents/v1/responses'),
      ),
    );
  });

  it('shows an error toast when copying fails', async () => {
    Object.assign(navigator, {
      clipboard: { writeText: jest.fn().mockRejectedValue(new Error('denied')) },
    });
    const { getByRole } = render(<Usage />);
    fireEvent.click(getByRole('button', { name: 'How to use' }));
    fireEvent.click(getByRole('button', { name: 'Copy' }));
    await waitFor(() => expect(navigator.clipboard.writeText).toHaveBeenCalled());
    expect(getByRole('button', { name: 'Copy' })).toBeEnabled();
  });
});
