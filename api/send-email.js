
import { neon } from "@neondatabase/serverless";

const sql = neon(process.env.DATABASE_URL);

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({
      success: false,
      message: "Method not allowed",
    });
  }

  let enquiryId;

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

    // Honeypot bot protection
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
      return res.status(400).json({
        success: false,
        message: "Invalid enquiry type",
      });
    }

    if (
      typeof name !== "string" ||
      typeof email !== "string" ||
      typeof message !== "string" ||
      typeof phone !== "string" ||
      typeof company !== "string" ||
      typeof subject !== "string" ||
      !name.trim() ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ||
      !message.trim() ||
      name.length > 120 ||
      email.length > 254 ||
      phone.length > 30 ||
      company.length > 150 ||
      subject.length > 200 ||
      message.length > 5000
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide valid form details",
      });
    }

    // 1. Save enquiry in Neon
    const inserted = await sql`
      INSERT INTO enquiries (
        enquiry_type,
        name,
        email,
        phone,
        company,
        subject,
        message,
        status
      )
      VALUES (
        ${type},
        ${name.trim()},
        ${email.trim().toLowerCase()},
        ${phone.trim() || null},
        ${company.trim() || null},
        ${subject.trim() || null},
        ${message.trim()},
        'new'
      )
      RETURNING id
    `;

    enquiryId = inserted[0].id;

    // 2. Send email using Resend
    const emailText = `
New ${type} enquiry received from the QAPable website.

Enquiry ID: ${enquiryId}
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
        reply_to: email.trim(),
        subject: `New ${type} enquiry — QAPable`,
        text: emailText,
      }),
    });

    const result = await response.json();

    // 3. Update database status
    if (!response.ok) {
      console.error("Resend error:", result);

      await sql`
        UPDATE enquiries
        SET status = 'email_failed'
        WHERE id = ${enquiryId}
      `;

      return res.status(502).json({
        success: false,
        message: "Your enquiry was saved, but email notification failed. Please try again later.",
      });
    }

    await sql`
      UPDATE enquiries
      SET status = 'email_sent'
      WHERE id = ${enquiryId}
    `;

    // 4. Return success
    return res.status(200).json({
      success: true,
      message: "Your message has been sent successfully.",
    });

  } catch (error) {
    console.error("Email endpoint error:", error);

    // Keep track of enquiries if email processing fails
    if (enquiryId) {
      try {
        await sql`
          UPDATE enquiries
          SET status = 'email_failed'
          WHERE id = ${enquiryId}
        `;
      } catch (dbError) {
        console.error("Database status update error:", dbError);
      }
    }

    return res.status(500).json({
      success: false,
      message: "Something went wrong. Please try again.",
    });
  }
}
