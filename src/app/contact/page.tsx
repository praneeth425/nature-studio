import type { Metadata } from "next";

export const metadata: Metadata = { title: "Contact" };

export default function ContactPage() {
  return (
    <>
      <div className="page-head">
        <div className="container">
          <span className="eyebrow">Say hello</span>
          <h1>Contact the nursery</h1>
        </div>
      </div>
      <div className="container prose">
        <p>Questions about an order, a plant that&apos;s looking sad, or a bulk order for an office or event? We&apos;d love to help.</p>
        <ul>
          <li><b>Email:</b> hello@your-nursery-domain.com</li>
          <li><b>Phone / WhatsApp:</b> +91 00000 00000</li>
          <li><b>Nursery address:</b> Add your address here</li>
          <li><b>Hours:</b> Every day, 8 am – 7 pm</li>
        </ul>
        <p className="muted">(Replace these placeholder details in <code>src/app/contact/page.tsx</code>.)</p>
      </div>
    </>
  );
}
