import type {
  ConnectDineroBody,
  IntegrationConnectDto,
  IntegrationDetailDto,
  IntegrationDto,
  IntegrationProvider,
  IntegrationSyncEntryDto,
  UpdateIntegrationSettingsBody,
} from "@kept/contracts";
import type { ApiClient } from "@/lib/api/api-client";

export function fetchIntegrations(client: ApiClient): Promise<IntegrationDto[]> {
  return client.get("/integrations");
}

export function fetchIntegration(
  client: ApiClient,
  provider: IntegrationProvider,
): Promise<IntegrationDetailDto> {
  return client.get(`/integrations/${provider}`);
}

export function fetchSyncLog(client: ApiClient): Promise<IntegrationSyncEntryDto[]> {
  return client.get("/integrations/sync-log");
}

export function connectDinero(
  client: ApiClient,
  body: ConnectDineroBody,
): Promise<IntegrationDetailDto> {
  return client.put("/integrations/dinero/keys", body);
}

export function startIntegrationConnect(
  client: ApiClient,
  provider: IntegrationProvider,
): Promise<IntegrationConnectDto> {
  return client.post(`/integrations/${provider}/connect`);
}

export function syncIntegration(
  client: ApiClient,
  provider: IntegrationProvider,
): Promise<IntegrationDetailDto> {
  return client.post(`/integrations/${provider}/sync`);
}

export function saveIntegrationSettings(
  client: ApiClient,
  provider: IntegrationProvider,
  body: UpdateIntegrationSettingsBody,
): Promise<IntegrationDetailDto> {
  return client.put(`/integrations/${provider}/settings`, body);
}

export function disconnectIntegration(
  client: ApiClient,
  provider: IntegrationProvider,
): Promise<void> {
  return client.send("DELETE", `/integrations/${provider}`);
}
