import { useState, useCallback } from 'react';
import { Plus } from 'lucide-react';
import { Button } from '@librechat/client';
import type { TAgentApiKeyCreateResponse } from 'librechat-data-provider';
import { useLocalize } from '~/hooks';
import Create from './Create';
import Reveal from './Reveal';
import Usage from './Usage';
import Admin from './Admin';
import List from './List';

type ViewState =
  | { view: 'list' }
  | { view: 'create' }
  | { view: 'reveal'; createdKey: TAgentApiKeyCreateResponse };

export default function ApiKeys() {
  const localize = useLocalize();
  const [state, setState] = useState<ViewState>({ view: 'list' });
  const [returned, setReturned] = useState(false);
  const [highlightId, setHighlightId] = useState<string | null>(null);

  const focusOnReturn = useCallback(
    (node: HTMLButtonElement | null) => {
      if (node != null && returned) {
        node.focus();
      }
    },
    [returned],
  );

  const handleCreate = () => {
    setHighlightId(null);
    setState({ view: 'create' });
  };

  const handleBack = () => {
    setReturned(true);
    setState({ view: 'list' });
  };

  const handleCreated = (result: TAgentApiKeyCreateResponse) => {
    setState({ view: 'reveal', createdKey: result });
  };

  const handleDone = () => {
    if (state.view === 'reveal') {
      setHighlightId(state.createdKey.id);
    }
    setReturned(true);
    setState({ view: 'list' });
  };

  if (state.view === 'create') {
    return <Create onBack={handleBack} onCreated={handleCreated} />;
  }

  if (state.view === 'reveal') {
    return <Reveal createdKey={state.createdKey} onDone={handleDone} />;
  }

  return (
    <div className="flex flex-col gap-3 p-1 text-sm text-text-primary">
      <p className="text-sm text-text-secondary">{localize('com_ui_api_keys_intro')}</p>
      <Usage />
      <div className="flex flex-wrap items-center justify-end gap-2">
        <Admin />
        <Button ref={focusOnReturn} size="sm" className="gap-2" onClick={handleCreate}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          {localize('com_ui_create_api_key')}
        </Button>
      </div>
      <List
        onCreate={handleCreate}
        highlightId={highlightId}
        onHighlightEnd={() => setHighlightId(null)}
      />
    </div>
  );
}
