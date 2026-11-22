import type { Metadata } from 'next';
import { ShieldCheck, Mail } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Community Guidelines | Festora',
  description: 'The standards every Festora organizer and attendee agrees to: real events, respect, safety and honest pricing.',
};

const SUPPORT_EMAIL = 'festora@221blabs.com';

const sections: { title: string; intro: string; points: [string, string][] }[] = [
  {
    title: 'Real and Accurate Events',
    intro: 'Every event listed on Festora must be genuine, confirmed, and truthful in every detail.',
    points: [
      ['Accurate details', 'Dates, start and end times, venue names, addresses, online links and host affiliations must be accurate and verifiable.'],
      ['No deceptive listings', 'Fictional, fraudulent, spam or placeholder events meant to collect attendee data, raise money under false pretences or inflate metrics are prohibited.'],
      ['Timely updates', 'If the schedule, speakers or venue change, organizers must update the listing promptly and notify registered attendees through announcements.'],
    ],
  },
  {
    title: 'Zero Tolerance for Hate, Harassment & Discrimination',
    intro: 'Festora is a respectful platform that celebrates diverse backgrounds and perspectives.',
    points: [
      ['No hate speech', 'Events or materials that attack, demean or promote discrimination based on race, ethnicity, caste, religion, gender, gender identity, sexual orientation, disability, age or nationality are banned.'],
      ['No harassment', 'Stalking, doxxing, intimidation, abusive messages or harassment of attendees, speakers or other organizers leads to immediate removal.'],
      ['No violence or extremism', 'Content promoting violent extremism, hate groups, terrorism or physical harm is prohibited.'],
    ],
  },
  {
    title: 'No Illegal, Unsafe or Adult Content',
    intro: 'Safety is non-negotiable across physical and online gatherings.',
    points: [
      ['Adult content', 'Pornography, sexually explicit performances, nudity, escort services or adult commercial events are forbidden.'],
      ['Illicit substances and dangerous goods', 'Promoting or selling illegal drugs, unapproved medicines, illegal weapons, explosives or hazardous contraband is forbidden.'],
      ['Unlawful activities', 'Unlicensed gambling, piracy, unauthorized commercial activity or anything that breaks local, state or national law is prohibited.'],
    ],
  },
  {
    title: 'Posters, Brands & Intellectual Property',
    intro: 'Organizers must hold the rights, licences or permissions for everything they upload.',
    points: [
      ['Posters and artwork', 'You must own or be licensed to use every banner, logo, photo, illustration and video on your event page.'],
      ['No false endorsements', 'Do not claim sponsorships or partnerships with colleges, brands, artists or organizations without written consent.'],
      ['Takedowns', 'Festora removes infringing content on valid copyright or trademark complaints and penalizes repeat infringers.'],
    ],
  },
  {
    title: 'Honest Pricing, Passes & Refunds',
    intro: 'Attendees deserve complete clarity about what they pay and what happens if plans change.',
    points: [
      ['Transparent pricing', 'Prices, early-bird deadlines, pass limits and fees must be shown truthfully, with no hidden charges or bait-and-switch.'],
      ['Fair discount codes', 'Codes must give the advertised discount and respect the limits and validity the organizer set.'],
      ['Refund integrity', 'If an event is cancelled, postponed or significantly changed, organizers must honour their refund policy promptly. Organizers who abandon events or refuse justified refunds lose payouts and access.'],
    ],
  },
  {
    title: 'Attendee Safety & Well-being',
    intro: 'Organizers have a duty of care toward everyone who attends.',
    points: [
      ['Capacity and crowd control', 'Never sell beyond the safe limit of your venue. Keep emergency exits clear and the venue well ventilated.'],
      ['Medical and security support', 'For larger gatherings, arrange first aid, drinking water and security in advance.'],
      ['Protecting minors', 'Events involving students or minors must follow strict child-safety and safeguarding standards.'],
    ],
  },
  {
    title: 'Enforcement',
    intro: 'We monitor the platform and act quickly on violations.',
    points: [
      ['Event removal', 'Listings that break these guidelines are removed without prior notice.'],
      ['Account suspension', 'Organizers or users who break the rules may be suspended or permanently banned.'],
      ['Financial and legal action', 'For fraud, illegal conduct or malicious ticketing, Festora may freeze funds, reverse payouts and report the matter to the authorities.'],
    ],
  },
];

export default function CommunityGuidelinesPage() {
  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--fg)] font-[family-name:var(--font-josefin)]">
      <div className="container mx-auto px-4 py-16 relative z-10 max-w-4xl">
        <div className="text-center mb-14">
          <ShieldCheck className="w-12 h-12 mx-auto text-[var(--primary)] mb-4" />
          <h1 className="text-4xl md:text-5xl font-bold font-[family-name:var(--font-marcellus)] uppercase tracking-wide">
            Community <span className="text-[var(--primary)]">Guidelines</span>
          </h1>
          <p className="text-lg text-[var(--fg-muted)] max-w-3xl mx-auto mt-6 leading-relaxed">
            Festora brings people together through campus, cultural, professional and community events. To keep every
            experience safe, truthful and respectful, all organizers and attendees agree to these standards. Before
            publishing an event, every organizer confirms it is genuine, accurately described, lawful and welcoming.
          </p>
        </div>

        <div className="space-y-10">
          {sections.map((s) => (
            <section key={s.title} className="bg-[var(--bg-card)] border border-[var(--border-subtle)] p-6 md:p-8">
              <h2 className="text-2xl font-bold font-[family-name:var(--font-marcellus)] uppercase tracking-wide mb-2">{s.title}</h2>
              <p className="text-[var(--fg-muted)] mb-5">{s.intro}</p>
              <ul className="space-y-3">
                {s.points.map(([head, text]) => (
                  <li key={head} className="pl-4 border-l-2 border-[var(--primary)]">
                    <span className="font-semibold text-[var(--fg)]">{head}. </span>
                    <span className="text-[var(--fg-muted)]">{text}</span>
                  </li>
                ))}
              </ul>
            </section>
          ))}

          <section className="bg-[var(--bg-card)] border border-[var(--primary)] p-6 md:p-8">
            <h2 className="text-2xl font-bold font-[family-name:var(--font-marcellus)] uppercase tracking-wide mb-3 flex items-center gap-3">
              <Mail className="w-6 h-6 text-[var(--primary)]" /> Report a Violation
            </h2>
            <p className="text-[var(--fg-muted)] leading-relaxed">
              Seen an event, listing or user breaking these guidelines? Email{' '}
              <a className="text-[var(--primary)] underline" href={`mailto:${SUPPORT_EMAIL}?subject=Report%20a%20violation`}>{SUPPORT_EMAIL}</a>{' '}
              with the event link, what happened and any evidence. We review every report.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
