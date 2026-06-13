import { useState } from 'react';
import { X } from 'lucide-react';
import { Dialog, DialogPanel, DialogTitle, Transition, TransitionChild } from '@headlessui/react';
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

  const handleClose = () => {
    if (createdKey != null) {
      onCreated(createdKey.id);
    }
    onOpenChange(false);
  };

  return (
    <Transition appear show={open} afterLeave={() => setCreatedKey(null)}>
      <Dialog as="div" className="relative z-[60]" onClose={handleClose}>
        <TransitionChild
          enter="ease-out duration-300"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in duration-200"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="fixed inset-0 bg-black/50 dark:bg-black/80" aria-hidden="true" />
        </TransitionChild>

        <div className="fixed inset-0 flex items-center justify-center p-4">
          <TransitionChild
            enter="ease-out duration-300"
            enterFrom="opacity-0 scale-95"
            enterTo="opacity-100 scale-100"
            leave="ease-in duration-200"
            leaveFrom="opacity-100 scale-100"
            leaveTo="opacity-0 scale-95"
          >
            <DialogPanel className="relative w-full max-w-md rounded-2xl bg-background p-6 text-text-primary shadow-2xl">
              <button
                type="button"
                onClick={handleClose}
                aria-label={localize('com_ui_close')}
                className="absolute right-4 top-4 rounded-md p-1 text-text-secondary opacity-70 transition-opacity hover:opacity-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-border-xheavy"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
              <DialogTitle className="mb-4 pr-8 text-lg font-semibold text-text-primary">
                {createdKey != null
                  ? localize('com_ui_api_key_created')
                  : localize('com_ui_create_api_key')}
              </DialogTitle>
              {createdKey != null ? (
                <Reveal createdKey={createdKey} onDone={handleClose} />
              ) : (
                <Create onCreated={setCreatedKey} onCancel={handleClose} />
              )}
            </DialogPanel>
          </TransitionChild>
        </div>
      </Dialog>
    </Transition>
  );
}
