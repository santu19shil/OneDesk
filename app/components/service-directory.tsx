"use client";

import Link from "next/link";
import { groups, tools } from "./tool-catalog";
import { QRButton } from "./qr-dialog";

export function ServiceDirectory() {
  return <section className="directory-panel" aria-labelledby="directory-title">
    <h1 id="directory-title">Utility Directory</h1>
    <table className="portal-table">
      <thead><tr><th scope="col">Category</th><th scope="col">Utility &amp; Functional Scope</th><th scope="col">Formats / Specs</th><th scope="col">Action</th></tr></thead>
      <tbody>{tools.map(tool => <tr key={tool.code}>
        <td data-label="Category" className="category-cell">{["File & Image", "Career & Education", "Everyday Utilities"][groups.indexOf(tool.group)]}</td>
        <td data-label="Utility"><strong>{tool.title}</strong><span className="scope">{tool.description}</span></td>
        <td data-label="Formats / Specs" className="mono">{tool.formats.join(" / ")}</td>
        <td data-label="Action">{tool.code === "UTIL-08" ? <QRButton label="Generate QR"/> : <Link className="table-link" href={tool.href}>Open<span className="sr-only"> {tool.title}</span> &rarr;</Link>}</td>
      </tr>)}</tbody>
    </table>
  </section>;
}
