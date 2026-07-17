import { Helmet } from "../components/Helmet";
import siteConfig from "../config/siteConfig";

export default function TermsOfServicePage() {
  return (
    <>
      <Helmet
        title="Terms of Service - AutoBeat.in"
        description={`Read ${siteConfig.name}'s Terms of Service to understand the rules and guidelines for using our website.`}
        keywords="terms of service, terms and conditions, website rules, user agreement"
        noindex={false}
      />
      <main className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
        <h1 className="text-4xl font-bold text-gray-900">Terms of Service</h1>
        <p className="mt-2 text-sm text-gray-500">Last updated: June 1, 2026</p>

        <div className="prose prose-lg mt-8 max-w-none text-gray-700">

          <p>
            Please read these Terms of Service ("Terms") carefully before using the{" "}
            <strong>{siteConfig.name}</strong> website (autobeat.in), operated by{" "}
            <strong>Social Buzz Media</strong>, Malda, West Bengal, India. By accessing or using our
            website, you agree to be bound by these Terms. If you do not agree, please do not use our
            website.
          </p>

          <h2 className="mt-8 text-2xl font-bold text-gray-900">1. Acceptance of Terms</h2>
          <p>
            By using {siteConfig.name}, you confirm that you are at least 13 years of age and have read,
            understood, and agree to be bound by these Terms and our{" "}
            <a href="/privacy-policy" className="text-blue-600 hover:underline">Privacy Policy</a>.
            If you are using our website on behalf of a company or organization, you represent that you
            have the authority to bind that entity to these Terms.
          </p>

          <h2 className="mt-8 text-2xl font-bold text-gray-900">2. Use of the Website</h2>
          <p>
            You agree to use {siteConfig.name} only for lawful purposes and in accordance with these
            Terms. You must not:
          </p>
          <ul className="mt-3 list-disc space-y-2 pl-6">
            <li>Use the website in any way that violates applicable local, national, or international laws or regulations.</li>
            <li>Transmit any unsolicited or unauthorized advertising or promotional material (spam).</li>
            <li>Attempt to gain unauthorized access to any part of the website or its related systems and networks.</li>
            <li>Reproduce, duplicate, copy, or resell any part of our content without prior written permission from {siteConfig.name}.</li>
            <li>Use automated tools, bots, or scrapers to extract data from the website without express permission.</li>
            <li>Impersonate any person or entity, or falsely claim to be affiliated with {siteConfig.name}.</li>
            <li>Engage in any conduct that restricts or inhibits anyone's use or enjoyment of the website.</li>
          </ul>

          <h2 className="mt-8 text-2xl font-bold text-gray-900">3. Intellectual Property</h2>
          <p>
            All content on {siteConfig.name} — including articles, images, graphics, logos, design
            elements, and editorial copy — is owned by or licensed to{" "}
            <strong>Social Buzz Media / {siteConfig.name}</strong> and protected by applicable
            intellectual property laws including the Indian Copyright Act, 1957.
          </p>
          <p className="mt-3">
            You may not reproduce, distribute, or create derivative works from our content without our
            express written consent. You may share links to our articles on social media or other platforms,
            provided you clearly attribute {siteConfig.name} as the source and do not alter the content.
          </p>
          <p className="mt-3">
            Short quotations from our articles may be used for non-commercial purposes (news commentary,
            education, criticism) provided proper attribution is given and a link back to the original
            article is included.
          </p>

          <h2 className="mt-8 text-2xl font-bold text-gray-900">4. User-Submitted Content</h2>
          <p>
            If you submit content to {siteConfig.name} (e.g., through our "Write for Us" program,
            contact forms, or comments), you grant us a non-exclusive, royalty-free, worldwide,
            irrevocable license to publish, reproduce, and distribute that content in any media.
          </p>
          <p className="mt-3">
            You represent and warrant that: (a) you own or have the necessary rights to submit the
            content; (b) the content does not violate any third-party intellectual property rights,
            privacy rights, or applicable laws; and (c) the content is original, accurate, and not
            misleading.
          </p>
          <p className="mt-3">
            {siteConfig.name} reserves the right to edit, reject, or remove any user-submitted content
            at our sole discretion, without notice.
          </p>

          <h2 className="mt-8 text-2xl font-bold text-gray-900">5. Disclaimer of Warranties</h2>
          <p>
            {siteConfig.name} is provided on an "as is" and "as available" basis without warranties of
            any kind, express or implied. We do not warrant that the website will be uninterrupted,
            error-free, or free of viruses or other harmful components.
          </p>
          <p className="mt-3">
            Automotive information, prices, specifications, and reviews published on {siteConfig.name}
            are for informational and entertainment purposes only. Vehicle prices, features, and
            availability can change without notice. Always verify information with official manufacturer
            websites, authorized dealerships, or other authoritative sources before making any purchasing
            decision. {siteConfig.name} does not accept responsibility for decisions made based on our
            content.
          </p>

          <h2 className="mt-8 text-2xl font-bold text-gray-900">6. Limitation of Liability</h2>
          <p>
            To the fullest extent permitted by applicable law, {siteConfig.name} and Social Buzz Media
            shall not be liable for any direct, indirect, incidental, special, consequential, or punitive
            damages arising from your use of or inability to use the website, even if we have been advised
            of the possibility of such damages. This includes, without limitation, any loss of profits,
            data, goodwill, or other intangible losses.
          </p>

          <h2 className="mt-8 text-2xl font-bold text-gray-900">7. Third-Party Links</h2>
          <p>
            Our website may contain links to third-party websites. These links are provided for your
            convenience only. We have no control over the content, privacy policies, or practices of
            those sites and accept no responsibility for them or any loss or damage that may arise from
            your use of them. We encourage you to review the terms and privacy policies of any
            third-party websites you visit.
          </p>

          <h2 className="mt-8 text-2xl font-bold text-gray-900">8. Advertising</h2>
          <p>
            {siteConfig.name} displays advertisements served by Google AdSense and other advertising
            networks. We are not responsible for the content of these advertisements. The presence of an
            advertisement does not constitute our endorsement of the advertised product, service, or
            company. Advertising content is clearly separated from our editorial content.
          </p>
          <p className="mt-3">
            For information on how advertising data is collected and used, please refer to our{" "}
            <a href="/privacy-policy" className="text-blue-600 hover:underline">Privacy Policy</a> and{" "}
            <a href="/cookie-policy" className="text-blue-600 hover:underline">Cookie Policy</a>.
          </p>

          <h2 className="mt-8 text-2xl font-bold text-gray-900">9. Editorial Independence</h2>
          <p>
            {siteConfig.name} maintains strict editorial independence. Our reviews, news, and opinions
            are not influenced by advertisers or commercial relationships. Sponsored content, if any,
            will be clearly labeled as "Sponsored" or "Advertisement" in accordance with applicable
            advertising standards and Google's Publisher Policies. Please see our{" "}
            <a href="/disclaimer" className="text-blue-600 hover:underline">Disclaimer</a> for full
            details of our editorial policy.
          </p>

          <h2 className="mt-8 text-2xl font-bold text-gray-900">10. Modifications to Terms</h2>
          <p>
            We reserve the right to modify these Terms at any time. Changes will be effective immediately
            upon posting to the website with an updated revision date. Your continued use of{" "}
            {siteConfig.name} after changes are posted constitutes your acceptance of the revised Terms.
            We encourage you to periodically review these Terms.
          </p>

          <h2 className="mt-8 text-2xl font-bold text-gray-900">11. Governing Law</h2>
          <p>
            These Terms shall be governed by and construed in accordance with the laws of India,
            specifically the Information Technology Act, 2000 (as amended) and other applicable Indian
            legislation. Any disputes arising under these Terms shall be subject to the exclusive
            jurisdiction of the courts located in West Bengal, India.
          </p>

          <h2 className="mt-8 text-2xl font-bold text-gray-900">12. Contact Us</h2>
          <p>
            If you have questions or concerns about these Terms of Service, please contact us:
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
        </div>
      </main>
    </>
  );
}
