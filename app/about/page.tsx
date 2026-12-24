import Link from "next/link";

export default function AboutPage() {
  return <main>
    <h1>About Deskplix</h1>
    <p>A browser-based workspace for everyday digital tasks.</p>
    <div className="information-page">
      <section><h2>What you can do</h2>
        <p>Edit PDFs and photos, scan documents, prepare print sheets, calculate costs and ages, and organize tasks. For help completing applications, use the WhatsApp assistance option on the homepage.</p>
        <Link href="/#tools">Browse the tool directory</Link>
      </section>
      <section><h2>Getting help</h2>
        <p>For feedback or help, email <a href="mailto:santushil.cse.tcea.2027@gmail.com">santushil.cse.tcea.2027@gmail.com</a>.</p>
      </section>
    </div>
  </main>;
}
