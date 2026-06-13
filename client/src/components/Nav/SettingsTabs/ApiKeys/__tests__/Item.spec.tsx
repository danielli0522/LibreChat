import React from 'react';
import '@testing-library/jest-dom/extend-expect';
import type { TAgentApiKeyListItem } from 'librechat-data-provider';
import { render, fireEvent } from 'test/layout-test-utils';
import Item from '../Item';

const baseKey: TAgentApiKeyListItem = {
  id: 'key-1',
  name: 'CI Pipeline',
  keyPrefix: 'lc-abc123',
  createdAt: '2026-06-01T00:00:00Z',
};

function renderItem(apiKey = baseKey) {
  return render(
    <ul>
      <Item apiKey={apiKey} highlighted={false} onHighlightEnd={jest.fn()} />
    </ul>,
  );
}

describe('Item', () => {
  it('renders the name, prefix, and readable metadata', () => {
    const { getByText } = renderItem();
    expect(getByText('CI Pipeline')).toBeInTheDocument();
    expect(getByText(/lc-abc123/)).toBeInTheDocument();
    expect(getByText(/Created/)).toBeInTheDocument();
    expect(getByText(/Never used/)).toBeInTheDocument();
    expect(getByText(/No expiration/)).toBeInTheDocument();
  });

  it('shows the expiring badge within 14 days', () => {
    const expiresAt = new Date(Date.now() + 5 * 86400000).toISOString();
    const { getByText } = renderItem({ ...baseKey, expiresAt });
    expect(getByText(/Expires in \d+ days/)).toBeInTheDocument();
  });

  it('uses the singular badge at exactly 1 day', () => {
    const expiresAt = new Date(Date.now() + 12 * 3600000).toISOString();
    const { getByText } = renderItem({ ...baseKey, expiresAt });
    expect(getByText('Expires in 1 day')).toBeInTheDocument();
  });

  it('shows the expired badge for past expiry', () => {
    const { getByText } = renderItem({ ...baseKey, expiresAt: '2020-01-01T00:00:00Z' });
    expect(getByText('Expired')).toBeInTheDocument();
  });

  it('exposes a labelled delete trigger', () => {
    const { getByRole } = renderItem();
    expect(getByRole('button', { name: 'Delete API key CI Pipeline' })).toBeInTheDocument();
  });

  it('focuses the highlighted row and ends the highlight after one animation cycle', () => {
    const onHighlightEnd = jest.fn();
    const { getByText } = render(
      <ul>
        <Item apiKey={baseKey} highlighted onHighlightEnd={onHighlightEnd} />
      </ul>,
    );
    const row = getByText('CI Pipeline').closest('li') as HTMLLIElement;
    expect(row).toHaveFocus();
    fireEvent.animationIteration(row);
    expect(onHighlightEnd).toHaveBeenCalled();
  });
});
