import { useState } from 'react';
import { Plus } from 'lucide-react';
import { Button } from '@librechat/client';
import CreateKeyDialog from './CreateKeyDialog';
import { useLocalize } from '~/hooks';
import Admin from './Admin';
import List from './List';

export default function ApiKeys() {
  const localize = useLocalize();
  const [createOpen, setCreateOpen] = useState(false);
  const [highlightId, setHighlightId] = useState<string | null>(null);

  return (
    <div className="flex flex-col gap-4 p-1 text-sm text-text-primary">
      <div className="flex items-center justify-end gap-1">
        <Admin />
        <Button size="sm" className="gap-1.5" onClick={() => setCreateOpen(true)}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          {localize('com_ui_create_api_key')}
        </Button>
      </div>
      <List
        onCreate={() => setCreateOpen(true)}
        highlightId={highlightId}
        onHighlightEnd={() => setHighlightId(null)}
      />
      <CreateKeyDialog open={createOpen} onOpenChange={setCreateOpen} onCreated={setHighlightId} />
    </div>
  );
}
