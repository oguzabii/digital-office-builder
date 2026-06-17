import { OfficeView } from "@/components/office/OfficeView";
import { PageHeader } from "@/components/app-shell/PageHeader";

export default function OfficePage() {
  return (
    <div className="mx-auto max-w-7xl px-5 py-8 sm:px-6">
      <PageHeader
        title="Office View"
        description="Ihr visuelles Büro. Im Live-Modus arbeitet das Büro, im Edit-Modus bauen Sie es um."
      />
      <div className="mt-6">
        <OfficeView />
      </div>
    </div>
  );
}
