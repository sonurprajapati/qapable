
export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ success: false, message: "Method not allowed" });
  }

  try {
    const {
      type,
      name,
      email,
      phone = "",
      company = "",
      subject = "",
      message,
      website = "",
    } = req.body || {};

    // Basic bot protection
    if (website) {
      return res.status(200).json({ success: true });
    }

    const recipients = {
      project: "sales@qapable.in",
      careers: "careers@qapable.in",
      contact: "contact@qapable.in",
      support: "support@qapable.in",
    };

    if (!recipients[type]) {
      return res.status(400).json({ success: false, message: "Invalid enquiry type" });
    }

    if (
      typeof name !== "string" ||
      typeof email !== "string" ||
      typeof message !== "string" ||
      !name.trim() ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      !message.trim() ||
      name.length > 120 ||
      email.length > 254 ||
      message.length > 5000
    ) {
      return res.status(400).json({ success: false, message: "Please provide valid form details" });
    }

    const emailText = `
New ${type} enquiry received from the QAPable website.

Name: ${name}
Email: ${email}
Phone: ${phone}
Company: ${company}
Subject: ${subject}

Message:
${message}
`;

    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: "QAPable Website <notifications@qapable.in>",
        to: [recipients[type]],
        reply_to: email,
        subject: `New ${type} enquiry — QAPable`,
        text: emailText,
      }),
    });

    const result = await response.json();

    if (!response.ok) {
      console.error("Resend error:", result);
      return res.status(502).json({
        success: false,
        message: "Unable to send your message right now.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Your message has been sent successfully.",
    });
  } catch (error) {
    console.error("Email endpoint error:", error);
    return res.status(500).json({
      success: false,
      message: "Something went wrong. Please try again.",
    });
  }
}
