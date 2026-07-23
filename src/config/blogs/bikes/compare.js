import { DEFAULT_AUTHOR } from "../../author";
import comparisonsPosts from "../reviews/comparisons.js";

// Bikes Compare Posts
// Combines standalone bike comparisons with bikes-compare posts from the
// shared comparisons file (which also contains cars-compare posts).
const bikesCompareFromReviews = comparisonsPosts.filter(
  (post) => post.category === "bikes-compare"
);

const bikesCompareStandalone = [
  {
    id: "post-540",
    slug: "royal-enfield-meteor-350-vs-honda-cb350-comparison-2026",
    title: "Royal Enfield Meteor 350 vs Honda CB350: Which 350cc Cruiser Should You Buy?",
    excerpt:
      "Two of India's best 350cc motorcycles go head-to-head. We compare the Royal Enfield Meteor 350 and Honda CB350 on performance, features, comfort, and value for money.",
    content: `<p>The 350cc motorcycle segment in India is dominated by two brilliant machines — the <strong>Royal Enfield Meteor 350</strong> and the <strong>Honda CB350</strong>. Both are aimed at touring enthusiasts and weekend riders, but they approach the brief very differently. Let's break down which deserves your money.</p>

    <h2>Price Comparison</h2>
    <ul>
      <li><strong>RE Meteor 350 Fireball (base):</strong> ₹2.15 lakh</li>
      <li><strong>RE Meteor 350 Supernova (top):</strong> ₹2.53 lakh</li>
      <li><strong>Honda CB350 DLX (base):</strong> ₹2.02 lakh</li>
      <li><strong>Honda CB350 RS (top):</strong> ₹2.05 lakh</li>
    </ul>
    <p>The CB350 is priced more attractively at the top spec, while RE offers more variant spread.</p>

    <h2>Engine & Performance</h2>
    <table>
      <tr><th>Spec</th><th>RE Meteor 350</th><th>Honda CB350</th></tr>
      <tr><td>Displacement</td><td>349cc</td><td>348cc</td></tr>
      <tr><td>Power</td><td>20.2 PS @ 6,100 rpm</td><td>21 PS @ 5,500 rpm</td></tr>
      <tr><td>Torque</td><td>27 Nm @ 4,000 rpm</td><td>30 Nm @ 3,000 rpm</td></tr>
      <tr><td>Gearbox</td><td>5-speed</td><td>5-speed</td></tr>
      <tr><td>Fuel Efficiency</td><td>36 km/l</td><td>45 km/l</td></tr>
    </table>
    <p>The CB350 wins on fuel efficiency and torque delivery. RE delivers a more characterful, thump-y engine feel.</p>

    <h2>Comfort & Ergonomics</h2>
    <p>The Meteor's cruiser-spec low seat height (765mm) and wide handlebars are friendlier for shorter riders and long highway stints. The CB350 has a more upright roadster posture that suits both city and highway equally well.</p>

    <h2>Technology</h2>
    <ul>
      <li>RE: Tripper Navigation (turn-by-turn), semi-digital console, Dual-channel ABS</li>
      <li>Honda: RoadSync Bluetooth, full-LED lighting, Honda Selectable Torque Control (HSTC)</li>
    </ul>

    <h2>Verdict</h2>
    <p><strong>Buy the RE Meteor 350 if:</strong> You love that iconic thumper character, plan lots of highway cruising, and want the Tripper navigation convenience.<br/>
    <strong>Buy the Honda CB350 if:</strong> You want the most refined, fuel-efficient 350cc on the market with Honda's legendary reliability and HSTC safety net.</p>`,
    author: DEFAULT_AUTHOR,
    date: "2026-05-18",
    category: "bikes-compare",
    featuredImage: "https://img-cdn.thepublive.com/fit-in/1280x960/filters:format(webp)/dnp-english/media/post_attachments/wp-content/uploads/2023/11/20231120_090629.webp",
    featuredImageAlt: "Royal Enfield Meteor 350 and Honda CB350 side by side",
    tags: ["Royal Enfield", "Honda", "Meteor 350", "CB350", "350cc Comparison", "India 2026"],
    relatedPosts: [],
    featured: true,
  },
  {
    id: "post-541",
    slug: "bajaj-pulsar-ns200-vs-ktm-duke-200-comparison-2026",
    title: "Bajaj Pulsar NS200 vs KTM Duke 200: The ₹1.50 Lakh Streetfighter Showdown",
    excerpt:
      "The Bajaj Pulsar NS200 and KTM Duke 200 both target performance-hungry riders around ₹1.50 lakh. We compare them on every parameter to find out which naked streetfighter wins.",
    content: `<p>In India's performance segment under ₹2 lakh, the <strong>Bajaj Pulsar NS200</strong> and <strong>KTM Duke 200</strong> are perennial rivals. Both pack serious performance into aggressive naked streetfighter packages. Here's a head-to-head comparison for 2026.</p>

    <h2>Price</h2>
    <ul>
      <li><strong>Bajaj Pulsar NS200:</strong> ₹1,53,500 (ex-showroom)</li>
      <li><strong>KTM Duke 200:</strong> ₹1,92,000 (ex-showroom)</li>
    </ul>
    <p>The NS200 offers a significant price advantage — ₹38,500 cheaper for the entry level.</p>

    <h2>Engine Comparison</h2>
    <table>
      <tr><th>Spec</th><th>Pulsar NS200</th><th>KTM Duke 200</th></tr>
      <tr><td>Engine</td><td>199.5cc, Oil+Liquid cooled</td><td>199cc, Liquid cooled</td></tr>
      <tr><td>Power</td><td>24.5 PS @ 9,750 rpm</td><td>25 PS @ 10,000 rpm</td></tr>
      <tr><td>Torque</td><td>18.74 Nm @ 8,000 rpm</td><td>19.3 Nm @ 8,000 rpm</td></tr>
      <tr><td>Gearbox</td><td>6-speed</td><td>6-speed with slipper clutch</td></tr>
    </table>
    <p>Performance is near-identical, but the Duke's slipper clutch gives it an edge for aggressive downshifting.</p>

    <h2>Chassis & Handling</h2>
    <p>The KTM Duke's steel trellis frame and WP suspension are genuinely superior — the Duke feels more planted at high speeds and corners with surgical precision. The NS200's perimeter frame is competent but can't match the KTM's dynamic capability.</p>

    <h2>Equipment & Features</h2>
    <ul>
      <li>NS200: Semi-digital console, LED headlamp, single-channel ABS</li>
      <li>Duke 200: TFT display, all-LED lighting, dual-channel ABS, slipper clutch</li>
    </ul>

    <h2>Verdict</h2>
    <p><strong>Pulsar NS200:</strong> Best value streetfighter — 90% of the performance at 80% of the price. Ideal for daily+weekend use.<br/>
    <strong>KTM Duke 200:</strong> Worth the premium if you track or aggressively canyon-carve. The chassis, suspension, and slipper clutch make it a genuinely better handler.</p>`,
    author: DEFAULT_AUTHOR,
    date: "2026-04-08",
    category: "bikes-compare",
    featuredImage: "https://media.zigcdn.com/media/content/2023/Mar/64145d39cef1f.jpg?tr=w-930",
    featuredImageAlt: "Bajaj Pulsar NS200 and KTM Duke 200 on a track",
    tags: ["Bajaj Pulsar NS200", "KTM Duke 200", "200cc Comparison", "Streetfighter", "India 2026"],
    relatedPosts: [],
    featured: false,
  },
  {
    id: "post-542",
    slug: "hero-xpulse-200-vs-royal-enfield-himalayan-adventure-compare-2026",
    title: "Hero Xpulse 200 vs Royal Enfield Himalayan 450: Budget vs Premium Adventure Bike",
    excerpt:
      "The Hero Xpulse 200 at ₹1.52 lakh vs the RE Himalayan 450 at ₹2.99 lakh — do you need to spend double for adventure riding capability? We find out.",
    content: `<p>Adventure motorcycling in India is booming, and two bikes define opposite ends of the spectrum: the accessible <strong>Hero Xpulse 200</strong> and the premium <strong>Royal Enfield Himalayan 450</strong>. We compare them to help you decide what level of adventurer you really are.</p>

    <h2>Price Gap</h2>
    <ul>
      <li><strong>Hero Xpulse 200 4V Pro:</strong> ₹1,52,800</li>
      <li><strong>RE Himalayan 450 (base):</strong> ₹2,99,000</li>
    </ul>
    <p>That's a ₹1.46 lakh difference — significant enough to warrant serious consideration.</p>

    <h2>Off-Road Capability</h2>
    <p>Surprisingly, the Xpulse 200 holds its own on trails:</p>
    <ul>
      <li>21-inch front / 18-inch rear spoke wheels (same as Himalayan)</li>
      <li>Long-travel suspension (190mm front, 170mm rear)</li>
      <li>Ground clearance: 220mm</li>
      <li>Lightweight: 155 kg kerb weight — makes it easier to pick up after drops</li>
    </ul>
    <p>The Himalayan 450 gains significantly on technical terrain:</p>
    <ul>
      <li>200mm front suspension travel (Showa USD forks)</li>
      <li>Ground clearance: 230mm</li>
      <li>Low-RPM torque advantage for slow-speed rock crawling</li>
      <li>Heated grips and GPS navigation (comfort on long expeditions)</li>
    </ul>

    <h2>Long-Distance Touring</h2>
    <p>This is where the Himalayan 450 justifies its price premium significantly:</p>
    <ul>
      <li>452cc engine cruises effortlessly at 100–110 km/h all day</li>
      <li>Larger 17-litre tank (vs Xpulse's 13 litres) for longer range</li>
      <li>Wind protection from taller windscreen</li>
      <li>TFT display with Google Maps integration</li>
    </ul>

    <h2>Verdict</h2>
    <p><strong>Hero Xpulse 200:</strong> The best entry point into adventure riding. Perfect for light trails, occasional mountain rides, and building off-road skills on a budget.<br/>
    <strong>RE Himalayan 450:</strong> Worth every rupee if you plan multi-day expeditions to Leh, Spiti, or the Northeast. The performance, comfort, and technology gap is real at those distances.</p>`,
    author: DEFAULT_AUTHOR,
    date: "2026-03-10",
    category: "bikes-compare",
    featuredImage: "https://imgd.aeplcdn.com/642x336/n/cw/ec/98203/royalenfield-himalayan-right-side-view6.jpeg?wm=2&q=80",
    featuredImageAlt: "Adventure motorcycles on a mountain dirt road in India",
    tags: ["Hero Xpulse", "Royal Enfield Himalayan", "Adventure Bike", "Comparison", "India 2026"],
    relatedPosts: [],
    featured: false,
  },
];

const bikesComparePosts = [...bikesCompareFromReviews, ...bikesCompareStandalone];

export default bikesComparePosts;
