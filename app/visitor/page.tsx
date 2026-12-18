import type { Metadata } from "next";
import { EntryReady } from "@/components/loading/EntryExperience";
import { VisitorRegisterForm } from "@/components/visitor/VisitorRegisterForm";
import "@/components/visitor/visitor.css";

// Staff-only check-in page: not linked from the site and kept out of search results.
export const metadata: Metadata = {
  title: "Visitor registration",
  robots: { index: false, follow: false },
};

export default function Page() {
  return (
    <div className="home book-page visitor-page">
      <EntryReady />

      <section className="home-meta" data-tone="light" aria-labelledby="visitor-title">
        <div>
          <p className="home-kicker">Front desk</p>
          <h1 id="visitor-title">Visitor registration</h1>
          <p>Record the visitor&apos;s details and photograph their ID. Everything is saved to the visitor log.</p>
        </div>
      </section>

      <section className="book-section" data-tone="light" aria-label="Visitor registration form">
        <VisitorRegisterForm />
      </section>
    </div>
  );
}
