import type { Metadata } from "next";
import { ResourcesLibrary } from "@/components/resources/ResourcesLibrary";
import { FadeIn } from "@/components/ui/Motion";
import { getAllResources } from "@/lib/api/courses";

export const metadata: Metadata = {
  title: "Resources",
  description: "Download PDFs, presentations, and course materials",
};

export default async function ResourcesPage() {
  const resources = await getAllResources();

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <FadeIn>
        <div className="mb-10">
          <h1 className="mb-3 text-3xl font-bold text-slate-900 dark:text-white">
            Resources Library
          </h1>
          <p className="max-w-2xl text-slate-600 dark:text-slate-400">
            Access all downloadable course materials including PDF study guides,
            exercise workbooks, and presentation slides.
          </p>
        </div>
      </FadeIn>
      <ResourcesLibrary resources={resources} />
    </div>
  );
}
