import { FeaturedBooks } from "@/components/Home/Books/featured-books";
import { Categories } from "@/components/Home/categories";
import { CtaBanner } from "@/components/Home/cta-banner";
 import { Features } from "@/components/Home/features";
import { Hero } from "@/components/Home/Hero/Hero";
import { Testimonials } from "@/components/Home/testimonials";


export default function HomePage() {
  return (
    <>
      <Hero />
      <Features />
      <Categories />
      <FeaturedBooks />
      <Testimonials />
      <CtaBanner />
    </>
  );
}