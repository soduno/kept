import type { IntegrationProvider } from "@kept/contracts";
import { SmallButton } from "@/components/ui/small-button";
import type { SyncLogLine } from "@/types/integrations";
import "@/scss/components/integrations/sync-log.scss";

interface SyncLogProps {
  entries: (SyncLogLine & { provider: IntegrationProvider })[];
  onFix: (provider: IntegrationProvider) => void;
}

export function SyncLog({ entries, onFix }: SyncLogProps) {
  if (entries.length === 0) {
    return <p className="sync_log_empty">Intet synkroniseret endnu.</p>;
  }

  return (
    <ul className="sync_log">
      {entries.map((entry) => (
        <li key={entry.id} className="sync_log_entry" data-problem={entry.problem}>
          <span className="sync_log_dot" />
          <span className="sync_log_text">{entry.text}</span>
          <span className="sync_log_when">{entry.when}</span>
          {entry.problem && (
            <SmallButton size="small" tone="warning" onClick={() => onFix(entry.provider)}>
              Ret
            </SmallButton>
          )}
        </li>
      ))}
    </ul>
  );
}
