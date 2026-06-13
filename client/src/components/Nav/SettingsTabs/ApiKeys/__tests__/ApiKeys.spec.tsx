import React from 'react';
import '@testing-library/jest-dom/extend-expect';
import {
  useGetAgentApiKeysQuery,
  useCreateAgentApiKeyMutation,
  useDeleteAgentApiKeyMutation,
} from 'librechat-data-provider/react-query';
import { render, fireEvent, waitFor } from 'test/layout-test-utils';
import ApiKeys from '../ApiKeys';

jest.mock('librechat-data-provider/react-query', () => ({
  ...jest.requireActual('librechat-data-provider/react-query'),
  useGetAgentApiKeysQuery: jest.fn(),
  useCreateAgentApiKeyMutation: jest.fn(),
  useDeleteAgentApiKeyMutation: jest.fn(),
}));

const mockQuery = useGetAgentApiKeysQuery as jest.Mock;
const mockCreate = useCreateAgentApiKeyMutation as jest.Mock;
const mockDelete = useDeleteAgentApiKeyMutation as jest.Mock;

const createdKey = {
  id: 'new-1',
  name: 'CI key',
  key: 'lc-secret-full-key',
  keyPrefix: 'lc-secret',
  createdAt: '2026-06-13T00:00:00Z',
};

describe('ApiKeys', () => {
  beforeEach(() => {
    mockQuery.mockReturnValue({
      data: { keys: [] },
      isLoading: false,
      isError: false,
      refetch: jest.fn(),
    });
    mockCreate.mockReturnValue({
      mutateAsync: jest.fn().mockResolvedValue(createdKey),
      isLoading: false,
    });
    mockDelete.mockReturnValue({ mutateAsync: jest.fn(), isLoading: false });
  });

  it('walks through list -> create -> reveal -> list', async () => {
    const { getByText, getAllByRole, getByRole, getByLabelText, queryByRole } = render(<ApiKeys />);

    expect(getByText(/Create keys to call your agents/)).toBeInTheDocument();

    fireEvent.click(getAllByRole('button', { name: 'Create API Key' })[0]);
    expect(getByRole('heading', { name: 'Create API Key' })).toBeInTheDocument();

    fireEvent.change(getByLabelText('Key Name'), { target: { value: 'CI key' } });
    fireEvent.click(getByRole('button', { name: 'Create' }));

    await waitFor(() =>
      expect(getByRole('heading', { name: 'API key created successfully' })).toBeInTheDocument(),
    );
    expect(getByLabelText('Your API Key')).toBeInTheDocument();

    fireEvent.click(getByRole('button', { name: 'Done' }));
    expect(getByText(/Create keys to call your agents/)).toBeInTheDocument();
    expect(
      queryByRole('heading', { name: 'API key created successfully' }),
    ).not.toBeInTheDocument();
  });

  it('returns from create without saving', () => {
    const { getAllByRole, getByRole, getByText } = render(<ApiKeys />);
    fireEvent.click(getAllByRole('button', { name: 'Create API Key' })[0]);
    fireEvent.click(getByRole('button', { name: 'Cancel' }));
    expect(getByText(/Create keys to call your agents/)).toBeInTheDocument();
  });

  it('highlights and focuses the new key row after done', async () => {
    const { getByRole, getByLabelText, getAllByRole, getByText } = render(<ApiKeys />);
    fireEvent.click(getAllByRole('button', { name: 'Create API Key' })[0]);
    fireEvent.change(getByLabelText('Key Name'), { target: { value: 'CI key' } });
    fireEvent.click(getByRole('button', { name: 'Create' }));
    await waitFor(() =>
      expect(getByRole('heading', { name: 'API key created successfully' })).toBeInTheDocument(),
    );

    mockQuery.mockReturnValue({
      data: {
        keys: [
          {
            id: 'new-1',
            name: 'CI key',
            keyPrefix: 'lc-secret',
            createdAt: '2026-06-13T00:00:00Z',
          },
        ],
      },
      isLoading: false,
      isError: false,
      refetch: jest.fn(),
    });
    fireEvent.click(getByRole('button', { name: 'Done' }));
    expect(getByText('CI key').closest('li')).toHaveFocus();
  });

  it('returns focus to the create button on cancel', () => {
    const { getAllByRole, getByRole } = render(<ApiKeys />);
    fireEvent.click(getAllByRole('button', { name: 'Create API Key' })[0]);
    fireEvent.click(getByRole('button', { name: 'Cancel' }));
    expect(getAllByRole('button', { name: 'Create API Key' })[0]).toHaveFocus();
  });
});
