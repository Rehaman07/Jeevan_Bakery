import { lazy, Suspense } from 'react';
import Hero from '../components/home/Hero';

const PopularItems = lazy(() => import('../components/home/PopularItems'));
const OfferBanner = lazy(() => import('../components/home/OfferBanner'));
const TrustBadges = lazy(() => import('../components/home/TrustBadges'));

const SectionFallback = () => (
  <section className="bg-cream py-12">
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <div className="h-40 rounded-2xl bg-white/70 shadow-lg shadow-primary/5" />
    </div>
  </section>
);

const Home = () => {
  return (
    <main>
      <Hero />
      <Suspense fallback={<SectionFallback />}>
        <PopularItems />
        <OfferBanner />
        <TrustBadges />
      </Suspense>
    </main>
  );
};

export default Home;
