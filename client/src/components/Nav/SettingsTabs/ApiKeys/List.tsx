import { Key } from 'lucide-react';
import { Button, Spinner } from '@librechat/client';
import { useGetAgentApiKeysQuery } from 'librechat-data-provider/react-query';
import { useLocalize } from '~/hooks';
import Item from './Item';

type ListProps = {
  onCreate: () => void;
  highlightId: string | null;
  onHighlightEnd: () => void;
};

export default function List({ onCreate, highlightId, onHighlightEnd }: ListProps) {
  const localize = useLocalize();
  const { data, isLoading, isError, isFetching, refetch } = useGetAgentApiKeysQuery();

  if (isLoading) {
    return (
      <div data-testid="api-keys-loading" className="flex items-center justify-center py-10">
        <Spinner className="h-6 w-6" />
      </div>
    );
  }

  if (isError && data == null) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-lg border border-border-light p-6 text-center">
        <p className="text-sm text-text-secondary">{localize('com_ui_api_keys_load_error')}</p>
        <Button variant="outline" size="sm" onClick={() => refetch()} disabled={isFetching}>
          {localize('com_ui_retry')}
        </Button>
      </div>
    );
  }

  const keys = data?.keys ?? [];

  if (keys.length === 0) {
    return (
      <div className="flex flex-col items-center gap-2 rounded-lg border-2 border-dashed border-border-light p-8 text-center">
        <Key className="h-8 w-8 text-text-secondary" aria-hidden="true" />
        <h3 className="font-medium text-text-primary">{localize('com_ui_api_keys_empty_title')}</h3>
        <p className="text-sm text-text-secondary">{localize('com_ui_api_keys_empty_text')}</p>
        <Button size="sm" className="mt-2" onClick={onCreate}>
          {localize('com_ui_create_api_key')}
        </Button>
      </div>
    );
  }

  return (
    <ul className="space-y-2" aria-label={localize('com_ui_agent_api_keys')}>
      {keys.map((apiKey) => (
        <Item
          key={apiKey.id}
          apiKey={apiKey}
          highlighted={apiKey.id === highlightId}
          onHighlightEnd={onHighlightEnd}
        />
      ))}
    </ul>
  );
}
