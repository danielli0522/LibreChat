import React from 'react';
import '@testing-library/jest-dom/extend-expect';
import { useDeleteAgentApiKeyMutation } from 'librechat-data-provider/react-query';
import { render, fireEvent, waitFor } from 'test/layout-test-utils';
import DeleteKeyDialog from '../DeleteKeyDialog';

jest.mock('librechat-data-provider/react-query', () => ({
  ...jest.requireActual('librechat-data-provider/react-query'),
  useDeleteAgentApiKeyMutation: jest.fn(),
}));

const mockDelete = useDeleteAgentApiKeyMutation as jest.Mock;

describe('DeleteKeyDialog', () => {
  let mutate: jest.Mock;

  beforeEach(() => {
    mutate = jest.fn();
    mockDelete.mockReturnValue({ mutate, isLoading: false });
  });

  it('does not delete until the confirm dialog is opened and confirmed', () => {
    render(<DeleteKeyDialog id="key-1" name="CI Pipeline" />);
    expect(mutate).not.toHaveBeenCalled();
  });

  it('opens a confirm dialog and deletes on confirm', async () => {
    mutate.mockImplementation((id, opts) => opts?.onSuccess?.());
    const { getByRole, getByText } = render(<DeleteKeyDialog id="key-1" name="CI Pipeline" />);

    fireEvent.click(getByRole('button', { name: 'Delete API key CI Pipeline' }));
    expect(getByText(/This action cannot be undone/)).toBeInTheDocument();

    fireEvent.click(getByRole('button', { name: 'Delete' }));
    await waitFor(() => expect(mutate).toHaveBeenCalledWith('key-1', expect.any(Object)));
  });
});
