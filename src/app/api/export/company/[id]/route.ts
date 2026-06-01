import { getCompanyBundle } from "@/lib/db/repository";
import { seedDatabase } from "@/lib/db/seed";
import { attachmentResponse, exportCompanyResearchPackMarkdown } from "@/lib/exports";

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  seedDatabase();
  const { id } = await context.params;
  const bundle = getCompanyBundle(id);

  if (!bundle) {
    return new Response("Company not found", { status: 404 });
  }

  return attachmentResponse(
    exportCompanyResearchPackMarkdown(bundle),
    `${bundle.company.ticker.toLowerCase()}-research-pack.md`,
    "text/markdown"
  );
}
