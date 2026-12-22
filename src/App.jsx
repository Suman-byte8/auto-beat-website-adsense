import { Routes, Route } from "react-router-dom";
import { lazy, Suspense } from "react";
import Header from "./components/Header";
import NewsTicker from "./components/NewsTicker";
import Footer from "./components/Footer";
import ScrollToTop from "./components/ScrollToTop";
import { categories, sections } from "./config/taxonomy";

// Lazy-loaded pages
const HomePage = lazy(() => import("./pages/HomePage"));
const SectionPage = lazy(() => import("./pages/SectionPage"));
const BlogListPage = lazy(() => import("./pages/BlogListPage"));
const BlogPostPage = lazy(() => import("./pages/BlogPostPage"));
const AboutPage = lazy(() => import("./pages/AboutPage"));
const ContactPage = lazy(() => import("./pages/ContactPage"));
const WriteForUsPage = lazy(() => import("./pages/WriteForUsPage"));
const PrivacyPolicyPage = lazy(() => import("./pages/PrivacyPolicyPage"));
const TermsOfServicePage = lazy(() => import("./pages/TermsOfServicePage"));
const AdvertisePage = lazy(() => import("./pages/AdvertisePage"));
const DisclaimerPage = lazy(() => import("./pages/DisclaimerPage"));
const CookiePolicyPage = lazy(() => import("./pages/CookiePolicyPage"));
const EditorialPolicyPage = lazy(() => import("./pages/EditorialPolicyPage"));
const ImageCreditsPage = lazy(() => import("./pages/ImageCreditsPage"));
const NotFoundPage = lazy(() => import("./pages/NotFoundPage"));

function PageLoader() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center" aria-busy="true" aria-label="Loading page">
      <div className="h-9 w-9 animate-spin rounded-full border-[3px] border-ink-100 border-t-brand-600" role="status" />
    </div>
  );
}

// The router is supplied by the entry point: BrowserRouter in main.jsx,
// StaticRouter in entry-server.jsx (build-time prerendering).
export default function App() {
  return (
    <>
      <ScrollToTop />
      {/* Skip to main content — accessibility for keyboard/screen reader users */}
      <a href="#main-content" className="skip-nav">
        Skip to main content
      </a>
      <div className="flex min-h-screen flex-col bg-white">
        <Header />
        <NewsTicker />
        <main id="main-content" className="flex-1">
          <Suspense fallback={<PageLoader />}>
            <Routes>
              <Route path="/" element={<HomePage />} />
              {/* Section hubs: /cars, /bikes, /ev */}
              {sections.map((s) => (
                <Route key={s.id} path={s.path} element={<SectionPage />} />
              ))}
              {/* Category listings, from config/taxonomy.js */}
              {categories.map((c) => (
                <Route key={c.id} path={c.path} element={<BlogListPage />} />
              ))}
              {/* Blog post */}
              <Route path="/post/:slug" element={<BlogPostPage />} />
              {/* Static pages */}
              <Route path="/about" element={<AboutPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/write-for-us" element={<WriteForUsPage />} />
              <Route path="/advertise" element={<AdvertisePage />} />
              {/* Trust & Legal pages */}
              <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
              <Route path="/terms-of-service" element={<TermsOfServicePage />} />
              <Route path="/disclaimer" element={<DisclaimerPage />} />
              <Route path="/cookie-policy" element={<CookiePolicyPage />} />
              <Route path="/editorial-policy" element={<EditorialPolicyPage />} />
              <Route path="/image-credits" element={<ImageCreditsPage />} />
              {/* 404 — catch-all */}
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </Suspense>
        </main>
        <Footer />
      </div>
    </>
  );
}
