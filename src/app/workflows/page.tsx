import Link from "next/link";
import { ArrowRight, Calculator } from "lucide-react";
import { PageHeader, Panel } from "@/components/ui";
import { workflowDefinitions } from "@/lib/workflows";

export default async function WorkflowsPage() {
  return (
    <div className="space-y-5">
      <PageHeader
        title="Research Workflows"
        description="Repeatable memo structures for snapshot, deep dive, earnings, red-team critique, monitoring, and valuation."
      />

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {workflowDefinitions.map((workflow) => (
          <Panel key={workflow.slug} title={workflow.name} description={workflow.description}>
            <div className="flex items-center justify-between gap-4">
              <p className="text-sm text-slate-600">{workflow.sections.length} output sections</p>
              <Link
                className="focus-ring inline-flex items-center gap-2 rounded-md border border-line px-3 py-2 text-sm font-semibold hover:bg-slate-100"
                href={`/workflows/${workflow.slug}`}
              >
                Open
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </Panel>
        ))}
        <Panel title="Valuation Builder" description="Manual DCF and exit multiple scenario calculator.">
          <div className="flex items-center justify-between gap-4">
            <p className="text-sm text-slate-600">Base, bull, bear, sensitivity</p>
            <Link
              className="focus-ring inline-flex items-center gap-2 rounded-md border border-line px-3 py-2 text-sm font-semibold hover:bg-slate-100"
              href="/workflows/valuation"
            >
              <Calculator className="h-4 w-4" />
              Open
            </Link>
          </div>
        </Panel>
      </div>
    </div>
  );
}
