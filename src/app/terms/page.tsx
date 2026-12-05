import type { Metadata } from "next";
import { APP_NAME } from "@/lib/constants";
import { absoluteUrl } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: "Terms and conditions for using uByte.",
  alternates: { canonical: absoluteUrl("/terms") },
  openGraph: {
    siteName: APP_NAME,
    locale: "en_US",
    type: "website",
    url: absoluteUrl("/terms"),
    title: `Terms of Service | ${APP_NAME}`,
    description: "Terms and conditions for using uByte.",
    images: [{ url: absoluteUrl("/api/og?title=Terms+of+Service&description=Legal+terms+for+using+uByte"), width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: `Terms of Service | ${APP_NAME}`,
    description: "Terms and conditions for using uByte.",
    images: [absoluteUrl("/api/og?title=Terms+of+Service&description=Legal+terms+for+using+uByte")],
  },
};

const UPDATED = "5 December 2026";

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mb-10">
      <h2 className="mb-3 text-xl font-bold text-zinc-900 dark:text-zinc-100">{title}</h2>
      <div className="space-y-3 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">{children}</div>
    </section>
  );
}

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl px-6 py-16">
      <h1 className="mb-2 text-3xl font-bold text-zinc-900 dark:text-zinc-100">Terms of Service</h1>
      <p className="mb-12 text-sm text-zinc-400">Last updated: {UPDATED}</p>

      <Section title="Acceptance">
        <p>By using uByte (&ldquo;the Service&rdquo;) you agree to these Terms. If you do not agree, do not use the Service. We may update these Terms at any time; continued use constitutes acceptance of any changes.</p>
      </Section>

      <Section title="Age Requirement">
        <p>You must be at least <strong>13 years old</strong> to create an account. By registering, you confirm that you meet this requirement. We reserve the right to terminate accounts that violate this rule.</p>
      </Section>

      <Section title="Your Account">
        <p>One account per person. You sign in with your Google account and are responsible for keeping that Google account secure and for all activity under your uByte account. Notify us immediately if you suspect unauthorised access.</p>
        <p>You may not create accounts for others, use bots to create accounts, or share your account.</p>
      </Section>

      <Section title="Free Service">
        <p>uByte is free. All tutorials, lesson content, saved progress, and other features are available to every user at no cost. There are no paid plans, subscriptions, or in-app purchases, and we do not collect payment information.</p>
        <p>To keep the Service fast and affordable to run, some features (such as the AI tutor and code execution) are subject to reasonable usage limits that apply equally to all users.</p>
      </Section>

      <Section title="Acceptable Use">
        <p>You agree not to:</p>
        <ul className="list-disc pl-5 space-y-1">
          <li>Attempt to bypass, exploit, or disrupt the platform or its security</li>
          <li>Abuse the code execution service (e.g. mining, denial-of-service attacks, network scanning)</li>
          <li>Use the Service to harass, spam, or harm others</li>
          <li>Scrape the Service in a manner that degrades performance for other users</li>
          <li>Impersonate another person or entity</li>
          <li>Use the Service for any unlawful purpose</li>
        </ul>
        <p>We reserve the right to suspend or terminate accounts that violate these rules without notice.</p>
      </Section>

      <Section title="Code Execution">
        <p>Interactive tutorial steps send your code to third-party execution services (Judge0 for Python, JavaScript, Java, C++, and Rust; Go Playground for Go) for compilation and execution. Do not submit secret keys, passwords, or personal information in code you run.</p>
        <p>Using the code execution service to attempt denial-of-service attacks, cryptocurrency mining, or network intrusion is strictly prohibited and may result in immediate account termination.</p>
      </Section>

      <Section title="Playground Snippets">
        <p>When you click &ldquo;Share&rdquo; in the Playground, your code is stored on our servers and assigned a public share link. Anyone with the link can view your snippet. Do not share code containing secrets, personal data, or malicious content.</p>
        <p>You retain ownership of code you write. By sharing a snippet you grant us a non-exclusive licence to store and serve it. We may delete snippets that violate these Terms or after extended periods of inactivity.</p>
      </Section>

      <Section title="Automated Code Feedback">
        <p>Signed-in users may ask the in-lesson AI tutor questions; its replies are generated with third-party AI services. Those responses are informational and may contain errors. We are not liable for actions taken based on automated feedback.</p>
      </Section>

      <Section title="Leaderboard and Public Profile Data">
        <p>Your display name, XP points, and learning progress are visible on your public profile and the Leaderboard. By using the Service you consent to this display. You can change your display name from your profile settings at any time.</p>
      </Section>

      <Section title="Tutorial Content">
        <p>All tutorial text, step instructions, and code examples on uByte are our original content and are protected by copyright. You may use the code examples in your own projects under the MIT licence. You may not reproduce tutorial text for commercial purposes without written permission.</p>
      </Section>

      <Section title="Disclaimer of Warranties">
        <p>uByte is provided &ldquo;as is&rdquo; without warranty of any kind, express or implied. We do not guarantee that:</p>
        <ul className="list-disc pl-5 space-y-1">
          <li>The Service will be available at all times</li>
          <li>Tutorial content is free of errors</li>
          <li>Completing tutorials will result in employment or specific skill outcomes</li>
        </ul>
      </Section>

      <Section title="Limitation of Liability">
        <p>To the maximum extent permitted by law, uByte and its operators shall not be liable for any indirect, incidental, special, or consequential damages arising from your use of the Service, including but not limited to loss of data, lost profits, or business interruption.</p>
      </Section>

      <Section title="Termination">
        <p>You may delete your account at any time from Profile → Settings. We may suspend or terminate your account for violations of these Terms. Upon termination, your data is deleted as described in our Privacy Policy.</p>
      </Section>

      <Section title="Governing Law">
        <p>These Terms are governed by the laws of the State of Delaware, United States, without regard to its conflict-of-law provisions. Any disputes arising from these Terms or the Service shall first be resolved through good-faith negotiation. If unresolved within 30 days, disputes shall be submitted to binding arbitration under the rules of the American Arbitration Association. Nothing in this section limits your statutory rights under applicable consumer protection law.</p>
        <p>If you have a complaint, contact us at <a href="mailto:support@ubyte.dev" className="text-indigo-600 hover:underline">support@ubyte.dev</a>.</p>
      </Section>
    </div>
  );
}
