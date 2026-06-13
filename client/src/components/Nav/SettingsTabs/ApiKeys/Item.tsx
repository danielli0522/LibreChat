import { useRef, useState, useCallback } from 'react';
import { Key, Trash2 } from 'lucide-react';
import { Button, Spinner, useToastContext } from '@librechat/client';
import { useDeleteAgentApiKeyMutation } from 'librechat-data-provider/react-query';
import type { TAgentApiKeyListItem } from 'librechat-data-provider';
import type { AnimationEvent } from 'react';
import { formatDate, getExpiryStatus } from './utils';
import { useLocalize } from '~/hooks';
import { cn } from '~/utils';

type ItemProps = {
  apiKey: TAgentApiKeyListItem;
  highlighted: boolean;
  onHighlightEnd: () => void;
};

export default function Item({ apiKey, highlighted, onHighlightEnd }: ItemProps) {
  const localize = useLocalize();
  const { showToast } = useToastContext();
  const [confirming, setConfirming] = useState(false);
  const deleteMutation = useDeleteAgentApiKeyMutation();

  const status = getExpiryStatus(apiKey.expiresAt);

  const rowRef = useRef<HTMLLIElement | null>(null);

  const setRowRef = useCallback(
    (node: HTMLLIElement | null) => {
      rowRef.current = node;
      if (node != null && highlighted) {
        node.focus();
      }
    },
    [highlighted],
  );

  const focusOnMount = useCallback((node: HTMLButtonElement | null) => node?.focus(), []);

  const handleCancel = () => {
    setConfirming(false);
    rowRef.current?.focus();
  };

  const handleHighlightIteration = (event: AnimationEvent<HTMLLIElement>) => {
    if (event.target === event.currentTarget) {
      onHighlightEnd();
    }
  };

  const handleDelete = async () => {
    try {
      await deleteMutation.mutateAsync(apiKey.id);
      showToast({ message: localize('com_ui_api_key_deleted'), status: 'success' });
      setConfirming(false);
    } catch {
      showToast({ message: localize('com_ui_api_key_delete_error'), status: 'error' });
      setConfirming(false);
    }
  };

  if (confirming) {
    return (
      <li
        ref={rowRef}
        tabIndex={-1}
        className="rounded-lg border border-red-500/40 p-3 outline-none"
      >
        <p className="text-sm text-text-primary">
          {localize('com_ui_api_key_delete_confirm', { 0: apiKey.name })}
        </p>
        <div className="mt-2 flex justify-end gap-2">
          <Button ref={focusOnMount} variant="outline" size="sm" onClick={handleCancel}>
            {localize('com_ui_cancel')}
          </Button>
          <Button
            variant="destructive"
            size="sm"
            onClick={handleDelete}
            disabled={deleteMutation.isLoading}
            aria-busy={deleteMutation.isLoading}
            aria-label={localize('com_ui_delete')}
          >
            {deleteMutation.isLoading ? <Spinner className="h-4 w-4" /> : localize('com_ui_delete')}
          </Button>
        </div>
      </li>
    );
  }

  return (
    <li
      ref={setRowRef}
      tabIndex={-1}
      className={cn(
        'flex items-center gap-3 rounded-lg border border-border-light p-3 outline-none',
        highlighted && 'animate-pulse bg-surface-tertiary',
      )}
      onAnimationIteration={highlighted ? handleHighlightIteration : undefined}
    >
      <Key className="h-5 w-5 shrink-0 text-text-secondary" aria-hidden="true" />
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className="truncate font-medium">{apiKey.name}</span>
          {status?.state === 'expired' && (
            <span className="shrink-0 rounded-full bg-red-100 px-2 py-0.5 text-xs text-red-700 dark:bg-red-900/30 dark:text-red-300">
              {localize('com_ui_api_key_expired')}
            </span>
          )}
          {status?.state === 'expiring' && (
            <span className="shrink-0 rounded-full bg-amber-100 px-2 py-0.5 text-xs text-amber-700 dark:bg-amber-900/30 dark:text-amber-300">
              {status.days === 1
                ? localize('com_ui_api_key_expires_in_day')
                : localize('com_ui_api_key_expires_in_days', { 0: status.days })}
            </span>
          )}
        </div>
        <div className="mt-0.5 truncate text-xs text-text-secondary">
          <span className="font-mono">{apiKey.keyPrefix}</span>
          <span aria-hidden="true">…</span>
          <span aria-hidden="true">{' · '}</span>
          {localize('com_ui_api_key_created_on', { 0: formatDate(apiKey.createdAt) })}
          <span aria-hidden="true">{' · '}</span>
          {apiKey.lastUsedAt
            ? localize('com_ui_api_key_last_used', { 0: formatDate(apiKey.lastUsedAt) })
            : localize('com_ui_api_key_never_used')}
          <span aria-hidden="true">{' · '}</span>
          {apiKey.expiresAt
            ? localize('com_ui_api_key_expires_on', { 0: formatDate(apiKey.expiresAt) })
            : localize('com_ui_api_key_no_expiration')}
        </div>
      </div>
      <Button
        variant="ghost"
        size="icon"
        onClick={() => setConfirming(true)}
        aria-label={localize('com_ui_api_key_delete_name', { 0: apiKey.name })}
      >
        <Trash2 className="h-4 w-4 text-text-secondary" aria-hidden="true" />
      </Button>
    </li>
  );
}
