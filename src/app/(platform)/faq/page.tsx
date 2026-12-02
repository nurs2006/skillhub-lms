import { FaqSearch } from "@/components/faq/FaqSearch";

export const metadata = { title: "FAQ" };

export default function FaqPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <FaqSearch />
    </div>
  );
}
