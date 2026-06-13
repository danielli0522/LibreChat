import React from 'react';
import '@testing-library/jest-dom/extend-expect';
import { useDeleteAgentApiKeyMutation } from 'librechat-data-provider/react-query';
import type { TAgentApiKeyListItem } from 'librechat-data-provider';
import { render, fireEvent, waitFor } from 'test/layout-test-utils';
import Item from '../Item';

jest.mock('librechat-data-provider/react-query', () => ({
  ...jest.requireActual('librechat-data-provider/react-query'),
  useDeleteAgentApiKeyMutation: jest.fn(),
}));

const mockDelete = useDeleteAgentApiKeyMutation as jest.Mock;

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
  let mutateAsync: jest.Mock;

  beforeEach(() => {
    mutateAsync = jest.fn().mockResolvedValue(undefined);
    mockDelete.mockReturnValue({ mutateAsync, isLoading: false });
  });

  it('renders name, prefix, and fallbacks for unused/non-expiring keys', () => {
    const { getByText } = renderItem();
    expect(getByText('CI Pipeline')).toBeInTheDocument();
    expect(getByText(/lc-abc123/)).toBeInTheDocument();
    expect(getByText(/Never used/)).toBeInTheDocument();
    expect(getByText(/No expiration/)).toBeInTheDocument();
  });

  it('shows an expiring badge when expiry is within 14 days', () => {
    const expiresAt = new Date(Date.now() + 5 * 86400000).toISOString();
    const { getByText } = renderItem({ ...baseKey, expiresAt });
    expect(getByText(/Expires in \d+ days/)).toBeInTheDocument();
  });

  it('uses the singular badge at exactly 1 day', () => {
    const expiresAt = new Date(Date.now() + 12 * 3600000).toISOString();
    const { getByText } = renderItem({ ...baseKey, expiresAt });
    expect(getByText('Expires in 1 day')).toBeInTheDocument();
  });

  it('shows an expired badge for past expiry', () => {
    const { getByText } = renderItem({ ...baseKey, expiresAt: '2020-01-01T00:00:00Z' });
    expect(getByText('Expired')).toBeInTheDocument();
  });

  it('asks for confirmation and deletes', async () => {
    const { getByRole, getByText } = renderItem();
    fireEvent.click(getByRole('button', { name: 'Delete API key CI Pipeline' }));
    expect(getByText(/This action cannot be undone/)).toBeInTheDocument();

    fireEvent.click(getByRole('button', { name: 'Delete' }));
    await waitFor(() => expect(mutateAsync).toHaveBeenCalledWith('key-1'));
  });

  it('closes the confirm state when deletion fails', async () => {
    mutateAsync.mockRejectedValue(new Error('nope'));
    const { getByRole, queryByText } = renderItem();
    fireEvent.click(getByRole('button', { name: 'Delete API key CI Pipeline' }));
    fireEvent.click(getByRole('button', { name: 'Delete' }));
    await waitFor(() =>
      expect(queryByText(/This action cannot be undone/)).not.toBeInTheDocument(),
    );
  });

  it('cancel keeps the key', () => {
    const { getByRole, getByText } = renderItem();
    fireEvent.click(getByRole('button', { name: 'Delete API key CI Pipeline' }));
    fireEvent.click(getByRole('button', { name: 'Cancel' }));
    expect(getByText('CI Pipeline')).toBeInTheDocument();
    expect(mutateAsync).not.toHaveBeenCalled();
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

  it('returns focus to the row on cancel', () => {
    const { getByRole, getByText } = renderItem();
    fireEvent.click(getByRole('button', { name: 'Delete API key CI Pipeline' }));
    expect(getByRole('button', { name: 'Cancel' })).toHaveFocus();
    fireEvent.click(getByRole('button', { name: 'Cancel' }));
    expect(getByText('CI Pipeline').closest('li')).toHaveFocus();
  });
});
