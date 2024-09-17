import type { IntegrationSyncEntryDto } from "@kept/contracts";
import {
  INTEGRATION_PRESENTATION,
  SYNC_KIND_TEXTS,
  TEST_ACCOUNT_SUFFIX,
} from "@/constants/integrations/integrations.constants";
import { formatShortDateTime } from "@/lib/format/date-time";
import type { SyncLogLine } from "@/types/integrations";

export function syncLogLine(entry: IntegrationSyncEntryDto): SyncLogLine {
  const name = INTEGRATION_PRESENTATION[entry.provider].name;
  const text = SYNC_KIND_TEXTS[entry.kind](name, entry.detail);
  return {
    id: entry.id,
    text: entry.test ? `${text}${TEST_ACCOUNT_SUFFIX}` : text,
    when: formatShortDateTime(entry.at),
    problem: entry.kind === "sync_failed",
  };
}
