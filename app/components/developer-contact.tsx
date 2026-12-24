import { Camera, Link2, Mail, Phone, Users } from "lucide-react";

const profiles = [
  { name: "LinkedIn", url: process.env.LINKEDIN_URL, icon: Link2 },
  { name: "Facebook", url: process.env.FACEBOOK_URL, icon: Users },
  { name: "Instagram", url: process.env.INSTAGRAM_URL, icon: Camera },
];

export function DeveloperContact() {
  return <section className="developer-contact">
    <h2>OneDesk <span className="mono">v1.2</span></h2>
    <p>Developed by <strong>Santu Shil</strong></p>
    <p>© {new Date().getFullYear()} OneDesk</p>
    <a href="mailto:santushil.cse.tcea.2027@gmail.com"><Mail size={15} aria-hidden="true"/>santushil.cse.tcea.2027@gmail.com</a>
    <a href="tel:+916033571851"><Phone size={15} aria-hidden="true"/>+91 60335 71851</a>
    <div className="developer-socials" aria-label="Social profiles">
      {profiles.map(({ name, url, icon: Icon }) => url
        ? <a key={name} href={url} target="_blank" rel="noopener noreferrer"><Icon size={15} aria-hidden="true"/>{name}</a>
        : <span key={name} title={name + " profile link has not been added"}><Icon size={15} aria-hidden="true"/>{name}<span className="sr-only"> (link not available)</span></span>)}
    </div>
    <a href="/about">About OneDesk</a><a href="/terms">Terms of Use</a>
  </section>;
}
