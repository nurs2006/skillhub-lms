import { Hero } from "@/components/home/Hero";
import { FeaturedCourses } from "@/components/home/FeaturedCourses";
import { CategoriesSection } from "@/components/home/CategoriesSection";
import { StatisticsSection } from "@/components/home/StatisticsSection";
import { TestimonialsSection } from "@/components/home/TestimonialsSection";
import {
  getFeaturedCourses,
  getCategories,
  getTestimonials,
  getPlatformStats,
} from "@/lib/api/courses";

export default async function HomePage() {
  const [featuredCourses, categories, testimonials, stats] = await Promise.all([
    getFeaturedCourses(),
    getCategories(),
    getTestimonials(),
    getPlatformStats(),
  ]);

  return (
    <>
      <Hero />
      <FeaturedCourses courses={featuredCourses} />
      <StatisticsSection stats={stats} />
      <CategoriesSection categories={categories} />
      <TestimonialsSection testimonials={testimonials} />
    </>
  );
}
