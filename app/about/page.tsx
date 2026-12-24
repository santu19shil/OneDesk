import Link from "next/link";

export default function AboutPage() {
  return <main>
    <h1>About OneDesk</h1>
    <p>A browser-based workspace for everyday digital tasks.</p>
    <div className="information-page">
      <section><h2>What you can do</h2>
        <p>Work with PDFs and images, prepare documents, calculate results, and organize tasks. Scholarship and job search pages provide reference listings with links to their sources.</p>
        <Link href="/#tools">Browse the tool directory</Link>
      </section>
      <section><h2>Getting help</h2>
        <p>For feedback or help, email <a href="mailto:santushil.cse.tcea.2027@gmail.com">santushil.cse.tcea.2027@gmail.com</a>.</p>
      </section>
    </div>
  </main>;
}
