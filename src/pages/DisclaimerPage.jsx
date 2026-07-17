import { Helmet } from "../components/Helmet";
import siteConfig from "../config/siteConfig";
import { Link } from "react-router-dom";

export default function DisclaimerPage() {
  return (
    <>
      <Helmet
        title="Disclaimer - AutoBeat.in"
        description={`Read ${siteConfig.name}'s editorial disclaimer, affiliate disclosure, and accuracy statement. We are committed to transparent, independent automotive journalism.`}
        keywords="disclaimer, editorial policy, affiliate disclosure, accuracy, automotive journalism"
        noindex={false}
      />
      <main className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
        <h1 className="text-4xl font-bold text-gray-900">Disclaimer</h1>
        <p className="mt-2 text-sm text-gray-500">Last updated: June 1, 2026</p>

        <div className="prose prose-lg mt-8 max-w-none text-gray-700">

          <p>
            This disclaimer governs your use of <strong>{siteConfig.name}</strong> (autobeat.in),
            operated by <strong>Social Buzz Media</strong>, Malda, West Bengal, India. By accessing
            or using our website, you accept this disclaimer in full. If you disagree with any part
            of this disclaimer, please do not use our website.
          </p>

          <h2 className="mt-8 text-2xl font-bold text-gray-900">1. General Information Disclaimer</h2>
          <p>
            The information published on {siteConfig.name} is provided for general informational
            and entertainment purposes only. While we make every effort to ensure accuracy, we make
            no representations or warranties of any kind — express or implied — about the completeness,
            accuracy, reliability, suitability, or availability of the information, products, services,
            or related graphics contained on the website.
          </p>
          <p className="mt-3">
            Automotive specifications, prices, features, and availability are subject to change by
            manufacturers and dealers without notice. Always verify information directly with the
            manufacturer, authorized dealership, or official government sources before making any
            vehicle purchase or financial decision.
          </p>

          <h2 className="mt-8 text-2xl font-bold text-gray-900">2. Editorial Independence</h2>
          <p>
            {siteConfig.name} is committed to independent, unbiased automotive journalism. Our
            editorial content — including news, reviews, buying guides, and comparisons — is produced
            independently of our advertising and commercial relationships.
          </p>
          <p className="mt-3">
            Advertisers do not have influence over our editorial decisions, review scores, or
            recommendations. Our opinions are based on research, testing, and analysis by our
            editorial team. A vehicle or product being advertised on our site does not guarantee a
            favorable review or editorial mention.
          </p>

          <h2 className="mt-8 text-2xl font-bold text-gray-900">3. Sponsored Content & Advertising</h2>
          <p>
            {siteConfig.name} accepts advertising and may publish sponsored content. All paid
            partnerships are clearly identified using labels such as:
          </p>
          <ul className="mt-3 list-disc space-y-2 pl-6">
            <li><strong>"Sponsored"</strong> or <strong>"Sponsored Content"</strong> — for articles where a third party has paid for placement.</li>
            <li><strong>"Advertisement"</strong> — for display advertising units shown on the site.</li>
            <li><strong>"Partnered with [Brand]"</strong> — for content created in collaboration with a brand.</li>
          </ul>
          <p className="mt-3">
            Content that is not labeled as sponsored represents the independent editorial opinion of
            the {siteConfig.name} team. We comply with the Advertising Standards Council of India
            (ASCI) guidelines and applicable disclosure requirements.
          </p>

          <h2 className="mt-8 text-2xl font-bold text-gray-900">4. Affiliate Disclosure</h2>
          <p>
            {siteConfig.name} may participate in affiliate marketing programs. This means we may
            earn a commission if you click on certain links and make a purchase — at no additional
            cost to you. Affiliate links may appear in product recommendations, buying guides, or
            review articles.
          </p>
          <p className="mt-3">
            Affiliate relationships do not influence our editorial opinions or review scores. We only
            recommend products and services we believe offer genuine value to our readers. When we
            include affiliate links, we will disclose this in the relevant article.
          </p>

          <h2 className="mt-8 text-2xl font-bold text-gray-900">5. Accuracy & Corrections Policy</h2>
          <p>
            We strive for accuracy in all our reporting. Our editorial process includes:
          </p>
          <ul className="mt-3 list-disc space-y-2 pl-6">
            <li>Cross-referencing information with official manufacturer press releases and specifications.</li>
            <li>Citing credible industry sources and government data where applicable.</li>
            <li>Clearly distinguishing between confirmed facts and speculation or rumors.</li>
          </ul>
          <p className="mt-3">
            If you find an error in our content, please contact us at{" "}
            <a href={`mailto:${siteConfig.contact.email}`} className="text-blue-600 hover:underline">
              {siteConfig.contact.email}
            </a>
            . We are committed to promptly investigating and correcting verified errors.
          </p>

          <h2 className="mt-8 text-2xl font-bold text-gray-900">6. Financial & Purchase Decisions</h2>
          <p>
            Nothing on {siteConfig.name} constitutes financial advice, investment advice, or a
            recommendation to purchase any specific vehicle. Prices quoted are indicative only and
            may vary based on your location, dealer, applicable taxes, insurance costs, and financing
            terms. Always consult a qualified financial advisor and visit an authorized dealership
            before making purchasing decisions.
          </p>

          <h2 className="mt-8 text-2xl font-bold text-gray-900">7. Third-Party Content & Links</h2>
          <p>
            Our website may include links to third-party websites or embed content from third-party
            sources (such as manufacturer websites, government portals, or video platforms).
            {siteConfig.name} is not responsible for the content, accuracy, or privacy practices of
            those external sites. The inclusion of a link does not imply our endorsement or approval
            of the linked website.
          </p>

          <h2 className="mt-8 text-2xl font-bold text-gray-900">8. Motorsport & Performance Claims</h2>
          <p>
            Performance figures (such as 0-100 km/h times, top speeds, and lap times) quoted in our
            articles are sourced from manufacturer data, independent testing agencies, or reputable
            publications. Real-world performance may vary depending on driving conditions, vehicle
            condition, road surface, weather, and driver skill. Do not attempt to replicate
            performance driving on public roads.
          </p>

          <h2 className="mt-8 text-2xl font-bold text-gray-900">9. User-Generated Content</h2>
          <p>
            Comments, forum posts, and other user-generated content published on our site represent
            the views of individual users and not those of {siteConfig.name} or Social Buzz Media.
            We moderate content for spam and policy violations but cannot guarantee the accuracy of
            user-generated statements. We reserve the right to remove content that violates our
            community standards.
          </p>

          <h2 className="mt-8 text-2xl font-bold text-gray-900">10. Contact Us</h2>
          <p>
            For questions about this Disclaimer, corrections to published content, or to report
            concerns about our editorial practices, please contact:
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
                — How we collect and use your data
              </li>
              <li>
                <Link to="/terms-of-service" className="text-blue-600 hover:underline">
                  Terms of Service
                </Link>{" "}
                — Rules for using our website
              </li>
              <li>
                <Link to="/cookie-policy" className="text-blue-600 hover:underline">
                  Cookie Policy
                </Link>{" "}
                — How we use cookies and tracking technologies
              </li>
            </ul>
          </div>
        </div>
      </main>
    </>
  );
}
