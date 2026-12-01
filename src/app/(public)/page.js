import HeroSection from '@/components/home/HeroSection';
import FeaturedTuitions from '@/components/home/FeaturedTuitions';
import HowItWorks from '@/components/home/HowItWorks';
import PopularSubjects from '@/components/home/PopularSubjects';
import StatsTestimonials from '@/components/home/StatsTestimonials';
import PricingPreview from '@/components/home/PricingPreview';
import CtaBanner from '@/components/home/CtaBanner';

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <FeaturedTuitions />
      <HowItWorks />
      <PopularSubjects />
      <StatsTestimonials />
      <PricingPreview />
      <CtaBanner />
    </>
  );
}
