import { listPrompts } from "@/lib/db/repository";
import { seedDatabase } from "@/lib/db/seed";
import { attachmentResponse, exportPromptsJson } from "@/lib/exports";

export async function GET() {
  seedDatabase();
  return attachmentResponse(exportPromptsJson(listPrompts()), "equity-research-prompts.json", "application/json");
}
