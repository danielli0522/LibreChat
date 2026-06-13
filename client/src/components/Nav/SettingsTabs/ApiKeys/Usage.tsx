import { useState } from 'react';
import { ChevronDown, Copy } from 'lucide-react';
import { Button, useToastContext } from '@librechat/client';
import { useLocalize } from '~/hooks';
import { cn } from '~/utils';

export default function Usage() {
  const localize = useLocalize();
  const { showToast } = useToastContext();
  const [expanded, setExpanded] = useState(false);

  const snippet = [
    `curl -X POST ${window.location.origin}/api/agents/v1/responses \\`,
    '  -H "Authorization: Bearer YOUR_API_KEY" \\',
    '  -H "Content-Type: application/json" \\',
    `  -d '{"model": "YOUR_AGENT_ID", "input": "Hello!"}'`,
  ].join('\n');

  const handleCopy = async () => {
    await navigator.clipboard.writeText(snippet);
    showToast({ message: localize('com_ui_copied_to_clipboard'), status: 'success' });
  };

  return (
    <div className="rounded-lg border border-border-light">
      <button
        type="button"
        className="flex w-full items-center justify-between p-3 text-sm font-medium text-text-primary"
        aria-expanded={expanded}
        aria-controls="api-keys-usage"
        onClick={() => setExpanded((prev) => !prev)}
      >
        {localize('com_ui_api_keys_usage')}
        <ChevronDown
          className={cn('h-4 w-4 transition-transform', expanded && 'rotate-180')}
          aria-hidden="true"
        />
      </button>
      {expanded && (
        <div id="api-keys-usage" className="border-t border-border-light p-3">
          <div className="flex items-start justify-between gap-2">
            <pre className="flex-1 overflow-x-auto whitespace-pre rounded-md bg-surface-secondary p-3 font-mono text-xs text-text-primary">
              {snippet}
            </pre>
            <Button
              variant="ghost"
              size="icon"
              onClick={handleCopy}
              aria-label={localize('com_ui_copy')}
            >
              <Copy className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
