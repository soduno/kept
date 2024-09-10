import type { Locale, PaymentTerms, TimeZone, WeekStart } from "@kept/contracts";
import type {
  EMPTY_PASSWORD_FORM,
  SAVABLE_SETTINGS_TABS,
  SETTINGS_TABS,
} from "@/constants/settings/settings.constants";

export type SettingsTab = (typeof SETTINGS_TABS)[number]["value"];
export type SavableSettingsTab = (typeof SAVABLE_SETTINGS_TABS)[number];

export interface NotificationSetting {
  name: string;
  label: string;
  on: boolean;
}

export interface Subscription {
  plan: string;
  price: string;
  renews: string;
  card: string;
}

/** What the API doesn't hold yet: notifications, two-step sign-in and the subscription. */
export interface Settings {
  twoFactor: boolean;
  notifications: NotificationSetting[];
  subscription: Subscription;
}

export interface ProfileFormValues {
  firstName: string;
  lastName: string;
  phone: string;
  locale: Locale;
  timeZone: TimeZone;
  weekStartsOn: WeekStart;
}

export type PasswordFormValues = typeof EMPTY_PASSWORD_FORM;

export interface CompanyFormValues {
  name: string;
  cvr: string;
  address: string;
  postalCity: string;
  bankRegNumber: string;
  bankAccountNumber: string;
  defaultPaymentTerms: PaymentTerms;
}
