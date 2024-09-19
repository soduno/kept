import type { IntegrationSettings } from "@kept/contracts";

export interface IntegrationPresentation {
  name: string;
  monogram: string;
  description: string;
  group: "accounting" | "other";
}

/** The on/off settings of an integration, shown as checkboxes. */
export type SyncOptionKey = {
  [Key in keyof IntegrationSettings]: IntegrationSettings[Key] extends boolean ? Key : never;
}[keyof IntegrationSettings];

/** The page's query string, as Next.js hands it to the page. */
export type IntegrationsSearchParams = Promise<Record<string, string | string[] | undefined>>;

export interface SyncLogLine {
  id: string;
  text: string;
  when: string;
  /** Something went wrong; "Ret" opens the integration. */
  problem: boolean;
}
