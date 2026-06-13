import { useCallback } from 'react';
import { Button, Label, SecretInput, useToastContext } from '@librechat/client';
import type { TAgentApiKeyCreateResponse } from 'librechat-data-provider';
import { useLocalize } from '~/hooks';

type RevealProps = {
  createdKey: TAgentApiKeyCreateResponse;
  onDone: () => void;
};

export default function Reveal({ createdKey, onDone }: RevealProps) {
  const localize = useLocalize();
  const { showToast } = useToastContext();
  const focusOnMount = useCallback((node: HTMLHeadingElement | null) => node?.focus(), []);

  return (
    <div className="space-y-4 p-1 text-sm text-text-primary">
      <h3 ref={focusOnMount} tabIndex={-1} className="font-medium text-text-primary outline-none">
        {localize('com_ui_api_key_created')}
      </h3>
      <div className="rounded-lg border border-yellow-500/50 bg-yellow-50 p-3 dark:bg-yellow-900/20">
        <p id="api-key-warning" className="text-sm text-yellow-800 dark:text-yellow-200">
          {localize('com_ui_api_key_warning')}
        </p>
      </div>
      <div className="space-y-2">
        <Label htmlFor="api-key-reveal">{localize('com_ui_your_api_key')}</Label>
        <SecretInput
          id="api-key-reveal"
          value={createdKey.key}
          readOnly
          showCopy
          onCopy={() =>
            showToast({ message: localize('com_ui_api_key_copied'), status: 'success' })
          }
          aria-describedby="api-key-warning"
          className="font-mono text-sm"
        />
      </div>
      <div className="flex justify-end">
        <Button onClick={onDone}>{localize('com_ui_done')}</Button>
      </div>
    </div>
  );
}
