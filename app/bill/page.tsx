import type { Metadata } from "next";
import { EntryReady } from "@/components/loading/EntryExperience";
import { BillGenerator } from "@/components/bill/BillGenerator";
import "@/components/bill/bill.css";

// Staff-only bill generator: not linked from the site and kept out of search results.
export const metadata: Metadata = {
  title: "Generate bill",
  robots: { index: false, follow: false },
};

export default function Page() {
  return (
    <div className="home book-page bill-page">
      <EntryReady />

      <section className="home-meta" data-tone="light" aria-labelledby="bill-title">
        <div>
          <p className="home-kicker">Front desk</p>
          <h1 id="bill-title">Generate a bill</h1>
          <p>Fill in the stay, calculate from the tariff, adjust any line, then print or save as PDF.</p>
        </div>
      </section>

      <section className="book-section bill-section" data-tone="light" aria-label="Bill generator">
        <BillGenerator />
      </section>
    </div>
  );
}
