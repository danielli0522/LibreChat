import { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { useDeleteAgentApiKeyMutation } from 'librechat-data-provider/react-query';
import {
  Button,
  Label,
  Spinner,
  OGDialog,
  OGDialogTrigger,
  OGDialogTemplate,
  useToastContext,
} from '@librechat/client';
import { useLocalize } from '~/hooks';

type DeleteKeyDialogProps = {
  id: string;
  name: string;
};

export default function DeleteKeyDialog({ id, name }: DeleteKeyDialogProps) {
  const localize = useLocalize();
  const { showToast } = useToastContext();
  const [open, setOpen] = useState(false);
  const deleteMutation = useDeleteAgentApiKeyMutation();

  const handleDelete = () => {
    deleteMutation.mutate(id, {
      onSuccess: () => {
        showToast({ message: localize('com_ui_api_key_deleted'), status: 'success' });
        setOpen(false);
      },
      onError: () => {
        showToast({ message: localize('com_ui_api_key_delete_error'), status: 'error' });
      },
    });
  };

  return (
    <OGDialog open={open} onOpenChange={setOpen}>
      <OGDialogTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="h-9 w-9 shrink-0 text-text-secondary transition-colors hover:text-red-500"
          aria-label={localize('com_ui_api_key_delete_name', { 0: name })}
        >
          <Trash2 className="h-4 w-4" aria-hidden="true" />
        </Button>
      </OGDialogTrigger>
      <OGDialogTemplate
        showCloseButton={false}
        title={localize('com_ui_delete_api_key')}
        className="max-w-[450px]"
        main={
          <Label className="text-left text-sm font-medium">
            {localize('com_ui_api_key_delete_confirm', { 0: name })}
          </Label>
        }
        selection={{
          selectHandler: handleDelete,
          selectClasses:
            'bg-destructive text-white transition-all duration-200 hover:bg-destructive/80',
          selectText: deleteMutation.isLoading ? <Spinner /> : localize('com_ui_delete'),
        }}
      />
    </OGDialog>
  );
}
