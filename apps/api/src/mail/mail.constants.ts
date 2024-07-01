/** SMTP over implicit TLS; every other port starts plain and upgrades with STARTTLS. */
export const SMTP_TLS_PORT = 465;

export const BRAND_COLOR = "#0E6B5C";

export const ACTIVATION_MAIL = {
  subject: "Aktivér din Kept-konto",
  heading: "Velkommen til Kept",
  intro: "Klik på knappen for at bekræfte din e-mail og aktivere din konto.",
  button: "Aktivér konto",
  outro: "Linket virker i 24 timer. Har du ikke oprettet en konto, kan du se bort fra denne mail.",
};

export const PASSWORD_RESET_MAIL = {
  subject: "Vælg en ny adgangskode til Kept",
  heading: "Glemt adgangskode?",
  intro: "Klik på knappen for at vælge en ny adgangskode.",
  button: "Vælg ny adgangskode",
  outro:
    "Linket virker én gang i 30 minutter. Har du ikke bedt om det, kan du se bort fra denne mail.",
};
