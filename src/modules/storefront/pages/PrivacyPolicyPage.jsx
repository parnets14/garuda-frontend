// Privacy Policy page for ABC storefront.
import "../components/storefront.css";

export default function PrivacyPolicyPage() {
  return (
    <div style={{ maxWidth: 860, margin: "0 auto", padding: "40px 20px", lineHeight: 1.8, color: "#1c1b17" }}>
      <h1 style={{ fontSize: "2rem", fontWeight: 800, marginBottom: 6 }}>Privacy Policy</h1>
      <p style={{ color: "#8a8372", marginBottom: 32 }}>Last updated: October 2026</p>

      <p>
        ABC ("we", "us", or "our") operates this website and the ABC mobile
        application. This Privacy Policy explains how we collect, use, disclose, and safeguard
        your information when you visit our platform or make a purchase.
      </p>

      <Section title="1. Information We Collect">
        <p>We may collect the following types of information:</p>
        <ul>
          <li><strong>Personal identification information</strong> — name, phone number, email address, and delivery address provided during registration or checkout.</li>
          <li><strong>Device &amp; usage data</strong> — IP address, browser type, pages visited, and time spent on our platform (collected automatically via standard web analytics).</li>
          <li><strong>Transaction data</strong> — details of products purchased, payment mode (cash/UPI/card), and invoice records. We do not store full card numbers.</li>
          <li><strong>Location data</strong> — approximate location used to suggest the nearest showroom (only when you grant permission).</li>
        </ul>
      </Section>

      <Section title="2. How We Use Your Information">
        <ul>
          <li>Process and fulfill your orders, and send order confirmations and delivery updates.</li>
          <li>Provide customer support and respond to enquiries.</li>
          <li>Improve our website, app, and product catalogue based on usage patterns.</li>
          <li>Send promotional offers and newsletters (only with your consent — you may unsubscribe at any time).</li>
          <li>Comply with legal obligations and resolve disputes.</li>
        </ul>
      </Section>

      <Section title="3. Sharing of Information">
        <p>We do not sell or rent your personal information. We may share data with:</p>
        <ul>
          <li><strong>Delivery partners</strong> — your name, address, and phone number to fulfil shipments.</li>
          <li><strong>Payment processors</strong> — only the minimum information required to process a transaction securely.</li>
          <li><strong>Legal authorities</strong> — if required by law, court order, or government regulation.</li>
        </ul>
      </Section>

      <Section title="4. Cookies">
        <p>
          We use cookies and similar tracking technologies to enhance your browsing experience,
          remember your cart, and analyse site traffic. You can disable cookies in your browser
          settings; however, some features of the site may not function correctly.
        </p>
      </Section>

      <Section title="5. Data Security">
        <p>
          We implement industry-standard measures (HTTPS encryption, secure servers, access controls)
          to protect your data. However, no method of transmission over the internet is 100% secure,
          and we cannot guarantee absolute security.
        </p>
      </Section>

      <Section title="6. Data Retention">
        <p>
          We retain your personal information for as long as your account is active or as needed to
          provide services, comply with legal obligations, and resolve disputes. You may request
          deletion of your account and associated data by contacting us.
        </p>
      </Section>

      <Section title="7. Your Rights">
        <p>You have the right to:</p>
        <ul>
          <li>Access the personal data we hold about you.</li>
          <li>Request correction of inaccurate data.</li>
          <li>Request deletion of your data (subject to legal retention requirements).</li>
          <li>Opt out of marketing communications at any time.</li>
        </ul>
        <p>To exercise these rights, contact us at <a href="mailto:support@garudainternational.com" style={{ color: "#b58a2e" }}>support@garudainternational.com</a>.</p>
      </Section>

      <Section title="8. Third-Party Links">
        <p>
          Our website may contain links to third-party websites. We are not responsible for the
          privacy practices of those sites and encourage you to read their privacy policies.
        </p>
      </Section>

      <Section title="9. Children's Privacy">
        <p>
          Our services are not directed to children under the age of 13. We do not knowingly
          collect personal information from children. If you believe we have inadvertently
          collected such information, please contact us immediately.
        </p>
      </Section>

      <Section title="10. Changes to This Policy">
        <p>
          We may update this Privacy Policy from time to time. We will notify you of significant
          changes by posting the new policy on this page with an updated date. Continued use of
          our platform after changes constitutes acceptance of the revised policy.
        </p>
      </Section>

      <Section title="11. Contact Us">
        <p>If you have questions about this Privacy Policy, please contact:</p>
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
