import { useState, useCallback } from 'react';
import { Button } from '@librechat/client';
import type { TAgentApiKeyCreateResponse } from 'librechat-data-provider';
import CopyButton from '~/components/Messages/Content/CopyButton';
import { useLocalize, useCopyToClipboard } from '~/hooks';

type RevealProps = {
  createdKey: TAgentApiKeyCreateResponse;
  onDone: () => void;
};

export default function Reveal({ createdKey, onDone }: RevealProps) {
  const localize = useLocalize();
  const [isCopied, setIsCopied] = useState(false);
  const copyToClipboard = useCopyToClipboard({ text: createdKey.key });
  const focusOnMount = useCallback((node: HTMLButtonElement | null) => node?.focus(), []);

  return (
    <div className="space-y-4">
      <div className="rounded-lg border border-amber-500/40 bg-amber-50 p-3 dark:bg-amber-900/15">
        <p className="text-sm text-amber-800 dark:text-amber-200">
          {localize('com_ui_api_key_warning')}
        </p>
      </div>
      <div className="space-y-2">
        <span className="text-sm font-medium text-text-primary">
          {localize('com_ui_your_api_key')}
        </span>
        <div className="flex items-center gap-2 rounded-lg border border-border-medium bg-surface-secondary py-2 pl-3 pr-2">
          <code className="flex-1 overflow-x-auto whitespace-nowrap font-mono text-sm text-text-primary">
            {createdKey.key}
          </code>
          <CopyButton
            ref={focusOnMount}
            isCopied={isCopied}
            onClick={() => copyToClipboard(setIsCopied)}
            iconOnly
          />
        </div>
      </div>
      <div className="flex justify-end">
        <Button onClick={onDone}>{localize('com_ui_done')}</Button>
      </div>
    </div>
  );
}
