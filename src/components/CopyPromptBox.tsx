"use client";

import { useState } from "react";
import { Check, Copy, ExternalLink } from "lucide-react";

export function CopyPromptBox({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="grid gap-3">
      <textarea readOnly value={text} rows={14} className="font-mono text-xs" />
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={handleCopy}
          className="focus-ring inline-flex items-center gap-2 rounded-md bg-accent px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-accent/90"
        >
          {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
          {copied ? "Copied" : "Copy prompt"}
        </button>
        <a
          href="https://chatgpt.com/"
          target="_blank"
          rel="noreferrer"
          className="focus-ring inline-flex items-center gap-2 rounded-md border border-line bg-white px-3 py-2 text-sm font-semibold text-slate-700 shadow-sm hover:bg-slate-100"
        >
          <ExternalLink className="h-4 w-4" />
          Open ChatGPT
        </a>
      </div>
      <p className="text-xs text-slate-500">
        Uses your existing ChatGPT subscription: copy this prompt, paste it into ChatGPT, and paste the answer back into a
        memo. No API key or extra charge required.
      </p>
    </div>
  );
}
