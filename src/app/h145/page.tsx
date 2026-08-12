import type { Metadata } from "next";
import { H145Viewer } from "@/components/h145/H145Viewer";

export const metadata: Metadata = {
  title: "Airbus H145 | Equity Research OS",
  description: "Interactive Three.js model of the Airbus H145 / BK117 D-3 helicopter."
};

export default function H145Page() {
  return <H145Viewer />;
}
