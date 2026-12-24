import { Mail, Phone } from "lucide-react";

const profiles = [
  { name: "LinkedIn", url: "https://linkedin.com/in/santu-shil-2005s19" },
  { name: "Facebook", url: "https://facebook.com/santushil19" },
  { name: "Instagram", url: "https://instagram.com/santuuuuu.__" },
];

export function DeveloperContact() {
  return <section className="developer-credit" aria-label="Developer contact">
    <p className="developer-name">Developed by <strong>Santu Shil</strong></p>
    <p className="developer-copyright">© {new Date().getFullYear()} Deskplix</p>
    <div className="developer-details">
      <a href="mailto:santushil.cse.tcea.2027@gmail.com"><Mail size={16} aria-hidden="true"/>santushil.cse.tcea.2027@gmail.com</a>
      <a href="tel:+916033571851"><Phone size={16} aria-hidden="true"/>+91 60335 71851</a>
    </div>
    <nav className="developer-socials" aria-label="Developer social profiles">
      {profiles.map(({ name, url }) => <a key={name} href={url} target="_blank" rel="noopener noreferrer">{name}</a>)}
    </nav>
  </section>;
}
