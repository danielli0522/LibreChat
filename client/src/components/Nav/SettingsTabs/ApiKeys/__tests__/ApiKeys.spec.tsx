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
      isFetching: false,
      refetch: jest.fn(),
    });
    mockCreate.mockReturnValue({
      mutateAsync: jest.fn().mockResolvedValue(createdKey),
      isLoading: false,
    });
    mockDelete.mockReturnValue({ mutateAsync: jest.fn(), isLoading: false });
  });

  it('renders the empty state without opening a dialog', () => {
    const { getByText, queryByRole } = render(<ApiKeys />);
    expect(getByText('Connect your agents to external apps')).toBeInTheDocument();
    expect(queryByRole('heading', { name: 'Create API Key' })).not.toBeInTheDocument();
  });

  it('opens the create dialog from the header button', () => {
    const { getAllByRole, getByRole } = render(<ApiKeys />);
    fireEvent.click(getAllByRole('button', { name: 'Create API Key' })[0]);
    expect(getByRole('heading', { name: 'Create API Key' })).toBeInTheDocument();
  });

  it('opens the create dialog from the empty-state CTA', () => {
    const { getAllByRole, getByRole } = render(<ApiKeys />);
    const buttons = getAllByRole('button', { name: 'Create API Key' });
    fireEvent.click(buttons[buttons.length - 1]);
    expect(getByRole('heading', { name: 'Create API Key' })).toBeInTheDocument();
  });

  it('walks through create -> reveal -> close', async () => {
    const { getAllByRole, getByRole, getByLabelText, getByText, queryByRole } = render(<ApiKeys />);
    fireEvent.click(getAllByRole('button', { name: 'Create API Key' })[0]);

    fireEvent.change(getByLabelText('Key Name'), { target: { value: 'CI key' } });
    fireEvent.click(getByRole('button', { name: 'Create' }));

    await waitFor(() =>
      expect(getByRole('heading', { name: 'API key created successfully' })).toBeInTheDocument(),
    );
    expect(getByText('lc-secret-full-key')).toBeInTheDocument();

    fireEvent.click(getByRole('button', { name: 'Done' }));
    await waitFor(() =>
      expect(
        queryByRole('heading', { name: 'API key created successfully' }),
      ).not.toBeInTheDocument(),
    );
  });

  it('closes the dialog on cancel without creating a key', () => {
    const mutateAsync = jest.fn();
    mockCreate.mockReturnValue({ mutateAsync, isLoading: false });
    const { getAllByRole, getByRole } = render(<ApiKeys />);
    fireEvent.click(getAllByRole('button', { name: 'Create API Key' })[0]);
    fireEvent.click(getByRole('button', { name: 'Cancel' }));
    expect(mutateAsync).not.toHaveBeenCalled();
  });
});
