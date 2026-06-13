import { useState } from 'react';
import { OGDialog, OGDialogContent, OGDialogHeader, OGDialogTitle } from '@librechat/client';
import type { TAgentApiKeyCreateResponse } from 'librechat-data-provider';
import { useLocalize } from '~/hooks';
import Create from './Create';
import Reveal from './Reveal';

type CreateKeyDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreated: (id: string) => void;
};

export default function CreateKeyDialog({ open, onOpenChange, onCreated }: CreateKeyDialogProps) {
  const localize = useLocalize();
  const [createdKey, setCreatedKey] = useState<TAgentApiKeyCreateResponse | null>(null);

  const handleOpenChange = (next: boolean) => {
    if (next) {
      setCreatedKey(null);
    } else if (createdKey != null) {
      onCreated(createdKey.id);
    }
    onOpenChange(next);
  };

  return (
    <OGDialog open={open} onOpenChange={handleOpenChange}>
      <OGDialogContent className="w-11/12 max-w-md" aria-describedby={undefined}>
        <OGDialogHeader>
          <OGDialogTitle>
            {createdKey != null
              ? localize('com_ui_api_key_created')
              : localize('com_ui_create_api_key')}
          </OGDialogTitle>
        </OGDialogHeader>
        {createdKey != null ? (
          <Reveal createdKey={createdKey} onDone={() => handleOpenChange(false)} />
        ) : (
          <Create onCreated={setCreatedKey} onCancel={() => handleOpenChange(false)} />
        )}
      </OGDialogContent>
    </OGDialog>
  );
}
