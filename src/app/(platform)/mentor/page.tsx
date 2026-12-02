import { MentorPanel } from "@/components/mentor/MentorPanel";

export const metadata = { title: "Mentor" };

export default function MentorPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <MentorPanel />
    </div>
  );
}
