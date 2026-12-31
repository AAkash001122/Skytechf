import Seo from '../components/Seo';
import Section, { SectionHeading } from '../components/Section';
import { site } from '../config/site';

// Keep this in step with what the website really records (analytics/track.js and the backend models).
const parts = [
  ['What you send us', 'The contact form collects your name, email, phone number (optional), project type, budget and message. We use them only to reply to you and to prepare your quote.'],
  ['What the website records about a visit', 'The pages you open, how long you stay, how far you scroll and which contact or project links you click, together with your IP address, device type, browser, operating system, screen size, language, time zone and the website you came from. It helps us see what visitors find useful and keep the site safe.'],
  ['What stays in your browser', 'A random visitor number, your light or dark choice and similar settings are kept in your browser storage. We do not use advertising cookies.'],
  ['How long we keep it', 'Visit records are deleted automatically 90 days after the visit. Messages you send stay until they are no longer needed for your enquiry.'],
  ['Who can see it', 'Only the SkyTech administrator. We do not sell or rent your information. It is stored with the hosting and database services that run this website, and the page fonts are loaded from Google Fonts.'],
  ['Your choices', 'Switch on “Do Not Track” or Global Privacy Control in your browser and your visit is not recorded. You can also ask us to show, correct or delete what we hold about you.'],
];

export default function Privacy() {
  const { email } = site.contact;
  return (
    <>
      <Seo title="Privacy Policy" description="What SkyTech records when you visit or contact us, why, and how long it is kept." path="/privacy" />
      <Section>
        <SectionHeading eyebrow="Privacy" title="Your information, in plain words" text="What this website records, why, and how long it is kept." />
        <div className="mt-10 grid gap-4 md:grid-cols-2">
          {parts.map(([title, text]) => (
            <article key={title} className="rounded-2xl border border-line bg-surface/80 p-6">
              <h3 className="text-lg font-semibold">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{text}</p>
            </article>
          ))}
        </div>
        <p className="mt-8 text-sm text-muted">
          Questions or a deletion request: <a className="text-primary-text underline" href={`mailto:${email}`}>{email}</a>
        </p>
      </Section>
    </>
  );
}
