import { Resend } from "resend";

type EnquiryEmail = {
  enquiryNumber: string;
  fullName: string;
  email: string;
  service: string;
  description: string;
  submittedAt: Date;
};

export type AcknowledgementStatus = "sent" | "not_configured" | "failed";

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[character] ?? character);
}

function renderEmail(enquiry: EnquiryEmail) {
  const date = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeZone: "UTC" }).format(enquiry.submittedAt);
  return {
    date,
    html: `<main style="font-family:Arial,sans-serif;line-height:1.6;color:#111318"><h1 style="font-size:22px">Enquiry ${escapeHtml(enquiry.enquiryNumber)}</h1><p><strong>Client:</strong> ${escapeHtml(enquiry.fullName)}</p><p><strong>Service:</strong> ${escapeHtml(enquiry.service)}</p><p><strong>Submitted:</strong> ${escapeHtml(date)}</p><h2 style="font-size:16px">Project description</h2><p style="white-space:pre-wrap">${escapeHtml(enquiry.description)}</p></main>`,
    text: `Enquiry ${enquiry.enquiryNumber}\nClient: ${enquiry.fullName}\nService: ${enquiry.service}\nSubmitted: ${date}\n\nProject description\n${enquiry.description}`,
  };
}

export async function sendEnquiryEmails(enquiry: EnquiryEmail): Promise<AcknowledgementStatus> {
  const apiKey = process.env.RESEND_API_KEY;
  const businessEmail = process.env.BUSINESS_NOTIFICATION_EMAIL;
  const from = process.env.EMAIL_FROM;
  if (!apiKey || !businessEmail || !from) return "not_configured";

  const resend = new Resend(apiKey);
  const rendered = renderEmail(enquiry);
  const send = async (to: string, subject: string) => {
    const result = await resend.emails.send({ from, to, subject, html: rendered.html, text: rendered.text });
    return Boolean(result.data && !result.error);
  };

  const outcomes = await Promise.allSettled([
    send(businessEmail, `New enquiry ${enquiry.enquiryNumber} — ${enquiry.service}`),
    send(enquiry.email, `We received your enquiry ${enquiry.enquiryNumber}`),
  ]);
  const acknowledgementSent = outcomes[1].status === "fulfilled" && outcomes[1].value;
  return acknowledgementSent ? "sent" : "failed";
}
