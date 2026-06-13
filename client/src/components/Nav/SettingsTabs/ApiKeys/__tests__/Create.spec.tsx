import React from 'react';
import '@testing-library/jest-dom/extend-expect';
import { useCreateAgentApiKeyMutation } from 'librechat-data-provider/react-query';
import { render, fireEvent, waitFor } from 'test/layout-test-utils';
import Create from '../Create';

jest.mock('librechat-data-provider/react-query', () => ({
  ...jest.requireActual('librechat-data-provider/react-query'),
  useCreateAgentApiKeyMutation: jest.fn(),
}));

const mockCreate = useCreateAgentApiKeyMutation as jest.Mock;

const createdKey = {
  id: 'new-1',
  name: 'CI key',
  key: 'lc-secret-full-key',
  keyPrefix: 'lc-secret',
  createdAt: '2026-06-13T00:00:00Z',
};

describe('Create', () => {
  let mutateAsync: jest.Mock;

  beforeEach(() => {
    mutateAsync = jest.fn().mockResolvedValue(createdKey);
    mockCreate.mockReturnValue({ mutateAsync, isLoading: false });
  });

  it('shows inline validation and does not submit without a name', () => {
    const { getByRole, getByLabelText } = render(
      <Create onBack={jest.fn()} onCreated={jest.fn()} />,
    );
    fireEvent.click(getByRole('button', { name: 'Create' }));
    expect(mutateAsync).not.toHaveBeenCalled();
    expect(getByRole('alert')).toHaveTextContent('API key name is required');
    expect(getByLabelText('Key Name')).toHaveFocus();
  });

  it('submits the trimmed name with the default 30-day expiration', async () => {
    const onCreated = jest.fn();
    const { getByRole, getByLabelText } = render(
      <Create onBack={jest.fn()} onCreated={onCreated} />,
    );

    fireEvent.change(getByLabelText('Key Name'), { target: { value: '  CI key  ' } });
    fireEvent.click(getByRole('button', { name: 'Create' }));

    await waitFor(() => expect(onCreated).toHaveBeenCalledWith(createdKey));

    const payload = mutateAsync.mock.calls[0][0];
    expect(payload.name).toBe('CI key');
    const diffDays = (new Date(payload.expiresAt).getTime() - Date.now()) / 86400000;
    expect(diffDays).toBeGreaterThan(29.9);
    expect(diffDays).toBeLessThanOrEqual(30.1);
  });

  it('returns to the list from back and cancel', () => {
    const onBack = jest.fn();
    const { getByRole } = render(<Create onBack={onBack} onCreated={jest.fn()} />);
    fireEvent.click(getByRole('button', { name: 'Agent API Keys' }));
    fireEvent.click(getByRole('button', { name: 'Cancel' }));
    expect(onBack).toHaveBeenCalledTimes(2);
  });

  it('focuses the heading on mount', () => {
    const { getByRole } = render(<Create onBack={jest.fn()} onCreated={jest.fn()} />);
    expect(getByRole('heading', { name: 'Create API Key' })).toHaveFocus();
  });

  it('does not call onCreated when creation fails', async () => {
    mutateAsync.mockRejectedValue(new Error('boom'));
    const onCreated = jest.fn();
    const { getByRole, getByLabelText } = render(
      <Create onBack={jest.fn()} onCreated={onCreated} />,
    );
    fireEvent.change(getByLabelText('Key Name'), { target: { value: 'CI key' } });
    fireEvent.click(getByRole('button', { name: 'Create' }));
    await waitFor(() => expect(mutateAsync).toHaveBeenCalled());
    expect(onCreated).not.toHaveBeenCalled();
  });

  it('disables all actions while creating', () => {
    mockCreate.mockReturnValue({ mutateAsync, isLoading: true });
    const { getByRole } = render(<Create onBack={jest.fn()} onCreated={jest.fn()} />);
    expect(getByRole('button', { name: 'Create' })).toBeDisabled();
    expect(getByRole('button', { name: 'Cancel' })).toBeDisabled();
    expect(getByRole('button', { name: 'Agent API Keys' })).toBeDisabled();
  });
});
