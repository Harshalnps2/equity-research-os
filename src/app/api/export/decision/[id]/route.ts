import { getCompany, getDecisionLog } from "@/lib/db/repository";
import { seedDatabase } from "@/lib/db/seed";
import { attachmentResponse, exportDecisionLogMarkdown } from "@/lib/exports";

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  seedDatabase();
  const { id } = await context.params;
  const decision = getDecisionLog(id);

  if (!decision) {
    return new Response("Decision log not found", { status: 404 });
  }

  const company = getCompany(decision.companyId);
  if (!company) {
    return new Response("Company not found", { status: 404 });
  }

  return attachmentResponse(
    exportDecisionLogMarkdown(company, decision),
    `${company.ticker.toLowerCase()}-decision-log-${decision.date}.md`,
    "text/markdown"
  );
}
