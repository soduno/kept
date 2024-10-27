import {
  INTEGRATIONS_HREF,
  NEW_PRODUCT_HREF,
  RESOURCE_TYPES_HREF,
} from "@/constants/navigation/navigation.constants";
import type { FlowStep, TimelineRow, WelcomeTask } from "@/types/auth";

export const PASSWORD_MIN_LENGTH = 8;
/** Long enough to count as strong without a symbol. */
export const LONG_PASSWORD_LENGTH = 14;
export const PASSWORD_METER_BARS = 4;
export const PASSWORD_HINT = "Mindst 8 tegn. Brug gerne tal og store bogstaver.";
export const PASSWORD_TOO_SHORT = "For kort: mindst 8 tegn";

export const AFTER_SIGN_IN_HREF = "/bookings";
export const LOGIN_HREF = "/login";
export const REGISTER_HREF = "/register";
export const CHECK_EMAIL_PATH = "/check-email";
export const WELCOME_HREF = "/welcome";
export const MISSING_RESET_LINK = "Åbn linket fra mailen for at vælge en ny adgangskode.";

export const RENTAL_KINDS = [
  "Lokaler",
  "Udstyr",
  "Bøger",
  "Køretøjer",
  "Medarbejdertid",
  "Andet",
] as const;
export const DEFAULT_RENTAL_KIND = "Lokaler";
export const OTHER_RENTAL_KIND = "Andet";

export const PASSWORD_RESET_STEPS: FlowStep[] = [
  { name: "E-mail", icon: "at-sign" },
  { name: "Tjek mail", icon: "inbox" },
  { name: "Ny kode", icon: "key" },
];

export const ACTIVATION_STEPS: FlowStep[] = [
  { name: "Opret konto", icon: "user" },
  { name: "Tjek mail", icon: "inbox" },
  { name: "Kom i gang", icon: "check" },
];

export const WELCOME_TASKS: WelcomeTask[] = [
  {
    title: "Opret en ressourcetype",
    text: "Bestem, hvad du udlejer, og hvilke felter det skal have.",
    duration: "ca. 2 min.",
    href: RESOURCE_TYPES_HREF,
    icon: "grid-plus",
  },
  {
    title: "Tilføj dit første produkt",
    text: "Udfyld felterne og vælg priser.",
    duration: "ca. 2 min.",
    href: NEW_PRODUCT_HREF,
    icon: "package",
  },
  {
    title: "Forbind dit regnskab",
    text: "Dinero eller e-conomic, så fakturaer bogføres af sig selv.",
    duration: "ca. 1 min.",
    href: INTEGRATIONS_HREF,
    icon: "link",
  },
];

export const LOGIN_TIMELINE: TimelineRow[] = [
  {
    label: "Lokale A",
    bars: [
      { left: 4, width: 34, tone: "light" },
      { left: 52, width: 30, tone: "dark" },
    ],
  },
  {
    label: "Lokale B",
    bars: [
      { left: 12, width: 40, tone: "dark" },
      { left: 64, width: 22, tone: "light" },
    ],
  },
  {
    label: "Anna Berg",
    bars: [
      { left: 24, width: 20, tone: "light" },
      { left: 58, width: 16, tone: "dark" },
    ],
  },
];

export const LOGIN_POINTS = [
  "✓ Advarer automatisk om dobbeltbookinger",
  "✓ Faktura direkte til Dinero og e-conomic",
  "✓ Produkter med varianter, priser og moms",
];

export const REGISTER_STEPS = [
  {
    title: "Opret dine ressourcetyper",
    text: "Lokaler, udstyr, bøger eller noget helt fjerde.",
  },
  { title: "Forbind dit regnskab", text: "Dinero eller e-conomic med ét klik." },
  { title: "Tag imod bookinger", text: "Kept advarer, før noget bliver dobbeltbooket." },
];
