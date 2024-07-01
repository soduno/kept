import { BRAND_COLOR } from "./mail.constants.js";
import type { OutgoingMail } from "./mail-transport.js";

export interface ActionMailCopy {
  subject: string;
  heading: string;
  intro: string;
  button: string;
  outro: string;
}

const HTML_ESCAPES: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => HTML_ESCAPES[character] ?? character);
}

/** A short mail with one button, in Kept's look, plus the same in plain text. */
export function actionMail(to: string, copy: ActionMailCopy, link: string): OutgoingMail {
  const href = escapeHtml(link);
  const html = `<!doctype html>
<html lang="da">
<body style="margin:0;padding:32px 16px;background:#F6F6F3;font-family:Inter,Arial,sans-serif;color:#16181D">
  <div style="max-width:480px;margin:0 auto;padding:32px;background:#FFFFFF;border:1px solid #E4E4DF;border-radius:12px">
    <p style="margin:0 0 24px;font-size:22px;font-weight:600">Kept</p>
    <h1 style="margin:0 0 12px;font-size:24px;font-weight:600">${escapeHtml(copy.heading)}</h1>
    <p style="margin:0 0 24px;font-size:15px;line-height:1.5;color:#5B5F66">${escapeHtml(copy.intro)}</p>
    <a href="${href}" style="display:inline-block;padding:14px 24px;border-radius:10px;background:${BRAND_COLOR};color:#FFFFFF;font-size:15px;font-weight:600;text-decoration:none">${escapeHtml(copy.button)}</a>
    <p style="margin:24px 0 8px;font-size:13px;color:#5B5F66">Virker knappen ikke, så kopiér linket ind i din browser:</p>
    <p style="margin:0 0 24px;font-size:13px;word-break:break-all"><a href="${href}" style="color:${BRAND_COLOR}">${href}</a></p>
    <p style="margin:0;font-size:13px;color:#5B5F66">${escapeHtml(copy.outro)}</p>
  </div>
</body>
</html>`;

  const text = [copy.heading, "", copy.intro, "", `${copy.button}: ${link}`, "", copy.outro].join(
    "\n",
  );

  return { to, subject: copy.subject, html, text };
}
