
import { NextRequest, NextResponse } from "next/server";
import { Resend } from "resend";

import { contactSchema } from "@/lib/validations/contact.schema";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: NextRequest) {
  try {
    // 1. Request থেকে Data নেওয়া
    const body = await request.json();

    // 2. Zod Validation
    const result = contactSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Validation failed.",
          errors: result.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const { name, email, message } = result.data;

    // 3. Supabase Database-এ Message Save
    const supabase = await createClient();

    const { data: savedMessage, error: databaseError } =
      await supabase
        .from("portfolio_messages")
        .insert({
          name,
          email,
          subject: `Portfolio Contact from ${name}`,
          message,
        })

    if (databaseError) {
      console.error("Contact Database Error:", databaseError);

      return NextResponse.json(
        {
          success: false,
          message: "Unable to save your message. Please try again.",
        },
        { status: 500 }
      );
    }

    // 4. Email Configuration পরীক্ষা
    if (!process.env.RESEND_API_KEY) {
      console.error("Resend API Key is missing.");

      return NextResponse.json(
        {
          success: true,
          message: "Your message has been received successfully.",
          emailNotification: false,
        },
        { status: 201 }
      );
    }

    // 5. Resend Initialize
    const resend = new Resend(process.env.RESEND_API_KEY);

    // 6. Email Notification পাঠানো
    const { data, error } = await resend.emails.send({
      from: "Portfolio Contact <onboarding@resend.dev>",
      to: ["576momin@gmail.com"],
      replyTo: email,
      subject: `New Portfolio Message from ${name}`,
      text: `
Name: ${name}
Email: ${email}

Message:
${message}
      `,
    });

    // 7. Email ব্যর্থ হলেও Database-এ Message থাকবে
    if (error) {
      console.error("Resend Error:", error);

      return NextResponse.json(
        {
          success: true,
          message: "Your message has been received successfully.",
          emailNotification: false,
        },
        { status: 201 }
      );
    }

    // 8. সফল Response
    return NextResponse.json(
      {
        success: true,
        message: "Your message has been sent successfully.",
        emailNotification: true,
        emailId: data?.id,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Contact API Error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Something went wrong. Please try again.",
      },
      { status: 500 }
    );
  }
}
