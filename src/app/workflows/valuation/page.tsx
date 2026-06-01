import { PageHeader } from "@/components/ui";
import { ValuationBuilder } from "@/components/ValuationBuilder";
import { listCompanies } from "@/lib/db/repository";
import { seedDatabase } from "@/lib/db/seed";

export const dynamic = "force-dynamic";

export default async function ValuationPage() {
  seedDatabase();
  const companies = listCompanies();

  return (
    <div className="space-y-5">
      <PageHeader
        title="Valuation Builder"
        description="Editable base assumptions with simple bear/base/bull scenarios, implied expectations, sensitivity, and valuation debate."
      />
      <ValuationBuilder companies={companies} />
    </div>
  );
}
