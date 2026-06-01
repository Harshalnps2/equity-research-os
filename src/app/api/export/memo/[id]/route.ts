import { getCompany, getMemo, getMemoSourceReferences } from "@/lib/db/repository";
import { seedDatabase } from "@/lib/db/seed";
import { attachmentResponse, exportMemoMarkdown } from "@/lib/exports";

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  seedDatabase();
  const { id } = await context.params;
  const memo = getMemo(id);

  if (!memo) {
    return new Response("Memo not found", { status: 404 });
  }

  const company = getCompany(memo.companyId);
  if (!company) {
    return new Response("Company not found", { status: 404 });
  }

  return attachmentResponse(
    exportMemoMarkdown(company, memo, getMemoSourceReferences(memo.id)),
    `${company.ticker.toLowerCase()}-${memo.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.md`,
    "text/markdown"
  );
}
