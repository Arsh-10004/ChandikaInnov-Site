import { services } from "../content.ts";

export type Enquiry = { name: string; email: string; company: string; phone: string; service: string; timing: string; message: string; nda: boolean };
export type EnquiryErrors = Partial<Record<keyof Enquiry, string>>;

export const limits = { name: 100, email: 254, company: 150, phone: 40, message: 5000 };
export const timings = ["As soon as possible", "In the next three months", "Later, I am planning ahead"];

export function parseEnquiry(form: FormData): { values: Enquiry; errors: EnquiryErrors | null } {
  const read = (key: string) => {
    const value = form.get(key);
    return typeof value === "string" ? value.trim() : "";
  };
  const values: Enquiry = {
    name: read("name"),
    email: read("email"),
    company: read("company"),
    phone: read("phone"),
    service: read("service"),
    timing: read("timing"),
    message: read("message"),
    nda: form.get("nda") !== null,
  };
  const errors: EnquiryErrors = {};

  if (!values.name) errors.name = "Enter your name.";
  else if (values.name.length > limits.name) errors.name = `Keep your name under ${limits.name} characters.`;

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email) || values.email.length > limits.email)
    errors.email = "Enter an email address like name@company.com.";

  if (values.company.length > limits.company) errors.company = `Keep the company name under ${limits.company} characters.`;

  if (values.phone && (!/^[\d\s()+.x-]+$/i.test(values.phone) || values.phone.replace(/\D/g, "").length < 6 || values.phone.length > limits.phone))
    errors.phone = "Enter a phone number with its country code, or leave this empty.";

  if (values.service && !services.some((s) => s.slug === values.service))
    errors.service = "Choose a service from the list.";

  if (values.timing && !timings.includes(values.timing)) errors.timing = "Choose a start time from the list.";

  if (!values.message) errors.message = "Tell us what you need help with.";
  else if (values.message.length > limits.message)
    errors.message = `Keep your message under ${limits.message} characters.`;

  return { values, errors: Object.keys(errors).length ? errors : null };
}
