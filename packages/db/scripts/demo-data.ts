/** What `seed-demo.ts` puts into the newest activated account. Dev only, never in tests. */

export type PriceUnit = "hour" | "day" | "week" | "two_weeks" | "month";
type FieldKind =
  | "text"
  | "long_text"
  | "number"
  | "money"
  | "date"
  | "select"
  | "multi_select"
  | "boolean"
  | "image"
  | "link";

export interface FieldDefinition {
  key: string;
  label: string;
  kind: FieldKind;
  required: boolean;
  filterable: boolean;
  public: boolean;
  unique: boolean;
  options: string[];
  relationTypeId: null;
}

export type FieldValue = string | number | boolean | string[];

export interface DemoProduct {
  values: Record<string, FieldValue>;
  /** Øre including VAT, per price unit. */
  prices: Partial<Record<PriceUnit, number>>;
}

/** When a type's resources are booked: hourly slots, or rentals counted in whole days. */
export type Schedule =
  | { kind: "slots"; today: [number, number][][]; pattern: [number, number][] }
  | { kind: "rentals"; anchors: [number, number][]; lengths: number[] };

export interface DemoType {
  name: string;
  rentalMode: "hourly" | "daily" | "loan";
  priceUnits: PriceUnit[];
  defaultDurationMinutes: number;
  minRentalDays: number;
  deposit: number | null;
  turnaroundMinutes: number;
  vatClass: "standard" | "exempt";
  fields: FieldDefinition[];
  products: DemoProduct[];
  schedule: Schedule;
}

export interface DemoCustomer {
  name: string;
  kind: "business" | "private" | "association";
  email: string;
  phone: string;
  address: string;
  postalCity: string;
  cvr: string | null;
}

/** Demo rows are found again by these, so a new run replaces them instead of adding more. */
export const DEMO_EMAIL_DOMAIN = "@kept-demo.dk";
export const DEMO_TAG = "demo";
export const DEMO_EXTERNAL_PREFIX = "demo:";

export const DAYS_BACK = 30;
export const DAYS_AHEAD = 30;
export const RENTAL_HOUR = 10;

function field(
  key: string,
  label: string,
  kind: FieldKind,
  extra: Partial<FieldDefinition> = {},
): FieldDefinition {
  return {
    key,
    label,
    kind,
    required: false,
    filterable: false,
    public: true,
    unique: false,
    options: [],
    relationTypeId: null,
    ...extra,
  };
}

export const DEMO_TYPES: DemoType[] = [
  {
    name: "Lokaler",
    rentalMode: "hourly",
    priceUnits: ["hour", "day"],
    defaultDurationMinutes: 120,
    minRentalDays: 1,
    deposit: null,
    turnaroundMinutes: 30,
    vatClass: "standard",
    fields: [
      field("navn", "Navn", "text", { required: true }),
      field("kapacitet", "Kapacitet (personer)", "number", { required: true, filterable: true }),
      field("etage", "Etage", "select", { options: ["Stuen", "1. sal", "2. sal"] }),
      field("udstyr", "Udstyr", "multi_select", {
        filterable: true,
        options: ["Projektor", "Skærm", "Whiteboard", "Videomøde", "Køkken"],
      }),
      field("handicapvenlig", "Handicapvenlig", "boolean", { filterable: true }),
      field("beskrivelse", "Beskrivelse", "long_text"),
      field("billede", "Billede", "image"),
    ],
    products: [
      {
        values: {
          navn: "Mødelokale Øresund",
          kapacitet: 8,
          etage: "Stuen",
          udstyr: ["Skærm", "Whiteboard", "Videomøde"],
          handicapvenlig: true,
          beskrivelse: "Lyst lokale med udsigt over havnen og plads til otte.",
        },
        prices: { hour: 45_000, day: 280_000 },
      },
      {
        values: {
          navn: "Mødelokale Kattegat",
          kapacitet: 12,
          etage: "1. sal",
          udstyr: ["Projektor", "Whiteboard"],
          handicapvenlig: false,
          beskrivelse: "Klassisk mødelokale med langbord.",
        },
        prices: { hour: 55_000, day: 340_000 },
      },
      {
        values: {
          navn: "Konferencesal Bælt",
          kapacitet: 40,
          etage: "2. sal",
          udstyr: ["Projektor", "Skærm", "Videomøde"],
          handicapvenlig: true,
          beskrivelse: "Stor sal til konferencer og workshops, kan deles i to.",
        },
        prices: { hour: 120_000, day: 750_000 },
      },
      {
        values: {
          navn: "Kreativt rum",
          kapacitet: 6,
          etage: "1. sal",
          udstyr: ["Whiteboard"],
          handicapvenlig: false,
          beskrivelse: "Uformelt rum med sofaer og skrivevægge.",
        },
        prices: { hour: 30_000 },
      },
      {
        values: {
          navn: "Fællessalen",
          kapacitet: 80,
          etage: "Stuen",
          udstyr: ["Skærm", "Køkken"],
          handicapvenlig: true,
          beskrivelse: "Til fester, fællesspisning og arrangementer om aftenen.",
        },
        prices: { hour: 90_000, day: 450_000 },
      },
    ],
    schedule: {
      kind: "slots",
      today: [
        [
          [8, 10],
          [10.5, 12],
          [13, 15.5],
        ],
        [
          [9, 12],
          [13, 14],
          [15, 17],
        ],
        [[8.5, 16]],
        [
          [10, 11],
          [12, 13.5],
        ],
        [[17, 22]],
      ],
      pattern: [
        [9, 11],
        [13, 16],
      ],
    },
  },
  {
    name: "Hardware",
    rentalMode: "daily",
    priceUnits: ["day", "week"],
    defaultDurationMinutes: 1440,
    minRentalDays: 1,
    deposit: 50_000,
    turnaroundMinutes: 60,
    vatClass: "standard",
    fields: [
      field("navn", "Navn", "text", { required: true }),
      field("maerke", "Mærke", "select", {
        filterable: true,
        options: ["Apple", "Lenovo", "Dell", "Canon", "Sony"],
      }),
      field("serienummer", "Serienummer", "text", { required: true, unique: true, public: false }),
      field("anskaffet", "Anskaffet", "date", { public: false }),
      field("indkobspris", "Indkøbspris", "money", { public: false }),
      field("tilbehoer", "Tilbehør", "multi_select", {
        options: ["Oplader", "Taske", "Mus", "Ekstra batteri", "Stativ"],
      }),
      field("noter", "Noter", "long_text", { public: false }),
    ],
    products: [
      {
        values: {
          navn: 'MacBook Pro 14"',
          maerke: "Apple",
          serienummer: "C02FK3ZLMD6T",
          anskaffet: "2025-03-14",
          indkobspris: 1_899_500,
          tilbehoer: ["Oplader", "Taske"],
        },
        prices: { day: 25_000, week: 120_000 },
      },
      {
        values: {
          navn: "Lenovo ThinkPad X1 Carbon",
          maerke: "Lenovo",
          serienummer: "PF3XK8L2",
          anskaffet: "2024-09-02",
          indkobspris: 1_249_900,
          tilbehoer: ["Oplader", "Mus"],
        },
        prices: { day: 20_000, week: 95_000 },
      },
      {
        values: {
          navn: 'Dell UltraSharp 27"',
          maerke: "Dell",
          serienummer: "CN0H7N1K74261",
          anskaffet: "2024-01-20",
          indkobspris: 449_900,
        },
        prices: { day: 8_000, week: 35_000 },
      },
      {
        values: {
          navn: "Canon EOS R6",
          maerke: "Canon",
          serienummer: "033021004512",
          anskaffet: "2025-06-01",
          indkobspris: 1_699_000,
          tilbehoer: ["Ekstra batteri", "Taske", "Stativ"],
          noter: "Tjek sensoren efter hver udlejning.",
        },
        prices: { day: 45_000, week: 220_000 },
      },
      {
        values: {
          navn: "Sony projektor VPL-PHZ61",
          maerke: "Sony",
          serienummer: "5012874",
          anskaffet: "2023-11-08",
          indkobspris: 2_150_000,
          tilbehoer: ["Taske"],
        },
        prices: { day: 60_000, week: 280_000 },
      },
    ],
    schedule: {
      kind: "rentals",
      anchors: [
        [-3, 2],
        [-1, 4],
        [-6, 1],
        [3, 6],
        [8, 12],
      ],
      lengths: [3, 5, 2, 7, 4],
    },
  },
  {
    name: "Bøger",
    rentalMode: "loan",
    priceUnits: ["two_weeks"],
    defaultDurationMinutes: 20_160,
    minRentalDays: 14,
    deposit: null,
    turnaroundMinutes: 0,
    vatClass: "exempt",
    fields: [
      field("titel", "Titel", "text", { required: true }),
      field("forfatter", "Forfatter", "text", { required: true, filterable: true }),
      field("isbn", "ISBN", "text", { required: true, unique: true }),
      field("udgivet", "Udgivelsesår", "number"),
      field("genre", "Genre", "select", {
        filterable: true,
        options: ["Roman", "Krimi", "Fagbog", "Børnebog"],
      }),
      field("stand", "Stand", "select", { options: ["Som ny", "God", "Slidt"] }),
      field("beskrivelse", "Beskrivelse", "long_text"),
    ],
    products: [
      {
        values: {
          titel: "Kongens Fald",
          forfatter: "Johannes V. Jensen",
          isbn: "978-87-02-01234-5",
          udgivet: 1901,
          genre: "Roman",
          stand: "God",
        },
        prices: { two_weeks: 0 },
      },
      {
        values: {
          titel: "Lykke-Per",
          forfatter: "Henrik Pontoppidan",
          isbn: "978-87-02-02345-6",
          udgivet: 1904,
          genre: "Roman",
          stand: "Slidt",
        },
        prices: { two_weeks: 0 },
      },
      {
        values: {
          titel: "Frøken Smillas fornemmelse for sne",
          forfatter: "Peter Høeg",
          isbn: "978-87-02-03456-7",
          udgivet: 1992,
          genre: "Krimi",
          stand: "Som ny",
        },
        prices: { two_weeks: 0 },
      },
      {
        values: {
          titel: "Kvinden i buret",
          forfatter: "Jussi Adler-Olsen",
          isbn: "978-87-02-04567-8",
          udgivet: 2007,
          genre: "Krimi",
          stand: "God",
        },
        prices: { two_weeks: 0 },
      },
      {
        values: {
          titel: "Det forsømte forår",
          forfatter: "Hans Scherfig",
          isbn: "978-87-02-05678-9",
          udgivet: 1940,
          genre: "Roman",
          stand: "God",
        },
        prices: { two_weeks: 0 },
      },
      {
        values: {
          titel: "Danmarks fugle",
          forfatter: "Benny Génsbøl",
          isbn: "978-87-02-06789-0",
          udgivet: 2016,
          genre: "Fagbog",
          stand: "Som ny",
          beskrivelse: "Felthåndbog med alle danske ynglefugle.",
        },
        prices: { two_weeks: 2_500 },
      },
    ],
    schedule: {
      kind: "rentals",
      anchors: [
        [-10, 4],
        [-5, 9],
        [-13, 1],
        [-20, 1],
        [5, 19],
        [12, 26],
      ],
      lengths: [14, 21],
    },
  },
  {
    name: "Køretøjer",
    rentalMode: "daily",
    priceUnits: ["day", "week"],
    defaultDurationMinutes: 1440,
    minRentalDays: 1,
    deposit: 300_000,
    turnaroundMinutes: 120,
    vatClass: "standard",
    fields: [
      field("navn", "Navn", "text", { required: true }),
      field("nummerplade", "Nummerplade", "text", { required: true, unique: true }),
      field("braendstof", "Brændstof", "select", {
        filterable: true,
        options: ["Benzin", "Diesel", "El", "Hybrid"],
      }),
      field("saeder", "Sæder", "number", { filterable: true }),
      field("kilometer", "Kilometerstand", "number", { public: false }),
      field("syn", "Næste syn", "date", { public: false }),
      field("traekkrog", "Trækkrog", "boolean", { filterable: true }),
    ],
    products: [
      {
        values: {
          navn: "VW Transporter",
          nummerplade: "CX 12 345",
          braendstof: "Diesel",
          saeder: 3,
          kilometer: 84_210,
          syn: "2027-04-01",
          traekkrog: true,
        },
        prices: { day: 69_500, week: 395_000 },
      },
      {
        values: {
          navn: "Ford Transit kassevogn",
          nummerplade: "DK 48 912",
          braendstof: "Diesel",
          saeder: 3,
          kilometer: 121_400,
          syn: "2027-01-15",
          traekkrog: true,
        },
        prices: { day: 74_500, week: 420_000 },
      },
      {
        values: {
          navn: "Tesla Model Y",
          nummerplade: "EL 77 301",
          braendstof: "El",
          saeder: 5,
          kilometer: 32_050,
          syn: "2028-06-30",
          traekkrog: false,
        },
        prices: { day: 89_500, week: 520_000 },
      },
      {
        values: {
          navn: "Toyota Proace ladvogn",
          nummerplade: "BV 30 118",
          braendstof: "Diesel",
          saeder: 3,
          kilometer: 67_800,
          syn: "2027-09-12",
          traekkrog: true,
        },
        prices: { day: 64_500 },
      },
    ],
    schedule: {
      kind: "rentals",
      anchors: [
        [-2, 3],
        [-4, 1],
        [2, 5],
        [6, 9],
      ],
      lengths: [2, 4, 1, 6],
    },
  },
  {
    name: "Medarbejdere",
    rentalMode: "hourly",
    priceUnits: ["hour"],
    defaultDurationMinutes: 240,
    minRentalDays: 1,
    deposit: null,
    turnaroundMinutes: 0,
    vatClass: "standard",
    fields: [
      field("navn", "Navn", "text", { required: true }),
      field("rolle", "Rolle", "select", {
        required: true,
        filterable: true,
        options: ["Tekniker", "Instruktør", "Konsulent", "Chauffør"],
      }),
      field("kompetencer", "Kompetencer", "multi_select", {
        filterable: true,
        options: ["Lyd", "Lys", "AV-opsætning", "Kørekort C", "Førstehjælp"],
      }),
      field("telefon", "Telefon", "text", { public: false }),
      field("profil", "Profil", "link"),
    ],
    products: [
      {
        values: {
          navn: "Mads Nielsen",
          rolle: "Tekniker",
          kompetencer: ["Lyd", "Lys", "AV-opsætning"],
          telefon: "+45 22 41 18 90",
        },
        prices: { hour: 62_500 },
      },
      {
        values: {
          navn: "Sofie Jensen",
          rolle: "Instruktør",
          kompetencer: ["Førstehjælp"],
          telefon: "+45 31 07 55 12",
        },
        prices: { hour: 75_000 },
      },
      {
        values: {
          navn: "Ahmed Hassan",
          rolle: "Chauffør",
          kompetencer: ["Kørekort C"],
          telefon: "+45 40 92 63 01",
        },
        prices: { hour: 48_000 },
      },
      {
        values: {
          navn: "Line Kristensen",
          rolle: "Konsulent",
          kompetencer: ["AV-opsætning"],
          telefon: "+45 28 66 30 47",
          profil: "https://www.linkedin.com/in/line-kristensen-demo",
        },
        prices: { hour: 95_000 },
      },
    ],
    schedule: {
      kind: "slots",
      today: [
        [[8, 12]],
        [[9, 15]],
        [
          [7, 11],
          [12, 16],
        ],
        [[13, 17]],
      ],
      pattern: [
        [8, 12],
        [13, 16],
      ],
    },
  },
];

export const DEMO_CUSTOMERS: DemoCustomer[] = [
  {
    name: "Nordlys Arkitekter ApS",
    kind: "business",
    email: `kontakt${DEMO_EMAIL_DOMAIN}`,
    phone: "+45 33 12 45 67",
    address: "Strandgade 27",
    postalCity: "1401 København K",
    cvr: "38214567",
  },
  {
    name: "Havnens Revision A/S",
    kind: "business",
    email: `bogholderi${DEMO_EMAIL_DOMAIN}`,
    phone: "+45 86 20 11 00",
    address: "Bernhardt Jensens Boulevard 4",
    postalCity: "8000 Aarhus C",
    cvr: "29876543",
  },
  {
    name: "Grøn Event ApS",
    kind: "business",
    email: `event${DEMO_EMAIL_DOMAIN}`,
    phone: "+45 70 20 30 40",
    address: "Vesterbrogade 112",
    postalCity: "1620 København V",
    cvr: "41235678",
  },
  {
    name: "Teknik & Lyd I/S",
    kind: "business",
    email: `booking${DEMO_EMAIL_DOMAIN}`,
    phone: "+45 61 44 22 10",
    address: "Industrivej 8",
    postalCity: "5000 Odense C",
    cvr: "36547812",
  },
  {
    name: "Vejle Kommune, Kultur",
    kind: "business",
    email: `kultur${DEMO_EMAIL_DOMAIN}`,
    phone: "+45 76 81 00 00",
    address: "Skolegade 1",
    postalCity: "7100 Vejle",
    cvr: "29189900",
  },
  {
    name: "Lindholm Byg ApS",
    kind: "business",
    email: `info${DEMO_EMAIL_DOMAIN}`,
    phone: "+45 98 12 34 56",
    address: "Hobrovej 210",
    postalCity: "9200 Aalborg SV",
    cvr: "40112233",
  },
  {
    name: "Roskilde Roklub",
    kind: "association",
    email: `formand${DEMO_EMAIL_DOMAIN}`,
    phone: "+45 46 35 12 08",
    address: "Strandvejen 33",
    postalCity: "4000 Roskilde",
    cvr: "15283746",
  },
  {
    name: "Anna Mortensen",
    kind: "private",
    email: `anna.mortensen${DEMO_EMAIL_DOMAIN}`,
    phone: "+45 20 45 67 89",
    address: "Blågårdsgade 14, 2. th.",
    postalCity: "2200 København N",
    cvr: null,
  },
  {
    name: "Jonas Holm",
    kind: "private",
    email: `jonas.holm${DEMO_EMAIL_DOMAIN}`,
    phone: "+45 51 22 33 44",
    address: "Søndergade 9",
    postalCity: "8600 Silkeborg",
    cvr: null,
  },
  {
    name: "Mette Lund",
    kind: "private",
    email: `mette.lund${DEMO_EMAIL_DOMAIN}`,
    phone: "+45 26 78 90 12",
    address: "Klostervej 5",
    postalCity: "4200 Slagelse",
    cvr: null,
  },
  {
    name: "Peter Damgaard",
    kind: "private",
    email: `peter.damgaard${DEMO_EMAIL_DOMAIN}`,
    phone: "+45 42 19 08 77",
    address: "Ålekistevej 61",
    postalCity: "2720 Vanløse",
    cvr: null,
  },
  {
    name: "Camilla Berg",
    kind: "private",
    email: `camilla.berg${DEMO_EMAIL_DOMAIN}`,
    phone: "+45 30 11 92 46",
    address: "Torvet 3",
    postalCity: "6700 Esbjerg",
    cvr: null,
  },
];

/** The calendar event that runs into a booking today, so the timeline shows a collision. */
export const LINKED_EVENT = { title: "Outlook: Bestyrelsesmøde", from: 10, to: 11.5 };

/** The status of each invoice, oldest first; open ones get overdue as their due date passes. */
export const INVOICE_PLAN = [
  "sent",
  "paid",
  "sent",
  "paid",
  "paid",
  "draft",
  "sent",
  "draft",
  "sent",
] as const;
export const INVOICE_TERMS_DAYS = 8;
export const BOOKINGS_PER_INVOICE = 2;
