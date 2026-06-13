import React from 'react';
import '@testing-library/jest-dom/extend-expect';
import { render, fireEvent } from 'test/layout-test-utils';
import Reveal from '../Reveal';

const createdKey = {
  id: 'new-1',
  name: 'CI key',
  key: 'lc-secret-full-key',
  keyPrefix: 'lc-secret',
  createdAt: '2026-06-13T00:00:00Z',
};

describe('Reveal', () => {
  it('shows the one-time warning and the key value', () => {
    const { getByText } = render(<Reveal createdKey={createdKey} onDone={jest.fn()} />);
    expect(getByText(/You won't be able to see it again/)).toBeInTheDocument();
    expect(getByText('lc-secret-full-key')).toBeInTheDocument();
  });

  it('calls onDone', () => {
    const onDone = jest.fn();
    const { getByRole } = render(<Reveal createdKey={createdKey} onDone={onDone} />);
    fireEvent.click(getByRole('button', { name: 'Done' }));
    expect(onDone).toHaveBeenCalled();
  });

  it('focuses the copy button on mount', () => {
    const { getByRole } = render(<Reveal createdKey={createdKey} onDone={jest.fn()} />);
    expect(getByRole('button', { name: 'Copy' })).toHaveFocus();
  });

  it('marks the key as copied after clicking copy', () => {
    const { getByRole } = render(<Reveal createdKey={createdKey} onDone={jest.fn()} />);
    fireEvent.click(getByRole('button', { name: 'Copy' }));
    expect(getByRole('button', { name: /Copied/ })).toBeInTheDocument();
  });
});
