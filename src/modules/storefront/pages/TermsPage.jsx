// Terms & Conditions page for ABC storefront.
import "../components/storefront.css";

export default function TermsPage() {
  return (
    <div style={{ maxWidth: 860, margin: "0 auto", padding: "40px 20px", lineHeight: 1.8, color: "#1c1b17" }}>
      <h1 style={{ fontSize: "2rem", fontWeight: 800, marginBottom: 6 }}>Terms &amp; Conditions</h1>
      <p style={{ color: "#8a8372", marginBottom: 32 }}>Last updated: October 2026</p>

      <p>
        Please read these Terms &amp; Conditions ("Terms") carefully before using the ABC
        International website or mobile application. By accessing or using our platform, you agree
        to be bound by these Terms.
      </p>

      <Section title="1. About Us">
        <p>
          ABC is a multi-showroom home appliance and electronics retailer based in
          Bengaluru, Karnataka. We sell products through our showrooms, website, and mobile app.
        </p>
      </Section>

      <Section title="2. Eligibility">
        <p>
          You must be at least 18 years of age and legally capable of entering into binding
          contracts under applicable law to use our services. By placing an order, you confirm that
          you meet these requirements.
        </p>
      </Section>

      <Section title="3. Product Information">
        <ul>
          <li>We make every effort to display products accurately. However, colours and appearances may vary slightly due to screen settings.</li>
          <li>Product specifications are provided by manufacturers and are subject to change without notice.</li>
          <li>We reserve the right to limit quantities or decline orders at our discretion.</li>
        </ul>
      </Section>

      <Section title="4. Pricing & Payment">
        <ul>
          <li>All prices are in Indian Rupees (₹) and are inclusive of applicable GST unless stated otherwise.</li>
          <li>Prices are subject to change without notice. The price at the time of placing your order is the final price.</li>
          <li>We accept Cash, UPI, Credit/Debit Cards, Net Banking, and EMI (subject to availability).</li>
          <li>Online payments are processed through secure, PCI-compliant payment gateways.</li>
        </ul>
      </Section>

      <Section title="5. Order Placement & Confirmation">
        <ul>
          <li>An order confirmation email or SMS will be sent after a successful order. This does not guarantee availability.</li>
          <li>We reserve the right to cancel orders if a product is out of stock, a pricing error occurred, or payment could not be verified.</li>
          <li>In case of cancellation, any amount paid will be refunded within 5–7 business days.</li>
        </ul>
      </Section>

      <Section title="6. Delivery">
        <ul>
          <li>We deliver within Bengaluru and select serviceable areas. Delivery timelines are estimates and may vary.</li>
          <li>Delivery charges, if any, will be displayed at checkout.</li>
          <li>Risk of loss passes to you upon delivery. Please inspect products at the time of delivery.</li>
        </ul>
      </Section>

      <Section title="7. Returns & Exchanges">
        <ul>
          <li>Products may be returned within <strong>7 days</strong> of delivery if they are defective, damaged, or incorrect.</li>
          <li>Items must be in original packaging with all accessories, manuals, and warranty cards.</li>
          <li>Products damaged due to misuse, improper installation, or physical damage are not eligible for return.</li>
          <li>To initiate a return, contact us at <a href="mailto:support@garudainternational.com" style={{ color: "#b58a2e" }}>support@garudainternational.com</a> or visit your nearest showroom.</li>
        </ul>
      </Section>

      <Section title="8. Warranty">
        <p>
          All products are sold with the manufacturer's warranty. Warranty terms vary by brand and
          product. ABC facilitates warranty service but is not the warranty provider.
          Please retain your invoice and warranty card for warranty claims.
        </p>
      </Section>

      <Section title="9. Intellectual Property">
        <p>
          All content on this platform — including text, images, logos, and software — is the
          property of ABC or its licensors and is protected by applicable
          intellectual property laws. You may not reproduce, distribute, or create derivative works
          without our prior written consent.
        </p>
      </Section>

      <Section title="10. User Conduct">
        <p>You agree not to:</p>
        <ul>
          <li>Use the platform for any unlawful purpose or in violation of these Terms.</li>
          <li>Submit false, misleading, or fraudulent information.</li>
          <li>Attempt to gain unauthorised access to any part of our systems.</li>
          <li>Post or transmit harmful, offensive, or defamatory content.</li>
        </ul>
      </Section>

      <Section title="11. Limitation of Liability">
        <p>
          To the maximum extent permitted by law, ABC shall not be liable for any
          indirect, incidental, special, or consequential damages arising from your use of our
          platform or products purchased through it.
        </p>
      </Section>

      <Section title="12. Governing Law">
        <p>
          These Terms are governed by and construed in accordance with the laws of India. Any
          disputes shall be subject to the exclusive jurisdiction of the courts in Bengaluru,
          Karnataka.
        </p>
      </Section>

      <Section title="13. Changes to Terms">
        <p>
          We may revise these Terms at any time by posting an updated version on this page.
          Continued use of the platform after such changes constitutes your acceptance of the
          new Terms.
        </p>
      </Section>

      <Section title="14. Contact Us">
        <p>For any questions regarding these Terms, please contact:</p>
        <address style={{ fontStyle: "normal", lineHeight: 2 }}>
          <strong>ABC</strong><br />
          104/1/50, Singapura Main Road, Vidyaranyapura<br />
          Bengaluru, Karnataka – 560097<br />
          Email: <a href="mailto:support@garudainternational.com" style={{ color: "#b58a2e" }}>support@garudainternational.com</a><br />
          Phone: +91 99027 42423
        </address>
      </Section>
    </div>
  );
}

function Section({ title, children }) {
  return (
    <div style={{ marginBottom: 28 }}>
      <h2 style={{ fontSize: "1.15rem", fontWeight: 700, color: "#1c1b17", marginBottom: 10, borderBottom: "1px solid #e8dfc7", paddingBottom: 6 }}>
        {title}
      </h2>
      {children}
    </div>
  );
}
