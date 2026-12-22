// Site Configuration - global metadata, social links, contact info
import autobeatLogo from "../assets/autobeat_logo.png";

const siteConfig = {
  name: "AutoBeat.in",
  tagline: "Your Daily Dose of Automotive Excellence",
  description:
    "AutoBeat.in delivers the latest automotive news, in-depth reviews, expert buying guides, vehicle comparisons, EV updates, and motorsport coverage. Stay informed with AutoBeat - your trusted automotive information hub.",
  url: "https://autobeat.in",
  logo: autobeatLogo,
  logoAlt: "AutoBeat.in Logo",
  favicon: "/favicon.png",
  // Common image for every post that has no photo of its own (public/images/)
  defaultPostImage: "/images/placeholder.jpg",
  founded: 2026,
  locale: "en_IN",
  country: "India",
  social: {
    twitter: "https://twitter.com/autobeat",
    facebook: "https://facebook.com/profile.php?id=61591717713966",
    instagram: "https://instagram.com/autobeatindia/",
    youtube: "https://youtube.com/autobeat",
    rss: "/rss",
  },
  contact: {
    email: "hellosocialbuzzmedia@gmail.com",
    phone: "+91 80177 20547",
    address: "Malda, West Bengal, India — 732101",
    tipEmail: "hellosocialbuzzmedia@gmail.com",
    pressEmail: "hellosocialbuzzmedia@gmail.com",
  },
  seo: {
    defaultTitle: "AutoBeat.in - Automotive News, Reviews, Prices & Guides",
    titleTemplate: "%s | AutoBeat.in",
    twitterHandle: "@autobeat",
    ogImage: "https://autobeat.in/images/og-default.jpg",
    maxImagePreview: "large",
  },
  newsletter: {
    title: "Stay in the Fast Lane",
    description:
      "Get the latest automotive news, reviews, and exclusive content delivered straight to your inbox every week.",
    placeholder: "Enter your email",
    buttonText: "Subscribe",
  },
};

export default siteConfig;
