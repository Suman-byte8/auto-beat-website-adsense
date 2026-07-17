import { Helmet } from "../components/Helmet";
import siteConfig from "../config/siteConfig";
import { Link } from "react-router-dom";

export default function CookiePolicyPage() {
  return (
    <>
      <Helmet
        title="Cookie Policy - AutoBeat.in"
        description={`Learn about the cookies used on ${siteConfig.name} — what they are, how we use them, and how you can control them.`}
        keywords="cookie policy, cookies, tracking technologies, Google AdSense cookies, Google Analytics"
        noindex={false}
      />
      <main className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
        <h1 className="text-4xl font-bold text-gray-900">Cookie Policy</h1>
        <p className="mt-2 text-sm text-gray-500">Last updated: June 1, 2026</p>

        <div className="prose prose-lg mt-8 max-w-none text-gray-700">

          <p>
            This Cookie Policy explains how <strong>{siteConfig.name}</strong> (autobeat.in), operated
            by <strong>Social Buzz Media</strong>, uses cookies and similar tracking technologies
            when you visit our website. By continuing to use our website, you consent to our use of
            cookies as described in this policy.
          </p>

          <h2 className="mt-8 text-2xl font-bold text-gray-900">1. What Are Cookies?</h2>
          <p>
            Cookies are small text files that are placed on your computer or mobile device by a
            website server when you visit a website. They are widely used to make websites work more
            efficiently, to provide a better user experience, and to give website owners useful
            information about how their site is being used.
          </p>
          <p className="mt-3">
            Cookies are not programs and cannot run on your device or deliver viruses. They are
            simply data files that help websites remember information about your visit.
          </p>

          <h2 className="mt-8 text-2xl font-bold text-gray-900">2. Types of Cookies We Use</h2>
          <p>
            {siteConfig.name} uses the following types of cookies:
          </p>

          <h3 className="mt-6 text-xl font-semibold text-gray-900">2.1 Essential Cookies</h3>
          <p>
            These cookies are strictly necessary for our website to function properly. They enable
            core features such as page navigation, security, and accessibility. Without these cookies,
            certain services on our website cannot be provided. Essential cookies do not collect
            personally identifiable information and cannot be disabled.
          </p>
          <table className="mt-4 w-full text-sm">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-2 text-left font-semibold text-gray-700">Cookie Name</th>
                <th className="px-4 py-2 text-left font-semibold text-gray-700">Purpose</th>
                <th className="px-4 py-2 text-left font-semibold text-gray-700">Duration</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              <tr>
                <td className="px-4 py-3 font-mono text-xs">_session</td>
                <td className="px-4 py-3">Maintains user session state</td>
                <td className="px-4 py-3">Session</td>
              </tr>
            </tbody>
          </table>

          <h3 className="mt-6 text-xl font-semibold text-gray-900">2.2 Analytics Cookies</h3>
          <p>
            We use <strong>Google Analytics (GA4)</strong> to collect anonymous statistical information
            about how visitors use our website. This helps us understand which pages are most popular,
            how users navigate our site, and where our traffic comes from — so we can improve our
            content and user experience.
          </p>
          <p className="mt-3">
            Google Analytics cookies do not personally identify you. The data collected is aggregated
            and anonymized. You can opt out of Google Analytics tracking at any time using the{" "}
            <a
              href="https://tools.google.com/dlpage/gaoptout"
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-600 hover:underline"
            >
              Google Analytics Opt-out Browser Add-on
            </a>.
          </p>
          <table className="mt-4 w-full text-sm">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-2 text-left font-semibold text-gray-700">Cookie Name</th>
                <th className="px-4 py-2 text-left font-semibold text-gray-700">Provider</th>
                <th className="px-4 py-2 text-left font-semibold text-gray-700">Purpose</th>
                <th className="px-4 py-2 text-left font-semibold text-gray-700">Duration</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              <tr>
                <td className="px-4 py-3 font-mono text-xs">_ga</td>
                <td className="px-4 py-3">Google Analytics</td>
                <td className="px-4 py-3">Distinguishes unique users and sessions</td>
                <td className="px-4 py-3">2 years</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-mono text-xs">_ga_*</td>
                <td className="px-4 py-3">Google Analytics (GA4)</td>
                <td className="px-4 py-3">Stores session state</td>
                <td className="px-4 py-3">2 years</td>
              </tr>
            </tbody>
          </table>

          <h3 className="mt-6 text-xl font-semibold text-gray-900">2.3 Advertising Cookies (Google AdSense)</h3>
          <p>
            We use <strong>Google AdSense</strong> to display advertisements on our website. Google
            AdSense uses cookies to serve ads that are relevant to your interests based on your
            browsing activity on our site and other websites across the internet. These are often
            called "interest-based" or "personalized" advertisements.
          </p>
          <p className="mt-3">
            Google may also use cookies to limit how many times you see a particular ad and to
            measure the effectiveness of advertising campaigns. The data collected by these cookies
            is subject to Google's Privacy Policy.
          </p>
          <table className="mt-4 w-full text-sm">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-2 text-left font-semibold text-gray-700">Cookie Name</th>
                <th className="px-4 py-2 text-left font-semibold text-gray-700">Provider</th>
                <th className="px-4 py-2 text-left font-semibold text-gray-700">Purpose</th>
                <th className="px-4 py-2 text-left font-semibold text-gray-700">Duration</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              <tr>
                <td className="px-4 py-3 font-mono text-xs">IDE</td>
                <td className="px-4 py-3">Google (DoubleClick)</td>
                <td className="px-4 py-3">Used for targeted advertising</td>
                <td className="px-4 py-3">13 months</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-mono text-xs">DSID</td>
                <td className="px-4 py-3">Google</td>
                <td className="px-4 py-3">Identifies signed-in Google users</td>
                <td className="px-4 py-3">2 weeks</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-mono text-xs">NID</td>
                <td className="px-4 py-3">Google</td>
                <td className="px-4 py-3">Stores user preferences for ads</td>
                <td className="px-4 py-3">6 months</td>
              </tr>
            </tbody>
          </table>
          <p className="mt-4">
            To opt out of personalized advertising from Google, visit{" "}
            <a
              href="https://www.google.com/settings/ads"
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-600 hover:underline"
            >
              Google Ads Settings
            </a>{" "}
            or{" "}
            <a
              href="https://optout.aboutads.info/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-600 hover:underline"
            >
              aboutads.info
            </a>
            . You will still see advertisements, but they will not be personalized.
          </p>

          <h2 className="mt-8 text-2xl font-bold text-gray-900">3. Third-Party Cookies</h2>
          <p>
            In addition to our own cookies, third-party services we use may also set cookies on
            your device. These include:
          </p>
          <ul className="mt-3 list-disc space-y-2 pl-6">
            <li>
              <strong>Google (Analytics & AdSense):</strong> As described above. See{" "}
              <a
                href="https://policies.google.com/privacy"
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 hover:underline"
              >
                Google's Privacy Policy
              </a>
              .
            </li>
            <li>
              <strong>Social Media Platforms:</strong> If you use social sharing buttons on our
              pages, the respective platforms (Facebook, Twitter, WhatsApp) may set their own
              cookies.
            </li>
          </ul>

          <h2 className="mt-8 text-2xl font-bold text-gray-900">4. How to Control Cookies</h2>
          <p>
            You have the right to decide whether to accept or reject cookies (except for essential
            cookies). You can exercise cookie preferences in the following ways:
          </p>
          <ul className="mt-3 list-disc space-y-2 pl-6">
            <li>
              <strong>Browser Settings:</strong> Most browsers allow you to refuse cookies or be
              notified when a cookie is being sent. Instructions for popular browsers:
              <ul className="mt-2 space-y-1 pl-4 text-sm">
                <li>
                  <a
                    href="https://support.google.com/chrome/answer/95647"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:underline"
                  >
                    Google Chrome
                  </a>
                </li>
                <li>
                  <a
                    href="https://support.mozilla.org/en-US/kb/enable-and-disable-cookies-website-preferences"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:underline"
                  >
                    Mozilla Firefox
                  </a>
                </li>
                <li>
                  <a
                    href="https://support.microsoft.com/en-us/microsoft-edge/delete-cookies-in-microsoft-edge-63947406-40ac-c3b8-57b9-2a946a29ae09"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:underline"
                  >
                    Microsoft Edge
                  </a>
                </li>
                <li>
                  <a
                    href="https://support.apple.com/en-in/guide/safari/sfri11471/mac"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:underline"
                  >
                    Apple Safari
                  </a>
                </li>
              </ul>
            </li>
            <li>
              <strong>Google Advertising Opt-Out:</strong> Visit{" "}
              <a
                href="https://www.google.com/settings/ads"
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 hover:underline"
              >
                Google Ads Settings
              </a>
              .
            </li>
            <li>
              <strong>Industry Opt-Out Tools:</strong> Visit{" "}
              <a
                href="https://optout.aboutads.info/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 hover:underline"
              >
                DAA's opt-out tool
              </a>{" "}
              or the{" "}
              <a
                href="https://www.youronlinechoices.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 hover:underline"
              >
                European Interactive Digital Advertising Alliance opt-out
              </a>
              .
            </li>
          </ul>
          <p className="mt-3">
            Please note that disabling certain cookies may affect the functionality of our website.
            Some features may not work as intended if cookies are disabled.
          </p>

          <h2 className="mt-8 text-2xl font-bold text-gray-900">5. Updates to This Policy</h2>
          <p>
            We may update this Cookie Policy from time to time to reflect changes in technology,
            legislation, or our practices. We will update the "Last updated" date at the top of this
            page when we make changes. We encourage you to review this policy periodically.
          </p>

          <h2 className="mt-8 text-2xl font-bold text-gray-900">6. Contact Us</h2>
          <p>
            If you have questions about our use of cookies, please contact us:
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

          <div className="mt-10 rounded-xl border border-gray-200 bg-gray-50 p-6">
            <h3 className="text-lg font-bold text-gray-900">Related Policies</h3>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <Link to="/privacy-policy" className="text-blue-600 hover:underline">
                  Privacy Policy
                </Link>{" "}
                — How we collect and use your personal data
              </li>
              <li>
                <Link to="/terms-of-service" className="text-blue-600 hover:underline">
                  Terms of Service
                </Link>{" "}
                — Rules for using our website
              </li>
              <li>
                <Link to="/disclaimer" className="text-blue-600 hover:underline">
                  Disclaimer
                </Link>{" "}
                — Editorial independence and accuracy policy
              </li>
            </ul>
          </div>
        </div>
      </main>
    </>
  );
}
