import { FileDown, Plus, Save } from "lucide-react";
import { createPromptAction, updatePromptAction } from "@/lib/actions";
import { listPrompts } from "@/lib/db/repository";
import { seedDatabase } from "@/lib/db/seed";
import { Field, PageHeader, Panel, SecondaryLink, SubmitButton, TextArea, TextInput } from "@/components/ui";

export default async function PromptsPage({
  searchParams
}: {
  searchParams: Promise<{ q?: string; category?: string }>;
}) {
  seedDatabase();
  const params = await searchParams;
  const prompts = listPrompts({ query: params.q, category: params.category });
  const categories = Array.from(new Set(listPrompts().map((prompt) => prompt.category))).sort();

  return (
    <div className="space-y-5">
      <PageHeader
        title="Prompt Library"
        description="Reusable templates with explicit variables for repeatable research workflows."
        action={
          <SecondaryLink href="/api/export/prompts">
            <span className="inline-flex items-center gap-2">
              <FileDown className="h-4 w-4" />
              Export JSON
            </span>
          </SecondaryLink>
        }
      />

      <Panel title="Search and Filters">
        <form className="grid gap-3 md:grid-cols-[1fr_220px_auto]" action="/prompts">
          <TextInput name="q" placeholder="Search prompts" defaultValue={params.q ?? ""} />
          <select name="category" defaultValue={params.category ?? ""}>
            <option value="">All categories</option>
            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
          <button className="focus-ring rounded-md border border-line bg-white px-3 py-2 text-sm font-semibold hover:bg-slate-100">
            Filter
          </button>
        </form>
      </Panel>

      <div className="grid gap-5 xl:grid-cols-[1fr_0.72fr]">
        <div className="space-y-4">
          {prompts.map((prompt) => (
            <Panel key={prompt.id} title={prompt.name} description={`${prompt.category} / ${prompt.description}`}>
              <form action={updatePromptAction} className="grid gap-3">
                <input type="hidden" name="id" value={prompt.id} />
                <div className="grid gap-3 md:grid-cols-2">
                  <Field label="Name">
                    <TextInput name="name" defaultValue={prompt.name} />
                  </Field>
                  <Field label="Category">
                    <TextInput name="category" defaultValue={prompt.category} />
                  </Field>
                </div>
                <Field label="Description">
                  <TextInput name="description" defaultValue={prompt.description} />
                </Field>
                <Field label="Variables JSON">
                  <TextInput name="variables" defaultValue={prompt.variables} />
                </Field>
                <Field label="Template body">
                  <TextArea name="templateBody" defaultValue={prompt.templateBody} rows={12} />
                </Field>
                <SubmitButton>
                  <span className="inline-flex items-center gap-2">
                    <Save className="h-4 w-4" />
                    Save prompt
                  </span>
                </SubmitButton>
              </form>
            </Panel>
          ))}
        </div>

        <Panel title="Add Prompt">
          <form action={createPromptAction} className="grid gap-3">
            <Field label="Name">
              <TextInput name="name" required />
            </Field>
            <Field label="Category">
              <TextInput name="category" defaultValue="Custom" />
            </Field>
            <Field label="Description">
              <TextInput name="description" />
            </Field>
            <Field label="Variables JSON">
              <TextInput name="variables" defaultValue="[]" />
            </Field>
            <Field label="Template body">
              <TextArea name="templateBody" rows={14} required />
            </Field>
            <SubmitButton>
              <span className="inline-flex items-center gap-2">
                <Plus className="h-4 w-4" />
                Add prompt
              </span>
            </SubmitButton>
          </form>
        </Panel>
      </div>
    </div>
  );
}
