import type { Metadata } from 'next';
import { Trash2, Smartphone, Mail, CheckCircle, Archive } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Delete your account | Festora',
  description: 'How to delete your Festora account and personal data, what is deleted, and what is kept.',
};

const SUPPORT_EMAIL = 'festora@221blabs.com';

export default function DeleteAccountPage() {
  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--fg)] font-[family-name:var(--font-josefin)]">
      <div className="container mx-auto px-4 py-16 relative z-10 max-w-4xl">
        <div className="text-center mb-14">
          <Trash2 className="w-12 h-12 mx-auto text-[var(--primary)] mb-4" />
          <h1 className="text-4xl md:text-5xl font-bold font-[family-name:var(--font-marcellus)] uppercase tracking-wide">
            Delete your <span className="text-[var(--primary)]">Festora</span> account
          </h1>
          <p className="text-lg text-[var(--fg-muted)] max-w-3xl mx-auto mt-6">
            Festora is published by 221B Labs. You can delete your account and personal data at any time.
          </p>
        </div>

        <div className="space-y-8">
          <section className="bg-[var(--bg-card)] border border-[var(--primary)] p-6 md:p-8">
            <h2 className="text-2xl font-bold font-[family-name:var(--font-marcellus)] uppercase tracking-wide mb-4 flex items-center gap-3">
              <Smartphone className="w-6 h-6 text-[var(--primary)]" /> In the app (fastest)
            </h2>
            <ol className="list-decimal pl-6 space-y-2 text-[var(--fg-muted)]">
              <li>Open the <strong className="text-[var(--fg)]">Festora</strong> app and sign in.</li>
              <li>Go to <strong className="text-[var(--fg)]">Profile</strong>.</li>
              <li>Under <strong className="text-[var(--fg)]">Account</strong>, tap <strong className="text-[var(--fg)]">Delete my account</strong>.</li>
              <li>Confirm. Your account is deleted immediately.</li>
            </ol>
          </section>

          <section className="bg-[var(--bg-card)] border border-[var(--border-subtle)] p-6 md:p-8">
            <h2 className="text-2xl font-bold font-[family-name:var(--font-marcellus)] uppercase tracking-wide mb-4 flex items-center gap-3">
              <Mail className="w-6 h-6 text-[var(--primary)]" /> Can&apos;t use the app?
            </h2>
            <p className="text-[var(--fg-muted)] leading-relaxed">
              Email{' '}
              <a className="text-[var(--primary)] underline" href={`mailto:${SUPPORT_EMAIL}?subject=Delete%20my%20Festora%20account`}>{SUPPORT_EMAIL}</a>{' '}
              from the email address on your Festora account with the subject{' '}
              <strong className="text-[var(--fg)]">&quot;Delete my Festora account&quot;</strong>. We confirm it&apos;s you and
              delete the account within <strong className="text-[var(--fg)]">7 days</strong>.
            </p>
          </section>

          <section className="bg-[var(--bg-card)] border border-[var(--border-subtle)] p-6 md:p-8">
            <h2 className="text-2xl font-bold font-[family-name:var(--font-marcellus)] uppercase tracking-wide mb-4 flex items-center gap-3">
              <CheckCircle className="w-6 h-6 text-[var(--primary)]" /> What is deleted
            </h2>
            <ul className="list-disc pl-6 space-y-2 text-[var(--fg-muted)]">
              <li>Your sign-in account (email, password and linked Google sign-in).</li>
              <li>Your profile: name, phone number, avatar and preferences.</li>
              <li>Your list of registered events and notification settings.</li>
              <li>Your email address and phone number on every ticket and order linked to you.</li>
            </ul>
          </section>

          <section className="bg-[var(--bg-card)] border border-[var(--border-subtle)] p-6 md:p-8">
            <h2 className="text-2xl font-bold font-[family-name:var(--font-marcellus)] uppercase tracking-wide mb-4 flex items-center gap-3">
              <Archive className="w-6 h-6 text-[var(--primary)]" /> What is kept, and why
            </h2>
            <ul className="list-disc pl-6 space-y-2 text-[var(--fg-muted)]">
              <li>
                <strong className="text-[var(--fg)]">Ticket and order records without your contact details</strong> (name on the
                ticket, event, amount paid, check-in status). Organizers need them for attendance and payment reconciliation, and
                Indian tax and accounting rules require transaction records to be kept for up to 8 years.
              </li>
              <li><strong className="text-[var(--fg)]">Events you organized</strong> stay visible to registered attendees until you delete them from the organizer dashboard.</li>
              <li>Card and UPI details are held by our payment partner <strong className="text-[var(--fg)]">Razorpay</strong>; Festora never stores them.</li>
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}
