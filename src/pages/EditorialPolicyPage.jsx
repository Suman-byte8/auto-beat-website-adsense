import { Helmet } from "../components/Helmet";
import siteConfig from "../config/siteConfig";

export default function EditorialPolicyPage() {
  return (
    <>
      <Helmet
        title="Editorial Policy - AutoBeat.in"
        description="AutoBeat.in's editorial policy covers our content standards, sourcing practices, author credentials, correction process, and advertising disclosure for automotive journalism in India."
        keywords="editorial policy, content standards, autobeat, automotive journalism, India"
      />

      <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
        <h1 className="text-4xl font-bold tracking-tight text-ink-900">
          Editorial Policy
        </h1>
        <p className="mt-4 text-lg leading-relaxed text-ink-600">
          At {siteConfig.name}, we are committed to producing accurate, independent, and genuinely useful automotive content for Indian readers. This page explains how we operate, how content is produced, and how we maintain editorial integrity.
        </p>
        <p className="mt-2 text-sm text-ink-500">
          Last reviewed: June 2026
        </p>

        <div className="prose prose-lg mt-10 max-w-none">

          <h2>Our Editorial Scope</h2>
          <p>
            AutoBeat.in covers <strong>automotive topics exclusively</strong> for the Indian market. Our content categories include:
          </p>
          <ul>
            <li>Car and motorcycle news, launches, and price updates</li>
            <li>In-depth vehicle reviews and long-term ownership reports</li>
            <li>Electric vehicle (EV) news, technology, and buying advice</li>
            <li>Vehicle buying guides for Indian road conditions and budgets</li>
            <li>Automotive insurance — specifically vehicle-related policies</li>
            <li>Accessories and gear for cars and bikes</li>
            <li>Motorsport coverage (Formula 1, MotoGP, national championships)</li>
            <li>Regional automotive market trends across Indian states</li>
          </ul>
          <p>
            We do not publish content outside the automotive domain. Non-automotive topics such as general health insurance, personal finance, or lifestyle content are outside our editorial scope and will not appear on this site.
          </p>

          <h2>Editorial Independence</h2>
          <p>
            Our editorial team operates independently from our commercial and advertising functions. No advertiser, manufacturer, or sponsor influences the editorial content published on AutoBeat.in. We do not accept payment for positive coverage. Vehicle test units are either purchased, rented, or provided by manufacturers on a loan basis — any manufacturer-provided test vehicle is disclosed within the relevant article.
          </p>
          <p>
            Advertising revenue supports the operation of this site, but advertisers have no control over which vehicles we review, what ratings we assign, or what conclusions we reach. Our reviews reflect the honest opinions of our editorial team based on real-world testing and research.
          </p>

          <h2>Content Standards</h2>
          <p>
            All articles published on AutoBeat.in must meet the following standards before publication:
          </p>
          <ul>
            <li><strong>Accuracy:</strong> Claims about vehicle specifications, prices, safety ratings, and regulatory information are verified against official manufacturer data, government notifications (ARAI, IRDAI, MoRTH), and reputable industry sources before publication.</li>
            <li><strong>Originality:</strong> All content is written originally by our editorial team. We do not republish press releases verbatim or reproduce content from other publications. We summarise and provide editorial context for official announcements.</li>
            <li><strong>Depth:</strong> Reviews and guides are comprehensive and cover real-world usage, not just specification listings. We aim to answer the practical questions Indian buyers actually have.</li>
            <li><strong>Relevance:</strong> Content is tailored to the Indian automotive market — prices are in Indian Rupees, fuel types, road conditions, and regulatory context reflect Indian realities.</li>
            <li><strong>Timeliness:</strong> Articles are reviewed and updated when significant changes occur (price revisions, safety recall announcements, regulatory changes). Updated articles show a "Last Updated" date.</li>
          </ul>

          <h2>Sourcing and Verification</h2>
          <p>
            Our editorial team relies on the following types of sources:
          </p>
          <ul>
            <li>Official manufacturer press releases, specification sheets, and pricing communications</li>
            <li>Government bodies: ARAI (Automotive Research Association of India), MoRTH (Ministry of Road Transport and Highways), IRDAI (Insurance Regulatory and Development Authority of India)</li>
            <li>Global NCAP and Bharat NCAP crash test results</li>
            <li>Direct real-world testing conducted by our editorial team</li>
            <li>Owner community feedback and long-term ownership data</li>
          </ul>
          <p>
            Where data is estimated or sourced from secondary reporting, this is clearly indicated in the article text.
          </p>

          <h2>Author Credentials</h2>
          <p>
            AutoBeat.in is operated by Social Buzz Media, based in Malda, West Bengal, India. Our editorial team consists of experienced automotive journalists and analysts with domain expertise across cars, motorcycles, electric vehicles, and automotive insurance. Author bios are displayed on all articles, detailing each writer's background and area of specialisation.
          </p>
          <p>
            Authors are selected based on demonstrated expertise in their coverage area. Our reviewers have hands-on experience with the vehicles and topics they cover — we do not publish reviews by writers who have not personally evaluated the subject.
          </p>

          <h2>Correction Policy</h2>
          <p>
            We correct factual errors promptly when identified. If you believe an article contains incorrect information, please contact us at{" "}
            <a href={`mailto:${siteConfig.contact.email}`} className="text-brand-600 hover:text-brand-700">
              {siteConfig.contact.email}
            </a>{" "}
            with the article URL and the specific information you believe is incorrect. We will investigate within 48 hours and update the article if warranted, noting the correction at the base of the article.
          </p>

          <h2>Advertising Disclosure</h2>
          <p>
            AutoBeat.in is supported by display advertising through Google AdSense and direct advertising partnerships. Advertisements appear in designated ad slots on our pages. All advertising content is clearly distinguished from editorial content.
          </p>
          <p>
            We do not publish native advertising, sponsored articles, or paid reviews without clear disclosure. If any future content is produced in partnership with a commercial entity, it will be prominently labelled as "Sponsored" or "In Partnership With" at the top of the article.
          </p>
          <p>
            Affiliate links may be used in buying guides and product recommendations. When a purchase is made through an affiliate link, we may earn a commission at no additional cost to the reader. The presence of affiliate links does not influence our editorial opinions or recommendations.
          </p>

          <h2>Contact the Editorial Team</h2>
          <p>
            For editorial enquiries, corrections, press releases, or advertising proposals, please contact us:
          </p>
          <ul>
            <li><strong>Email:</strong> <a href={`mailto:${siteConfig.contact.email}`} className="text-brand-600 hover:text-brand-700">{siteConfig.contact.email}</a></li>
            <li><strong>Address:</strong> {siteConfig.contact.address}</li>
          </ul>
        </div>
      </div>
    </>
  );
}
