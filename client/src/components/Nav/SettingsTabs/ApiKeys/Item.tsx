import { useRef, useCallback } from 'react';
import { Key } from 'lucide-react';
import type { TAgentApiKeyListItem } from 'librechat-data-provider';
import type { AnimationEvent } from 'react';
import { formatDate, getExpiryStatus } from './utils';
import DeleteKeyDialog from './DeleteKeyDialog';
import { useLocalize } from '~/hooks';
import { cn } from '~/utils';

type ItemProps = {
  apiKey: TAgentApiKeyListItem;
  highlighted: boolean;
  onHighlightEnd: () => void;
};

export default function Item({ apiKey, highlighted, onHighlightEnd }: ItemProps) {
  const localize = useLocalize();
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

  const handleHighlightIteration = (event: AnimationEvent<HTMLLIElement>) => {
    if (event.target === event.currentTarget) {
      onHighlightEnd();
    }
  };

  const status = getExpiryStatus(apiKey.expiresAt);

  return (
    <li
      ref={setRowRef}
      tabIndex={-1}
      className={cn(
        'rounded-xl border border-border-light p-4 outline-none transition-colors',
        highlighted && 'animate-pulse bg-surface-tertiary',
      )}
      onAnimationIteration={highlighted ? handleHighlightIteration : undefined}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3">
          <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-surface-secondary text-text-secondary">
            <Key className="h-4 w-4" aria-hidden="true" />
          </span>
          <div className="min-w-0 space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-medium text-text-primary">{apiKey.name}</span>
              {status?.state === 'expired' && (
                <span className="rounded-full bg-red-100 px-2 py-0.5 text-xs font-medium text-red-700 dark:bg-red-900/30 dark:text-red-300">
                  {localize('com_ui_api_key_expired')}
                </span>
              )}
              {status?.state === 'expiring' && (
                <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-700 dark:bg-amber-900/30 dark:text-amber-300">
                  {status.days === 1
                    ? localize('com_ui_api_key_expires_in_day')
                    : localize('com_ui_api_key_expires_in_days', { 0: status.days })}
                </span>
              )}
            </div>
            <p className="break-all font-mono text-xs text-text-secondary">{apiKey.keyPrefix}…</p>
            <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-text-secondary">
              <span>
                {localize('com_ui_api_key_created_on', { 0: formatDate(apiKey.createdAt) })}
              </span>
              <span>
                {apiKey.lastUsedAt
                  ? localize('com_ui_api_key_last_used', { 0: formatDate(apiKey.lastUsedAt) })
                  : localize('com_ui_api_key_never_used')}
              </span>
              <span>
                {apiKey.expiresAt
                  ? localize('com_ui_api_key_expires_on', { 0: formatDate(apiKey.expiresAt) })
                  : localize('com_ui_api_key_no_expiration')}
              </span>
            </div>
          </div>
        </div>
        <DeleteKeyDialog id={apiKey.id} name={apiKey.name} />
      </div>
    </li>
  );
}
