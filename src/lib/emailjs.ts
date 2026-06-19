import emailjs from "@emailjs/browser";

export type ContactFormData = {
  name: string;
  email: string;
  message: string;
};

export type SendContactEmailResult =
  | { ok: true; status: number; text: string }
  | { ok: false; error: string };

function getEmailJsConfig() {
  return {
    serviceId: process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID ?? "",
    templateId: process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID ?? "",
    publicKey: process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY ?? "",
  };
}

export function isEmailJsConfigured(): boolean {
  const { serviceId, templateId, publicKey } = getEmailJsConfig();
  return Boolean(serviceId && templateId && publicKey);
}

export async function sendContactEmail(
  data: ContactFormData,
): Promise<SendContactEmailResult> {
  const { serviceId, templateId, publicKey } = getEmailJsConfig();

  if (!serviceId || !templateId || !publicKey) {
    return {
      ok: false,
      error:
        "EmailJS environment variables are not configured. Check your .env.local file.",
    };
  }

  try {
    const response = await emailjs.send(
      serviceId,
      templateId,
      {
        from_name: data.name,
        from_email: data.email,
        message: data.message,
        reply_to: data.email,
      },
      { publicKey },
    );

    return { ok: true, status: response.status, text: response.text };
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "An unknown error occurred while sending your message.";
    return { ok: false, error: message };
  }
}
