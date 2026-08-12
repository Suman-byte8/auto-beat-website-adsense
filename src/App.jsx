import { BrowserRouter, Routes, Route } from "react-router-dom";
import { lazy, Suspense } from "react";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import ScrollToTop from "./components/ScrollToTop";

// Lazy-loaded pages
const HomePage = lazy(() => import("./pages/HomePage"));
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
const NotFoundPage = lazy(() => import("./pages/NotFoundPage"));

function PageLoader() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center" aria-busy="true" aria-label="Loading page">
      <div className="flex flex-col items-center gap-4">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-blue-200 border-t-blue-600" role="status" />
        <p className="text-sm text-gray-500">Loading...</p>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      {/* Skip to main content — accessibility for keyboard/screen reader users */}
      <a
        href="#main-content"
        className="skip-nav"
      >
        Skip to main content
      </a>
      <div className="flex min-h-screen flex-col bg-white">
        <Navbar />
        <main id="main-content" className="flex-1">
          <Suspense fallback={<PageLoader />}>
            <Routes>
              <Route path="/" element={<HomePage />} />
              {/* Cars */}
              <Route path="/cars/news" element={<BlogListPage />} />
              <Route path="/cars/reviews" element={<BlogListPage />} />
              <Route path="/cars/prices" element={<BlogListPage />} />
              <Route path="/cars/compare" element={<BlogListPage />} />
              {/* Bikes */}
              <Route path="/bikes/news" element={<BlogListPage />} />
              <Route path="/bikes/reviews" element={<BlogListPage />} />
              <Route path="/bikes/prices" element={<BlogListPage />} />
              <Route path="/bikes/compare" element={<BlogListPage />} />
              {/* EV */}
              <Route path="/ev/cars" element={<BlogListPage />} />
              <Route path="/ev/bikes" element={<BlogListPage />} />
              {/* Other categories */}
              <Route path="/buying-guide" element={<BlogListPage />} />
              <Route path="/insurance" element={<BlogListPage />} />
              <Route path="/accessories" element={<BlogListPage />} />
              <Route path="/regional" element={<BlogListPage />} />
              <Route path="/motorsport" element={<BlogListPage />} />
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
              {/* 404 — catch-all */}
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </Suspense>
        </main>
        <Footer />
      </div>
    </BrowserRouter>
  );
}
