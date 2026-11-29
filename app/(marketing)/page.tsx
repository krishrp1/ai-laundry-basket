import type { Metadata } from "next";
import { CareStory } from "@/components/sections/care-story";
import { Cta } from "@/components/sections/cta";
import { Hero } from "@/components/sections/hero";
import { HowItWorks } from "@/components/sections/how-it-works";
import { PriceEstimatorTeaser } from "@/components/sections/price-estimator-teaser";
import { ServiceAreas } from "@/components/sections/service-areas";
import { ServicesPeek } from "@/components/sections/services-peek";
import Link from "next/link";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default function Home() {
  return (
    <>
      <Hero />
      <section aria-labelledby="services-title" className="container-wide section-y lg:py-32">
        <div className="grid gap-6 lg:grid-cols-12">
          <p className="eyebrow lg:col-span-12" data-reveal-content>Services</p>
          <h2 id="services-title" className="lg:col-span-7" data-reveal-content>
            Four services, one pickup.
          </h2>
          <p className="max-w-md text-lg text-muted-foreground lg:col-span-4 lg:col-start-9 lg:self-end" data-reveal-content>
            Every service is collected and delivered at your door. Prices shown are the rates we charge.
          </p>
        </div>
        <div className="mt-12 lg:mt-16">
          <ServicesPeek />
        </div>
        <Link href="/services" className="mt-8 inline-flex min-h-11 items-center border-b border-foreground pb-1 font-medium">
          See every service in detail
        </Link>
      </section>
      <HowItWorks />
      <PriceEstimatorTeaser />
      <CareStory />
      <ServiceAreas />
      <Cta />
    </>
  );
}
