import { Helmet } from "../components/Helmet";
import siteConfig from "../config/siteConfig";
import { Link } from "react-router-dom";

export default function PrivacyPolicyPage() {
  return (
    <>
      <Helmet
        title="Privacy Policy - AutoBeat.in"
        description={`Read ${siteConfig.name}'s Privacy Policy to understand how we collect, use, and protect your personal information.`}
        keywords="privacy policy, data protection, user information, cookie policy"
        noindex={false}
      />
      <main className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
        <h1 className="text-4xl font-bold text-gray-900">Privacy Policy</h1>
        <p className="mt-2 text-sm text-gray-500">Last updated: June 1, 2026</p>

        <div className="prose prose-lg mt-8 max-w-none text-gray-700">

          <p>
            Welcome to <strong>{siteConfig.name}</strong> ("we", "our", or "us"), operated by{" "}
            <strong>Social Buzz Media</strong>, Malda, West Bengal, India. We are committed to
            protecting your personal information and your right to privacy. This Privacy Policy
            explains how we collect, use, disclose, and safeguard your information when you visit
            our website at <strong>autobeat.in</strong>.
          </p>
          <p>
            By using our website, you agree to the collection and use of information in accordance
            with this policy. If you disagree with any part of this Privacy Policy, please do not
            use our website.
          </p>

          <h2 className="mt-8 text-2xl font-bold text-gray-900">1. Information We Collect</h2>
          <p>We may collect information about you in various ways:</p>
          <ul className="mt-3 list-disc space-y-2 pl-6">
            <li><strong>Personal Data:</strong> Name, email address, and other contact details you voluntarily provide via our contact or newsletter forms.</li>
            <li><strong>Usage Data:</strong> Pages visited, time spent on pages, browser type, operating system, and referring URLs — collected automatically via analytics tools such as Google Analytics (GA4).</li>
            <li><strong>Cookies & Tracking Technologies:</strong> Small data files stored on your device to improve site performance, remember preferences, and serve relevant advertisements. See Section 5 for full details.</li>
            <li><strong>Device Information:</strong> IP address, browser type, device type, and operating system — used for analytics and security purposes.</li>
          </ul>

          <h2 className="mt-8 text-2xl font-bold text-gray-900">2. How We Use Your Information</h2>
          <p>We use the information we collect to:</p>
          <ul className="mt-3 list-disc space-y-2 pl-6">
            <li>Operate, maintain, and improve our website and content quality.</li>
            <li>Send newsletters and updates if you have subscribed (you may unsubscribe at any time).</li>
            <li>Respond to your inquiries, feedback, and support requests.</li>
            <li>Analyze traffic and usage patterns to improve user experience.</li>
            <li>Display relevant advertisements via Google AdSense and other ad networks.</li>
            <li>Comply with applicable legal obligations.</li>
          </ul>

          <h2 className="mt-8 text-2xl font-bold text-gray-900">3. Sharing of Information</h2>
          <p>We do not sell or rent your personal information to third parties. We may share information with:</p>
          <ul className="mt-3 list-disc space-y-2 pl-6">
            <li><strong>Service Providers:</strong> Trusted third parties who assist in operating our website (e.g., hosting providers, analytics platforms, and email service providers).</li>
            <li><strong>Advertising Partners:</strong> Google AdSense and similar networks may collect data to serve targeted advertisements. Please see Google's Privacy Policy and Ad Settings for details.</li>
            <li><strong>Legal Requirements:</strong> If required by law, court order, or to protect the rights and safety of {siteConfig.name} and its users.</li>
          </ul>

          <h2 className="mt-8 text-2xl font-bold text-gray-900">4. Third-Party Advertising (Google AdSense)</h2>
          <p>
            We use <strong>Google AdSense</strong> to display advertisements on our website. Google AdSense uses
            cookies and web beacons to serve ads based on a user's prior visits to our website and other websites
            on the internet. This allows Google to show you ads that may be relevant to your interests.
          </p>
          <p className="mt-3">
            You can opt out of personalized advertising by visiting{" "}
            <a
              href="https://www.google.com/settings/ads"
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-600 hover:underline"
            >
              Google Ads Settings
            </a>{" "}
            or by visiting{" "}
            <a
              href="https://optout.aboutads.info/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-600 hover:underline"
            >
              aboutads.info
            </a>
            . Additionally, you can opt out of Google Analytics tracking by installing the{" "}
            <a
              href="https://tools.google.com/dlpage/gaoptout"
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-600 hover:underline"
            >
              Google Analytics Opt-out Browser Add-on
            </a>
            .
          </p>
          <p className="mt-3">
            Third-party vendors, including Google, use cookies to serve ads based on users' prior visits to
            our website. The use of advertising cookies enables Google and its partners to serve ads to our
            users based on their visit to our website and/or other sites on the Internet.
          </p>

          <h2 className="mt-8 text-2xl font-bold text-gray-900">5. Cookies Policy</h2>
          <p>
            We use cookies and similar tracking technologies to track activity on our website and hold certain
            information. Types of cookies we use:
          </p>
          <ul className="mt-3 list-disc space-y-2 pl-6">
            <li><strong>Essential Cookies:</strong> Required for the website to function properly. These cannot be disabled.</li>
            <li><strong>Analytics Cookies:</strong> Help us understand how visitors interact with our site (e.g., Google Analytics GA4). We use this data to improve our content and user experience.</li>
            <li><strong>Advertising Cookies:</strong> Used by Google AdSense and advertising partners to display relevant advertisements based on your browsing behavior.</li>
            <li><strong>Preference Cookies:</strong> Remember your settings and preferences for a better experience on return visits.</li>
          </ul>
          <p className="mt-3">
            You can instruct your browser to refuse all cookies or indicate when a cookie is being sent.
            However, some parts of our website may not function properly without cookies.
          </p>
          <p className="mt-3">
            For more information about the cookies we use, please see our{" "}
            <Link to="/cookie-policy" className="text-blue-600 hover:underline">
              Cookie Policy
            </Link>
            .
          </p>

          <h2 className="mt-8 text-2xl font-bold text-gray-900">6. Google Analytics</h2>
          <p>
            We use Google Analytics (GA4) to understand how visitors engage with our website. Google Analytics
            collects anonymized data such as pages visited, time on site, and traffic sources. This data is
            used solely to improve our content and user experience. Google Analytics data is not used to
            personally identify individual users.
          </p>

          <h2 className="mt-8 text-2xl font-bold text-gray-900">7. Data Retention</h2>
          <p>
            We retain your personal data only for as long as necessary to fulfill the purposes outlined in
            this policy, or as required by applicable law. Newsletter subscribers may unsubscribe at any
            time via the unsubscribe link included in every email. Analytics data is retained per Google's
            standard retention policies.
          </p>

          <h2 className="mt-8 text-2xl font-bold text-gray-900">8. Your Rights</h2>
          <p>Depending on your location, you may have the right to:</p>
          <ul className="mt-3 list-disc space-y-2 pl-6">
            <li>Access the personal data we hold about you.</li>
            <li>Request correction or deletion of your data.</li>
            <li>Object to or restrict processing of your data.</li>
            <li>Data portability where applicable under GDPR or applicable Indian IT regulations.</li>
            <li>Withdraw consent at any time (where processing is based on consent).</li>
          </ul>
          <p className="mt-3">
            To exercise these rights, please contact us at the details provided in Section 10 below.
          </p>

          <h2 className="mt-8 text-2xl font-bold text-gray-900">9. Security</h2>
          <p>
            We implement reasonable technical and organizational security measures to protect your
            information from unauthorized access, disclosure, alteration, or destruction. However, no
            method of transmission over the internet or method of electronic storage is 100% secure. We
            strive to use commercially acceptable means to protect your personal data, but we cannot
            guarantee its absolute security.
          </p>

          <h2 className="mt-8 text-2xl font-bold text-gray-900">10. Contact Us</h2>
          <p>
            If you have questions, concerns, or requests regarding this Privacy Policy, please contact us:
          </p>
          <ul className="mt-3 list-disc space-y-1 pl-6">
            <li><strong>Website:</strong> {siteConfig.name} (autobeat.in)</li>
            <li>
              <strong>Email:</strong>{" "}
              <a href={`mailto:${siteConfig.contact.email}`} className="text-blue-600 hover:underline">
                {siteConfig.contact.email}
              </a>
            </li>
            <li><strong>Address:</strong> {siteConfig.contact.address}</li>
          </ul>

          <h2 className="mt-8 text-2xl font-bold text-gray-900">11. Changes to This Policy</h2>
          <p>
            We may update this Privacy Policy from time to time to reflect changes in our practices or
            for other operational, legal, or regulatory reasons. Changes will be posted on this page with
            an updated revision date. We encourage you to review this policy periodically. Your continued
            use of the website after changes are posted constitutes your acceptance of the revised policy.
          </p>
        </div>
      </main>
    </>
  );
}
