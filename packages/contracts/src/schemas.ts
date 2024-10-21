import { z } from "zod";

// --- shared

/** Money is always integer minor units (øre), including VAT unless a name says otherwise. */
export type Money = number;

/** An ISO 8601 date-time with offset, as the API sends it. */
export type IsoDateTime = string;

/** A calendar date, `YYYY-MM-DD`. */
export type IsoDate = string;

export const IsoDateSchema = z.iso.date();
export const IsoDateTimeSchema = z.iso.datetime({ offset: true });

/** Free-text search in a list query. */
export const SEARCH_MAX = 100;
const Search = z.string().trim().max(SEARCH_MAX).optional();

/** Keyset pagination. IDs are UUIDv7, so `id < cursor ORDER BY id DESC` is the sort. No OFFSET. */
export const PAGE_LIMIT_MAX = 100;
export const PageQuery = z.object({
  cursor: z.uuid().optional(),
  limit: z.coerce.number<number | string>().int().min(1).max(PAGE_LIMIT_MAX).default(50),
});
/** Query types are the schema's input: what a client sends, before defaults are applied. */
export type PageQuery = z.input<typeof PageQuery>;

export interface Page<T> {
  items: T[];
  nextCursor: string | null;
}

// --- accounts

export const EMAIL_MAX = 254;
export const PASSWORD_MIN = 8;
export const PASSWORD_MAX = 200;
export const PERSON_NAME_MAX = 60;
export const PHONE_MAX = 30;
export const ORGANIZATION_NAME_MAX = 120;
export const ADDRESS_MAX = 200;
export const RESOURCE_TYPE_NAME_MAX = 60;
/** Resource types a new account can start with, picked on the sign-up form. */
export const REGISTER_RESOURCE_TYPES_MAX = 10;

/** Danish CVR number: eight digits. */
export const CVR_PATTERN = /^\d{8}$/;
const OptionalCvr = z.union([z.literal(""), z.string().trim().regex(CVR_PATTERN)]);

export const MEMBER_ROLES = ["admin", "staff", "bookkeeper"] as const;
export type MemberRole = (typeof MEMBER_ROLES)[number];

export const LOCALES = ["da", "en"] as const;
export type Locale = (typeof LOCALES)[number];

export const WEEK_STARTS = ["monday", "sunday"] as const;
export type WeekStart = (typeof WEEK_STARTS)[number];

/** The time zones the app offers; extend the list when a customer needs another. */
export const TIME_ZONES = [
  "Europe/Copenhagen",
  "Europe/Oslo",
  "Europe/Stockholm",
  "Europe/Berlin",
  "Europe/London",
  "Atlantic/Faroe",
  "America/Nuuk",
] as const;
export type TimeZone = (typeof TIME_ZONES)[number];

const Email = z.string().trim().toLowerCase().max(EMAIL_MAX).pipe(z.email());
const Password = z.string().min(PASSWORD_MIN).max(PASSWORD_MAX);
const PersonName = z.string().trim().min(1).max(PERSON_NAME_MAX);

// --- auth

/**
 * POST /auth/register: creates the user, their organization and an admin membership, plus an
 * empty resource type for each of `resourceTypeNames` ("Lokaler", "Festtelte"). Answers 204
 * without signing in: the account is activated from the link mailed to /activate?token=….
 * 409 "email_taken" if the address already has an account.
 */
export const RegisterBody = z.object({
  firstName: PersonName,
  lastName: z.string().trim().max(PERSON_NAME_MAX).default(""),
  email: Email,
  password: Password,
  organizationName: z.string().trim().min(1).max(ORGANIZATION_NAME_MAX),
  cvr: OptionalCvr.default(""),
  resourceTypeNames: z
    .array(z.string().trim().min(1).max(RESOURCE_TYPE_NAME_MAX))
    .max(REGISTER_RESOURCE_TYPES_MAX)
    .default([]),
  termsAccepted: z.literal(true),
});
export type RegisterBody = z.infer<typeof RegisterBody>;

/**
 * POST /auth/login. 401 "invalid_credentials", 403 "account_not_activated" when the right
 * password belongs to an account that isn't activated yet, 429 after too many failures.
 * `remember` keeps the refresh cookie after the browser closes.
 */
export const LoginBody = z.object({
  email: Email,
  password: z.string().min(1).max(PASSWORD_MAX),
  remember: z.boolean().default(false),
});
export type LoginBody = z.infer<typeof LoginBody>;

/** Longest reset token accepted; the API issues 43-character base64url tokens. */
export const RESET_TOKEN_MAX = 200;

/**
 * POST /auth/password-reset. Answers 204 whether or not the address has an account, so it can't
 * be used to find accounts; the emailed link goes to /reset-password?token=…. 429 per IP.
 */
export const RequestPasswordResetBody = z.object({ email: Email });
export type RequestPasswordResetBody = z.infer<typeof RequestPasswordResetBody>;

/** POST /auth/password-reset/confirm. 400 "invalid_reset_token" when unknown, used or expired. */
export const ResetPasswordBody = z.object({
  token: z.string().trim().min(1).max(RESET_TOKEN_MAX),
  password: Password,
});
export type ResetPasswordBody = z.infer<typeof ResetPasswordBody>;

/**
 * POST /auth/activate: activates the account from the mailed link and signs in, like login.
 * 400 "invalid_activation_token" when unknown, used or expired.
 */
export const ActivateAccountBody = z.object({
  token: z.string().trim().min(1).max(RESET_TOKEN_MAX),
});
export type ActivateAccountBody = z.infer<typeof ActivateAccountBody>;

/**
 * POST /auth/activation/resend. Answers 204 whether or not the address has an account waiting
 * for activation, so it can't be used to find accounts. 429 per IP and address.
 */
export const ResendActivationBody = z.object({ email: Email });
export type ResendActivationBody = z.infer<typeof ResendActivationBody>;

export interface MeOrganization {
  id: string;
  name: string;
}

/** The signed-in user, with the organization they work in and their role there. */
export interface MeDto {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone: string | null;
  avatarUrl: string | null;
  locale: Locale;
  timeZone: string;
  weekStartsOn: WeekStart;
  role: MemberRole;
  organization: MeOrganization;
}

/** Returned by register, login and refresh. The refresh token travels only in the cookie. */
export interface SessionDto {
  accessToken: string;
  user: MeDto;
}

// --- me

/** PATCH /auth/me, answered with the updated MeDto. An empty phone clears it. */
export const UpdateProfileBody = z
  .object({
    firstName: PersonName,
    lastName: z.string().trim().max(PERSON_NAME_MAX),
    phone: z.string().trim().max(PHONE_MAX),
    locale: z.enum(LOCALES),
    timeZone: z.enum(TIME_ZONES),
    weekStartsOn: z.enum(WEEK_STARTS),
  })
  .partial();
export type UpdateProfileBody = z.infer<typeof UpdateProfileBody>;

/**
 * PUT /auth/password. 400 "wrong_password"; every other session is ended. It sits under /auth
 * because only those routes see the refresh cookie that tells which session is this one.
 */
export const ChangePasswordBody = z.object({
  currentPassword: z.string().min(1).max(PASSWORD_MAX),
  newPassword: Password,
});
export type ChangePasswordBody = z.infer<typeof ChangePasswordBody>;

/** GET /auth/sessions: one signed-in device, a refresh-token family. DELETE /auth/sessions/:id ends it. */
export interface SessionInfoDto {
  id: string;
  /** Browser and system from the user agent ("Chrome · Windows"); null when unknown. */
  device: string | null;
  lastActiveAt: IsoDateTime;
  current: boolean;
}

// --- integrations

export const INTEGRATION_PROVIDERS = [
  "dinero",
  "economic",
  "billy",
  "uniconta",
  "mobilepay",
  "stripe",
  "google_calendar",
  "outlook",
] as const;
export type IntegrationProvider = (typeof INTEGRATION_PROVIDERS)[number];
/** The `:provider` in /integrations/:provider routes. */
export const IntegrationProviderParam = z.enum(INTEGRATION_PROVIDERS);

/** The providers invoices, customers and products are booked in. */
export const ACCOUNTING_PROVIDERS = ["dinero", "economic", "billy", "uniconta"] as const;
export type AccountingProvider = (typeof ACCOUNTING_PROVIDERS)[number];

export function isAccountingProvider(
  provider: IntegrationProvider,
): provider is AccountingProvider {
  return (ACCOUNTING_PROVIDERS as readonly IntegrationProvider[]).includes(provider);
}

export const INTEGRATION_CATEGORIES = ["accounting", "payment", "calendar"] as const;
export type IntegrationCategory = (typeof INTEGRATION_CATEGORIES)[number];

export const INVOICE_NUMBERINGS = ["accounting", "kept"] as const;
export type InvoiceNumbering = (typeof INVOICE_NUMBERINGS)[number];

/** An account or VAT code id in the provider's own system. */
export const PROVIDER_REFERENCE_MAX = 100;

/** The accounting systems Kept can connect to today; the rest are shown as coming. */
export const CONNECTABLE_PROVIDERS = ["dinero", "economic"] as const;
export type ConnectableProvider = (typeof CONNECTABLE_PROVIDERS)[number];

/** How a provider is connected: Dinero with the company's own API keys, e-conomic by granting access. */
export const CONNECTION_METHODS = ["keys", "grant"] as const;
export type ConnectionMethod = (typeof CONNECTION_METHODS)[number];

export const PROVIDER_KEY_MAX = 200;
const ProviderKey = z.string().trim().min(1).max(PROVIDER_KEY_MAX);

/**
 * PUT /integrations/dinero/keys, admins only: Dinero's "personlig integration". The keys are
 * tried at once; 400 "invalid_provider_keys" when Dinero refuses them, 502
 * "provider_unavailable" when it can't be reached. They are stored encrypted and never sent back.
 */
export const ConnectDineroBody = z.object({
  clientId: ProviderKey,
  clientSecret: ProviderKey,
  apiKey: ProviderKey,
});
export type ConnectDineroBody = z.infer<typeof ConnectDineroBody>;

/** GET /integrations: every provider, connected or not. */
export interface IntegrationDto {
  provider: IntegrationProvider;
  /** False for providers Kept can't connect to yet. */
  available: boolean;
  /** Null for providers that aren't available. */
  connectionMethod: ConnectionMethod | null;
  connected: boolean;
  /** The last four characters of the stored API key, for keys connections. */
  keyHint: string | null;
  accountLabel: string | null;
  lastSyncedAt: IsoDateTime | null;
}

/** PUT /integrations/:provider/settings. Empty ids mean "not chosen yet". */
export const UpdateIntegrationSettingsBody = z.object({
  salesAccountId: z.string().trim().max(PROVIDER_REFERENCE_MAX),
  vatCodeId: z.string().trim().max(PROVIDER_REFERENCE_MAX),
  numbering: z.enum(INVOICE_NUMBERINGS),
  syncCustomers: z.boolean(),
  syncProducts: z.boolean(),
  autoBookInvoices: z.boolean(),
  fetchPaymentStatus: z.boolean(),
});
export type UpdateIntegrationSettingsBody = z.infer<typeof UpdateIntegrationSettingsBody>;
export type IntegrationSettings = UpdateIntegrationSettingsBody;

/** A sales account or VAT code in the provider's system; stored as read from it. */
export const IntegrationSettingsOption = z.object({ id: z.string(), label: z.string() });
export type IntegrationSettingsOption = z.infer<typeof IntegrationSettingsOption>;

/** POST /integrations/:provider/connect, grant providers only: where to send the browser to grant access. */
export interface IntegrationConnectDto {
  url: string;
}

const PROVIDER_CALLBACK_VALUE_MAX = 4000;
const providerCallbackValue = z.string().trim().max(PROVIDER_CALLBACK_VALUE_MAX).optional();

/**
 * GET /integrations/:provider/callback: what the provider sends the browser back with.
 * OAuth providers send `code`, e-conomic sends `token`; `error` when the user declined.
 */
export const IntegrationCallbackQuery = z.object({
  state: providerCallbackValue,
  code: providerCallbackValue,
  token: providerCallbackValue,
  error: providerCallbackValue,
});
export type IntegrationCallbackQuery = z.infer<typeof IntegrationCallbackQuery>;

/**
 * GET /integrations/:provider. POST …/sync reads the accounts again and answers with this too;
 * DELETE /integrations/:provider disconnects. Connecting, settings and disconnecting are for
 * admins (403 "admin_only").
 */
export interface IntegrationDetailDto extends IntegrationDto {
  settings: IntegrationSettings;
  /** Read from the provider on connect and sync; empty until then. */
  salesAccounts: IntegrationSettingsOption[];
  vatCodes: IntegrationSettingsOption[];
}

export const INTEGRATION_SYNC_KINDS = [
  "connected",
  "synced",
  "invoice_booked",
  "product_created",
  "sync_failed",
  "disconnected",
] as const;
export type IntegrationSyncKind = (typeof INTEGRATION_SYNC_KINDS)[number];

/** GET /integrations/sync-log: the newest entries of the organization, newest first. */
export const SYNC_LOG_LIMIT = 20;

export interface IntegrationSyncEntryDto {
  id: string;
  provider: IntegrationProvider;
  kind: IntegrationSyncKind;
  /** The account connected to, the invoice number booked, or what went wrong. */
  detail: string | null;
  /** True when it happened on a test account, because the provider's keys aren't set. */
  test: boolean;
  at: IsoDateTime;
}

// --- resource types

export const ATTRIBUTE_KINDS = [
  "text",
  "long_text",
  "number",
  "money",
  "date",
  "select",
  "multi_select",
  "boolean",
  "image",
  "file",
  "link",
  "relation",
] as const;
export type AttributeKind = (typeof ATTRIBUTE_KINDS)[number];

/** Kinds whose values are picked from the definition's `options`. */
export const KINDS_WITH_OPTIONS: readonly AttributeKind[] = ["select", "multi_select"];
/** Kinds a definition may mark `unique` (ISBN, number plate). */
export const KINDS_WITH_UNIQUE: readonly AttributeKind[] = ["text", "number"];

export const RENTAL_MODES = ["hourly", "daily", "loan"] as const;
export type RentalMode = (typeof RENTAL_MODES)[number];

export const UNIT_MODES = ["unique", "stock"] as const;
export type UnitMode = (typeof UNIT_MODES)[number];

/** The standard prices a type can give its products, shortest period first. */
export const PRICE_UNITS = ["hour", "day", "week", "two_weeks", "month"] as const;
export type PriceUnit = (typeof PRICE_UNITS)[number];

/** How long one unit of each price lasts; a month counts as 30 days. */
export const PRICE_UNIT_MINUTES: Record<PriceUnit, number> = {
  hour: 60,
  day: 1440,
  week: 10_080,
  two_weeks: 20_160,
  month: 43_200,
};

export const MIN_RENTAL_DAYS_MAX = 365;

export const ATTRIBUTE_LABEL_MAX = 60;
export const ATTRIBUTE_KEY_MAX = 40;
export const ATTRIBUTES_MAX = 40;
export const ATTRIBUTE_OPTIONS_MAX = 50;
export const ATTRIBUTE_OPTION_MAX = 60;
export const ATTRIBUTE_TEXT_MAX = 200;
export const ATTRIBUTE_LONG_TEXT_MAX = 5000;
export const ATTRIBUTE_URL_MAX = 2000;
/** Longest default duration or turnaround: one year in minutes. */
export const RESOURCE_TYPE_MINUTES_MAX = 525_600;
/** A lowercase snake_case key, starting with a letter. */
export const ATTRIBUTE_KEY_PATTERN = /^[a-z][a-z0-9_]*$/;

const MoneyAmount = z.number().int().min(0).max(1_000_000_000);

/** One metafield on a resource type; `key` names the value in a resource's attributes. */
export const AttributeDefinitionSchema = z
  .object({
    key: z.string().trim().min(1).max(ATTRIBUTE_KEY_MAX).regex(ATTRIBUTE_KEY_PATTERN),
    label: z.string().trim().min(1).max(ATTRIBUTE_LABEL_MAX),
    kind: z.enum(ATTRIBUTE_KINDS),
    required: z.boolean(),
    filterable: z.boolean(),
    public: z.boolean(),
    unique: z.boolean(),
    options: z.array(z.string().trim().min(1).max(ATTRIBUTE_OPTION_MAX)).max(ATTRIBUTE_OPTIONS_MAX),
    relationTypeId: z.uuid().nullable(),
  })
  .superRefine((definition, context) => {
    const hasOptions = KINDS_WITH_OPTIONS.includes(definition.kind);
    if (hasOptions && definition.options.length === 0) {
      context.addIssue({ code: "custom", path: ["options"], message: "options_required" });
    }
    if (!hasOptions && definition.options.length > 0) {
      context.addIssue({ code: "custom", path: ["options"], message: "options_not_allowed" });
    }
    if (new Set(definition.options).size !== definition.options.length) {
      context.addIssue({ code: "custom", path: ["options"], message: "options_not_unique" });
    }
    if ((definition.kind === "relation") !== (definition.relationTypeId !== null)) {
      context.addIssue({ code: "custom", path: ["relationTypeId"], message: "relation_mismatch" });
    }
    if (definition.unique && !KINDS_WITH_UNIQUE.includes(definition.kind)) {
      context.addIssue({ code: "custom", path: ["unique"], message: "unique_not_allowed" });
    }
  });
export type AttributeDefinition = z.infer<typeof AttributeDefinitionSchema>;

export const ResourceTypeRulesSchema = z.object({
  defaultDurationMinutes: z.number().int().min(1).max(RESOURCE_TYPE_MINUTES_MAX),
  /** Shortest booking in days; holds for types rented by the day or lent out. */
  minRentalDays: z.number().int().min(1).max(MIN_RENTAL_DAYS_MAX),
  deposit: MoneyAmount.nullable(),
  turnaroundMinutes: z.number().int().min(0).max(RESOURCE_TYPE_MINUTES_MAX),
});
export type ResourceTypeRules = z.infer<typeof ResourceTypeRulesSchema>;

/**
 * POST /resource-types and PUT /resource-types/:id. Attribute keys are unique within a type.
 * On update, a saved attribute keeps its key and kind (products hold values under it).
 * `priceUnits` are the standard prices every product of the type is given.
 */
export const CreateResourceTypeBody = z
  .object({
    name: z.string().trim().min(1).max(RESOURCE_TYPE_NAME_MAX),
    rentalMode: z.enum(RENTAL_MODES),
    unitMode: z.enum(UNIT_MODES),
    attributes: z.array(AttributeDefinitionSchema).max(ATTRIBUTES_MAX),
    priceUnits: z.array(z.enum(PRICE_UNITS)).max(PRICE_UNITS.length),
    rules: ResourceTypeRulesSchema,
  })
  .superRefine((body, context) => {
    const keys = body.attributes.map((attribute) => attribute.key);
    if (new Set(keys).size !== keys.length) {
      context.addIssue({ code: "custom", path: ["attributes"], message: "keys_not_unique" });
    }
    if (new Set(body.priceUnits).size !== body.priceUnits.length) {
      context.addIssue({ code: "custom", path: ["priceUnits"], message: "units_not_unique" });
    }
  });
export type CreateResourceTypeBody = z.infer<typeof CreateResourceTypeBody>;

export const UpdateResourceTypeBody = CreateResourceTypeBody;
export type UpdateResourceTypeBody = CreateResourceTypeBody;

export interface ResourceTypeDto extends CreateResourceTypeBody {
  id: string;
  resourceCount: number;
}

// --- resources

/** A value as stored in a resource's attributes; which shape depends on the attribute's kind. */
export type AttributeValue = string | number | boolean | string[] | null;
export type AttributeValues = Record<string, AttributeValue>;

export const RESOURCE_NAME_MAX = 120;
export const RESOURCE_QUANTITY_MAX = 100_000;

/** The schema for one attribute's value, built from its definition. */
export function attributeValueSchema(definition: AttributeDefinition): z.ZodType<AttributeValue> {
  const value = attributeKindSchema(definition);
  return definition.required ? value : value.nullable().optional().default(null);
}

function attributeKindSchema(definition: AttributeDefinition): z.ZodType<AttributeValue> {
  switch (definition.kind) {
    case "text":
      return z.string().trim().min(1).max(ATTRIBUTE_TEXT_MAX);
    case "long_text":
      return z.string().trim().min(1).max(ATTRIBUTE_LONG_TEXT_MAX);
    case "number":
      return z.number().finite();
    case "money":
      return MoneyAmount;
    case "date":
      return IsoDateSchema;
    case "select":
      return z.enum(definition.options as [string, ...string[]]);
    case "multi_select":
      return z.array(z.enum(definition.options as [string, ...string[]])).min(1);
    case "boolean":
      return z.boolean();
    case "image":
    case "file":
    case "link":
      return z.url().max(ATTRIBUTE_URL_MAX);
    case "relation":
      return z.uuid();
  }
}

/**
 * The schema for a resource's attribute values under its type's definitions.
 * Unknown keys are dropped; missing optional values become null.
 */
export function attributeValuesSchema(definitions: readonly AttributeDefinition[]) {
  const shape: Record<string, z.ZodType<AttributeValue>> = {};
  for (const definition of definitions) shape[definition.key] = attributeValueSchema(definition);
  return z.object(shape);
}

/**
 * POST /resources and PUT /resources/:id. `attributes` is validated against the type's
 * definitions in the API with `attributeValuesSchema`. `quantity` matters for stock types only.
 */
export const CreateResourceBody = z.object({
  resourceTypeId: z.uuid(),
  name: z.string().trim().min(1).max(RESOURCE_NAME_MAX),
  attributes: z.record(z.string(), z.unknown()),
  quantity: z.number().int().min(1).max(RESOURCE_QUANTITY_MAX).default(1),
  active: z.boolean().default(true),
});
export type CreateResourceBody = z.infer<typeof CreateResourceBody>;

export const UpdateResourceBody = CreateResourceBody.omit({ resourceTypeId: true });
export type UpdateResourceBody = z.infer<typeof UpdateResourceBody>;

/** GET /resources: one type's resources, newest first; filterable attributes as `attr.<key>`. */
export const ResourceQuery = PageQuery.extend({
  resourceTypeId: z.uuid(),
  search: Search,
});
export type ResourceQuery = z.input<typeof ResourceQuery>;

export interface ResourceDto {
  id: string;
  resourceTypeId: string;
  name: string;
  attributes: AttributeValues;
  quantity: number;
  active: boolean;
}

/** GET /resources/options: every active resource, for pickers. */
export interface ResourceOption {
  id: string;
  resourceTypeId: string;
  name: string;
}

// --- customers

export const CUSTOMER_KINDS = ["business", "private", "association"] as const;
export type CustomerKind = (typeof CUSTOMER_KINDS)[number];

/** The list filter; `business` covers associations too, since both are invoiced with a CVR. */
export const CUSTOMER_FILTERS = ["business", "private"] as const;
export type CustomerFilter = (typeof CUSTOMER_FILTERS)[number];

export const PAYMENT_TERMS = [
  "on_booking",
  "net_8",
  "net_14",
  "net_30",
  "current_month_30",
] as const;
export type PaymentTerms = (typeof PAYMENT_TERMS)[number];

export const CUSTOMER_NAME_MAX = 120;
export const CUSTOMER_TEXT_MAX = 120;
export const CVR_LENGTH = 8;
export const EAN_LENGTH = 13;
/** EAN location number for e-invoicing public customers: thirteen digits. */
export const EAN_PATTERN = /^\d{13}$/;

/** An optional text field: trimmed, and an empty string becomes null. */
function optionalText(max: number) {
  return z
    .string()
    .trim()
    .max(max)
    .nullable()
    .transform((value) => value || null);
}

function optionalPattern(pattern: RegExp) {
  return z
    .string()
    .trim()
    .nullable()
    .transform((value) => value || null)
    .refine((value) => value === null || pattern.test(value), { message: "invalid_format" });
}

/** GET /customers. Search matches name, e-mail and CVR. */
export const CustomerQuery = PageQuery.extend({
  search: Search,
  kind: z.enum(CUSTOMER_FILTERS).optional(),
});
export type CustomerQuery = z.input<typeof CustomerQuery>;

export interface CustomerListItemDto {
  id: string;
  name: string;
  email: string | null;
  kind: CustomerKind;
  bookingCount: number;
  /** Paid and open invoices, including VAT. */
  revenue: Money;
  lastBookedOn: IsoDate | null;
}

export interface CustomerBookingDto {
  id: string;
  title: string;
  /** What the booking holds: "MacBook Pro 14", 2 × Projektor Epson". */
  products: string;
  startsAt: IsoDateTime;
}

export interface CustomerDto extends CustomerListItemDto {
  phone: string | null;
  address: string | null;
  postalCity: string | null;
  cvr: string | null;
  ean: string | null;
  paymentTerms: PaymentTerms;
  createdAt: IsoDateTime;
  /** The accounting system the customer is synced to, if any. */
  accountingProvider: IntegrationProvider | null;
  upcomingBookings: CustomerBookingDto[];
  openInvoicesTotal: Money;
  paidThisYear: Money;
}

export interface CustomersSummaryDto {
  count: number;
}

function optionalEmail() {
  return z
    .string()
    .trim()
    .toLowerCase()
    .max(EMAIL_MAX)
    .nullable()
    .transform((value) => value || null)
    .refine((value) => value === null || z.email().safeParse(value).success, {
      message: "invalid_email",
    });
}

/** POST /customers and PUT /customers/:id. Private customers have no CVR or EAN. */
export const CreateCustomerBody = z
  .object({
    name: z.string().trim().min(1).max(CUSTOMER_NAME_MAX),
    kind: z.enum(CUSTOMER_KINDS),
    email: optionalEmail(),
    phone: optionalText(PHONE_MAX),
    address: optionalText(ADDRESS_MAX),
    postalCity: optionalText(CUSTOMER_TEXT_MAX),
    cvr: optionalPattern(CVR_PATTERN),
    ean: optionalPattern(EAN_PATTERN),
    paymentTerms: z.enum(PAYMENT_TERMS),
  })
  .refine((body) => body.kind !== "private" || (body.cvr === null && body.ean === null), {
    path: ["cvr"],
    message: "private_customer_has_no_cvr",
  });
export type CreateCustomerBody = z.infer<typeof CreateCustomerBody>;

export const UpdateCustomerBody = CreateCustomerBody;
export type UpdateCustomerBody = CreateCustomerBody;

/** GET /customers/options: every customer, for pickers. */
export interface CustomerOption {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  bookingCount: number;
}

// --- organization

/** Danish bank registration number: four digits. */
export const BANK_REG_PATTERN = /^\d{4}$/;
/** Danish bank account number: up to ten digits. */
export const BANK_ACCOUNT_PATTERN = /^\d{1,10}$/;

/** PUT /organization, admins only (403 "admin_only"). Empty optional fields become null. */
export const UpdateOrganizationBody = z.object({
  name: z.string().trim().min(1).max(ORGANIZATION_NAME_MAX),
  cvr: optionalPattern(CVR_PATTERN),
  address: optionalText(ADDRESS_MAX),
  postalCity: optionalText(ADDRESS_MAX),
  invoiceEmail: optionalEmail(),
  bankRegNumber: optionalPattern(BANK_REG_PATTERN),
  bankAccountNumber: optionalPattern(BANK_ACCOUNT_PATTERN),
  defaultPaymentTerms: z.enum(PAYMENT_TERMS),
});
export type UpdateOrganizationBody = z.infer<typeof UpdateOrganizationBody>;

/** GET /organization: the company that invoices, as it appears on its invoices. */
export interface OrganizationDto {
  id: string;
  name: string;
  cvr: string | null;
  address: string | null;
  postalCity: string | null;
  invoiceEmail: string | null;
  bankRegNumber: string | null;
  bankAccountNumber: string | null;
  defaultPaymentTerms: PaymentTerms;
}

/** GET /organization/members: everyone with access to the organization, oldest first. */
export interface MemberDto {
  userId: string;
  firstName: string;
  lastName: string;
  email: string;
  role: MemberRole;
  /** True for the signed-in user. */
  current: boolean;
}

// --- products

export const VAT_CLASSES = ["standard", "exempt"] as const;
export type VatClass = (typeof VAT_CLASSES)[number];

export const PRODUCT_STATUSES = ["draft", "published", "private"] as const;
export type ProductStatus = (typeof PRODUCT_STATUSES)[number];

export const PRODUCT_TAG_MAX = 40;
export const PRODUCT_TAGS_MAX = 20;
export const CATEGORY_NAME_MAX = 60;
export const PRODUCT_STOCK_MAX = 100_000;

/** A product's standard prices in øre including VAT, one per price unit its type offers. */
export const ProductPricesSchema = z.partialRecord(z.enum(PRICE_UNITS), MoneyAmount);
export type ProductPrices = z.infer<typeof ProductPricesSchema>;

/**
 * POST /products. Everything that describes the product comes from its resource type:
 * `attributes` are checked against the type's fields (kind, required, unique) and `prices`
 * may only use the type's price units. `stock` is how many can be out at once. 422
 * "integration_not_connected" when `accountingProviders` names a system the company hasn't
 * connected; 409 "attribute_not_unique" when a unique field's value is taken.
 */
export const CreateProductBody = z.object({
  resourceTypeId: z.uuid(),
  attributes: z.record(z.string(), z.unknown()),
  prices: ProductPricesSchema,
  vatClass: z.enum(VAT_CLASSES),
  stock: z.number().int().min(0).max(PRODUCT_STOCK_MAX),
  status: z.enum(PRODUCT_STATUSES),
  showInOnlineBooking: z.boolean(),
  tags: z.array(z.string().trim().min(1).max(PRODUCT_TAG_MAX)).max(PRODUCT_TAGS_MAX),
  accountingProviders: z.array(z.enum(ACCOUNTING_PROVIDERS)).max(ACCOUNTING_PROVIDERS.length),
});
export type CreateProductBody = z.infer<typeof CreateProductBody>;

export interface ProductDto {
  id: string;
  /** The resource the product is booked through. */
  resourceId: string;
}

/** GET /products/options: bookable products, for the new booking form. */
export interface ProductOption {
  id: string;
  name: string;
  typeName: string;
  stock: number;
  /** The price in its shortest unit, "195 kr. pr. dag"; null when the product has no price. */
  price: { unit: PriceUnit; amount: Money } | null;
}

/** GET /product-categories. */
export interface ProductCategory {
  id: string;
  name: string;
}

/** POST /product-categories. 409 if the name exists. */
export const CreateProductCategoryBody = z.object({
  name: z.string().trim().min(1).max(CATEGORY_NAME_MAX),
});
export type CreateProductCategoryBody = z.infer<typeof CreateProductCategoryBody>;

// --- bookings

/**
 * `linked` bookings come from a connected calendar; they are shown in the overview but don't
 * take any stock when a booking is made, which is how a collision can exist at all.
 */
export const BOOKING_STATUSES = [
  "confirmed",
  "awaiting_payment",
  "requested",
  "linked",
  "cancelled",
] as const;
export type BookingStatus = (typeof BOOKING_STATUSES)[number];

/** Bookings are shown in this zone until organizations have one of their own. */
export const BOOKING_TIME_ZONE = "Europe/Copenhagen";

export const BOOKING_NOTE_MAX = 2000;
export const BOOKING_LINES_MAX = 50;
export const BOOKING_QUANTITY_MAX = 10_000;

/** The longest period the overview shows at once. */
export const BOOKING_PERIOD_DAYS_MAX = 62;

function periodDays(period: { from: string; to: string }): number {
  return (Date.parse(period.to) - Date.parse(period.from)) / MS_PER_DAY + 1;
}

/** GET /bookings/period: `from` and `to` are both included. */
export const BookingPeriodQuery = z
  .object({ from: IsoDateSchema, to: IsoDateSchema })
  .refine((period) => periodDays(period) >= 1, { path: ["to"], message: "ends_before_start" })
  .refine((period) => periodDays(period) <= BOOKING_PERIOD_DAYS_MAX, {
    path: ["to"],
    message: "period_too_long",
  });
export type BookingPeriodQuery = z.input<typeof BookingPeriodQuery>;

/** One line of a booking: the product, how many and for when. */
export interface BookingProduct {
  name: string;
  typeName: string;
  quantity: number;
  startsAt: IsoDateTime;
  endsAt: IsoDateTime;
  /** At some moment of the line, more units are out than the product has in stock. */
  conflict: boolean;
}

export interface PeriodBooking {
  id: string;
  /** Null for a linked calendar event. */
  number: number | null;
  /** The customer's name, or a linked event's title. */
  title: string;
  status: BookingStatus;
  /** The span of its lines: the first hand-out to the last return. */
  startsAt: IsoDateTime;
  endsAt: IsoDateTime;
  products: BookingProduct[];
  /** One of its lines collides. */
  conflict: boolean;
  /** A rental whose end has passed without the resource coming back. */
  overdue: boolean;
}

/**
 * The bookings that overlap the period, by when they start, and overdue rentals wherever they
 * started: the overview shows those on today.
 */
export interface BookingPeriod {
  from: IsoDate;
  to: IsoDate;
  bookings: PeriodBooking[];
}

export type TodayBooking = PeriodBooking;

/**
 * GET /bookings/today: the overview's three cards. A hand-out or return holds only the lines
 * that go out or come back at its `startsAt` or `endsAt`; a booking whose lines move at several
 * times today is there once for each.
 */
export interface BookingToday {
  handOuts: TodayBooking[];
  returns: TodayBooking[];
  /** Overdue rentals, then upcoming bookings that collide with another. */
  attention: TodayBooking[];
}

const TimeRange = {
  startsAt: IsoDateTimeSchema,
  endsAt: IsoDateTimeSchema,
};

function endsAfterStart(range: { startsAt: string; endsAt: string }): boolean {
  return Date.parse(range.endsAt) > Date.parse(range.startsAt);
}

const endsAfterStartIssue = { path: ["endsAt"], message: "ends_before_start" };

/** A product, how many and for when; a booking has one or more. */
export const BookingLineBody = z
  .object({
    productId: z.uuid(),
    quantity: z.number().int().min(1).max(BOOKING_QUANTITY_MAX),
    ...TimeRange,
  })
  .refine(endsAfterStart, endsAfterStartIssue);
export type BookingLineBody = z.infer<typeof BookingLineBody>;

const BookingLines = z.array(BookingLineBody).min(1).max(BOOKING_LINES_MAX);

/**
 * POST /bookings/quote: the price and availability of each line before the booking is made.
 * Availability counts the type's turnaround, so a line with room can be booked.
 */
export const BookingQuoteBody = z.object({ lines: BookingLines });
export type BookingQuoteBody = z.infer<typeof BookingQuoteBody>;

export interface QuoteLine {
  label: string;
  amount: Money;
}

export interface BookingQuoteLine {
  /** "MacBook Pro 14" · 2 stk. × 3 dage × 195 kr.", with its amount for the quantity. */
  price: QuoteLine;
  stock: number;
  /** The fewest units free at any moment of the line, before this booking takes any. */
  available: number;
  /** When too few are free: the booking that holds them, and when they are all back. */
  busy: { title: string; endsAt: IsoDateTime; freeFrom: IsoDateTime } | null;
  /** Another product of the same type with room for the line, when this one has none. */
  alternative: { id: string; name: string } | null;
}

export interface BookingQuote {
  lines: BookingQuoteLine[];
  vat: Money;
  total: Money;
}

/**
 * POST /bookings. 409 "booking_overlap" with the `line` index when a product hasn't enough
 * units free; 400 "rental_too_short" when a type rented by the day or lent out is booked for
 * less than its minimum days.
 */
export const CreateBookingBody = z.object({
  customerId: z.uuid(),
  lines: BookingLines,
  internalNote: z.string().trim().max(BOOKING_NOTE_MAX),
  sendConfirmation: z.boolean(),
});
export type CreateBookingBody = z.infer<typeof CreateBookingBody>;

export interface BookingDto {
  id: string;
}

/** GET /bookings/:id. */
export interface BookingDetailDto {
  id: string;
  /** Null for a linked calendar event. */
  number: number | null;
  title: string;
  status: BookingStatus;
  startsAt: IsoDateTime;
  endsAt: IsoDateTime;
  /** A daily or loan rental, handed out and returned. */
  returnable: boolean;
  returnedAt: IsoDateTime | null;
  overdue: boolean;
  total: Money;
  internalNote: string;
  invoiceId: string | null;
  products: BookingProduct[];
  /** Null for a linked calendar event. */
  customer: { id: string; name: string; email: string | null; phone: string | null } | null;
}

// --- invoices

export const INVOICE_STATUSES = ["draft", "booked", "sent", "paid"] as const;
export type InvoiceStatus = (typeof INVOICE_STATUSES)[number];

/** The list's status tabs; `overdue` is a sent or booked invoice past its due date. */
export const INVOICE_FILTERS = ["draft", "sent", "overdue", "paid"] as const;
export type InvoiceFilter = (typeof INVOICE_FILTERS)[number];

/** GET /invoices. Search matches the number and the customer's name. */
export const InvoiceQuery = PageQuery.extend({
  status: z.enum(INVOICE_FILTERS).optional(),
  search: Search,
  customerId: z.uuid().optional(),
});
export type InvoiceQuery = z.input<typeof InvoiceQuery>;

export interface InvoiceListItemDto {
  id: string;
  number: string;
  status: InvoiceStatus;
  overdue: boolean;
  customerId: string;
  customerName: string;
  issuedOn: IsoDate;
  dueOn: IsoDate;
  total: Money;
  /** The accounting system the invoice is booked in; null while it is a draft. */
  accountingProvider: IntegrationProvider | null;
}

export interface InvoiceTotal {
  amount: Money;
  count: number;
}

export interface InvoicesSummaryDto {
  /** Finished bookings not yet invoiced; `count` is bookings. */
  ready: InvoiceTotal;
  outstanding: InvoiceTotal;
  overdue: InvoiceTotal;
  paidThisMonth: InvoiceTotal;
  /** How many invoices each status tab holds, plus `all`. */
  counts: Record<InvoiceFilter | "all", number>;
}

export const INVOICE_LINE_UNITS = ["stk.", "timer", "dage", "pers."] as const;
export type InvoiceLineUnit = (typeof INVOICE_LINE_UNITS)[number];

/** Danish VAT: standard or exempt. Each line has its own rate. */
export const INVOICE_VAT_RATES = [25, 0] as const;
export type InvoiceVatRate = (typeof INVOICE_VAT_RATES)[number];

export const INVOICE_LINES_MAX = 200;
export const INVOICE_LINE_DESCRIPTION_MAX = 300;
export const INVOICE_LINE_QUANTITY_MAX = 100_000;
/** A line's unit price, without VAT, in øre: 1 mio. kr. */
export const INVOICE_LINE_PRICE_MAX = 100_000_000;
/** An invoice's total in øre: 10 mio. kr., well inside the int columns. */
export const INVOICE_TOTAL_MAX = 1_000_000_000;
export const INVOICE_REFERENCE_MAX = 120;
export const INVOICE_ORDER_NUMBER_MAX = 60;
export const INVOICE_NOTE_MAX = 2000;

/** At most two decimals, e.g. 2,5 timer. */
function hasTwoDecimals(value: number): boolean {
  return Math.abs(value * 100 - Math.round(value * 100)) < 1e-6;
}

/** One invoice line as the editor sends it. Prices are without VAT. */
export const InvoiceLineInput = z.object({
  /** The booking the line came from; it is invoiced with this invoice. */
  bookingId: z.uuid().nullable(),
  description: z.string().trim().min(1).max(INVOICE_LINE_DESCRIPTION_MAX),
  quantity: z
    .number()
    .positive()
    .max(INVOICE_LINE_QUANTITY_MAX)
    .refine(hasTwoDecimals, "At most two decimals"),
  unit: z.enum(INVOICE_LINE_UNITS),
  unitPrice: z.number().int().min(0).max(INVOICE_LINE_PRICE_MAX),
  vatRatePercent: z.union([z.literal(25), z.literal(0)]),
});
export type InvoiceLineInput = z.infer<typeof InvoiceLineInput>;

/** A line's amount without VAT, in whole øre. */
export function invoiceLineAmount(line: Pick<InvoiceLineInput, "quantity" | "unitPrice">): Money {
  return Math.round(line.quantity * line.unitPrice);
}

/** Subtotal, VAT and total of a set of lines; VAT is summed per rate and rounded once. */
export function invoiceTotals(
  lines: Pick<InvoiceLineInput, "quantity" | "unitPrice" | "vatRatePercent">[],
): {
  subtotal: Money;
  vat: Money;
  total: Money;
} {
  let subtotal = 0;
  const byRate = new Map<number, number>();
  for (const line of lines) {
    const amount = invoiceLineAmount(line);
    subtotal += amount;
    byRate.set(line.vatRatePercent, (byRate.get(line.vatRatePercent) ?? 0) + amount);
  }
  let vat = 0;
  for (const [rate, base] of byRate) vat += Math.round((base * rate) / 100);
  return { subtotal, vat, total: subtotal + vat };
}

/**
 * POST /invoices and PUT /invoices/:id (drafts only). `bookingIds` are the customer's
 * uninvoiced bookings to invoice; every line that came from a booking names one of them.
 */
export const SaveInvoiceBody = z
  .object({
    customerId: z.uuid(),
    issuedOn: IsoDateSchema,
    paymentTerms: z.enum(PAYMENT_TERMS),
    bookingIds: z.array(z.uuid()).max(INVOICE_LINES_MAX),
    lines: z.array(InvoiceLineInput).max(INVOICE_LINES_MAX),
    reference: optionalText(INVOICE_REFERENCE_MAX),
    orderNumber: optionalText(INVOICE_ORDER_NUMBER_MAX),
    note: z.string().trim().max(INVOICE_NOTE_MAX),
  })
  .superRefine((body, ctx) => {
    const bookingIds = new Set(body.bookingIds);
    if (bookingIds.size !== body.bookingIds.length) {
      ctx.addIssue({ code: "custom", path: ["bookingIds"], message: "Bookings must be unique" });
    }
    body.lines.forEach((line, index) => {
      if (line.bookingId !== null && !bookingIds.has(line.bookingId)) {
        ctx.addIssue({
          code: "custom",
          path: ["lines", index, "bookingId"],
          message: "The line's booking must be one of bookingIds",
        });
      }
    });
    if (invoiceTotals(body.lines).total > INVOICE_TOTAL_MAX) {
      ctx.addIssue({ code: "custom", path: ["lines"], message: "The invoice total is too large" });
    }
  });
export type SaveInvoiceBody = z.infer<typeof SaveInvoiceBody>;

/** Days from the invoice date to the due date; `current_month_30` counts from the month's end. */
export const PAYMENT_TERMS_DAYS: Record<PaymentTerms, number> = {
  on_booking: 0,
  net_8: 8,
  net_14: 14,
  net_30: 30,
  current_month_30: 30,
};

const MS_PER_DAY = 86_400_000;

function utcDay(date: IsoDate): number {
  return Date.parse(`${date}T00:00:00Z`);
}

function isoDay(time: number): IsoDate {
  return new Date(time).toISOString().slice(0, 10);
}

/** The due date and the days until it, from the invoice date and the payment terms. */
export function invoiceDueDate(
  issuedOn: IsoDate,
  terms: PaymentTerms,
): { dueOn: IsoDate; days: number } {
  const issued = utcDay(issuedOn);
  const day = new Date(issued);
  const from =
    terms === "current_month_30"
      ? Date.UTC(day.getUTCFullYear(), day.getUTCMonth() + 1, 0)
      : issued;
  const due = from + PAYMENT_TERMS_DAYS[terms] * MS_PER_DAY;
  return { dueOn: isoDay(due), days: Math.round((due - issued) / MS_PER_DAY) };
}

/** GET /invoices/ready-bookings: a customer's bookings that can go on an invoice. */
export const InvoiceBookingsQuery = z.object({
  customerId: z.uuid(),
  /** When editing a draft: its own bookings are listed too. */
  invoiceId: z.uuid().optional(),
});
export type InvoiceBookingsQuery = z.input<typeof InvoiceBookingsQuery>;

/** A finished booking not yet on another invoice, with the lines it adds. */
export interface InvoiceBookingDto {
  id: string;
  title: string;
  /** What the booking holds: "MacBook Pro 14", 2 × Projektor Epson". */
  products: string;
  startsAt: IsoDateTime;
  endsAt: IsoDateTime;
  /** Incl. VAT. */
  total: Money;
  lines: InvoiceLineInput[];
}

/** GET /products/invoice-options: products to add as invoice lines, priced without VAT. */
export interface InvoiceProductOption {
  id: string;
  name: string;
  unit: InvoiceLineUnit;
  unitPrice: Money;
  vatRatePercent: InvoiceVatRate;
}

/** GET /invoices/next-number: the number the next invoice gets; not reserved. */
export interface InvoiceNumberDto {
  number: string;
}

export interface InvoiceReadyResultDto {
  created: number;
}

/** A seller or buyer as printed on the invoice; stored as a snapshot in a JSONB column. */
export const StoredInvoiceParty = z.object({
  name: z.string(),
  attention: z.string().nullable(),
  addressLines: z.array(z.string()),
  vatNumber: z.string().nullable(),
  email: z.string().nullable(),
});
export type InvoiceParty = z.infer<typeof StoredInvoiceParty>;

export interface InvoiceLine {
  id: string;
  bookingId: string | null;
  description: string;
  quantity: number;
  unit: InvoiceLineUnit;
  /** Without VAT, like `amount`. */
  unitPrice: Money;
  amount: Money;
  vatRatePercent: InvoiceVatRate;
}

export interface InvoiceEvent {
  id: string;
  at: IsoDateTime;
  text: string;
}

export interface InvoiceDto {
  id: string;
  number: string;
  status: InvoiceStatus;
  issuedOn: IsoDate;
  dueOn: IsoDate;
  paymentTerms: PaymentTerms;
  paymentTermsDays: number;
  currency: string;
  customerId: string;
  /** The first booking on the invoice, for the back link; null for a free invoice. */
  bookingId: string | null;
  bookingTitle: string | null;
  bookingCount: number;
  bookingIds: string[];
  reference: string | null;
  orderNumber: string | null;
  note: string;
  seller: InvoiceParty;
  customer: InvoiceParty;
  lines: InvoiceLine[];
  subtotal: Money;
  /** The rate when every line has the same one, else null ("Moms" without a percentage). */
  vatRatePercent: InvoiceVatRate | null;
  vat: Money;
  total: Money;
  paymentInstructions: string[];
  history: InvoiceEvent[];
}

/** How an issued invoice reaches the customer: e-mail with the PDF, or not at all (PDF only). */
export const INVOICE_DELIVERIES = ["email", "none"] as const;
export type InvoiceDelivery = (typeof INVOICE_DELIVERIES)[number];

/**
 * POST /invoices/:id/send: issues a draft. It is booked in the accounting system when one is
 * given (null: not booked) and e-mailed to the customer with the PDF when delivery is "email".
 * Dinero books it for real when the company's keys are stored, otherwise on a test account;
 * 502 "booking_failed" leaves the invoice a draft.
 */
export const SendInvoiceBody = z.object({
  integrationProvider: z.enum(ACCOUNTING_PROVIDERS).nullable(),
  createCustomer: z.boolean(),
  delivery: z.enum(INVOICE_DELIVERIES),
});
export type SendInvoiceBody = z.infer<typeof SendInvoiceBody>;

// --- navigation

export interface NextBookingDto {
  title: string;
  /** What the booking holds: "MacBook Pro 14", 2 × Projektor Epson". */
  products: string;
  startsAt: IsoDateTime;
}

/** GET /navigation: the rail's badges and the organization's next booking. */
export interface NavigationDto {
  /** Bookings that start today. */
  bookingsToday: number;
  /** Ended bookings waiting to be invoiced. */
  invoicesReady: number;
  nextBooking: NextBookingDto | null;
}

// --- health

export interface HealthDto {
  status: "ok";
}
