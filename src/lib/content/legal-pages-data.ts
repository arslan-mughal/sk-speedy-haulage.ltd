import type { LegalPage } from "@/domain/entities/legal-page";

/**
 * Seeded into the database on first read (see getLegalPages() in
 * legal-page-repository.ts) and editable from /admin/legal-pages from then
 * on. Placeholder legal copy — not legal advice. Review with a solicitor
 * before relying on this for a real launch, in particular the cookie table
 * (list only the cookies the site actually sets) and the data-retention /
 * third-party-processor details in the privacy policy.
 */
export const DEFAULT_LEGAL_PAGES: LegalPage[] = [
  {
    slug: "privacy-policy",
    title: "Privacy Policy",
    content: `This privacy policy explains how SK Speedy Removals & Haulage ("we", "us", "our") collects, uses, and protects your personal information when you use this website or request a quote.

What we collect
When you submit the contact form or the quote request wizard, we collect the information you provide — typically your name, email address, phone number, moving dates, and property or move details. We also collect standard technical information such as your IP address and browser type for security and spam-prevention purposes.

How we use it
We use this information to respond to your enquiry, prepare and send you a quote, and — where you've agreed — to contact you about your move. We do not sell your personal information to third parties.

Legal basis
We process your information on the basis of your consent (submitting a form) and our legitimate interest in responding to enquiries and providing our removals and haulage services.

How long we keep it
We retain quote requests and contact messages for as long as necessary to respond to your enquiry and for a reasonable period afterwards for our business records, after which they are deleted.

Your rights
Under UK data protection law you have the right to access, correct, or request deletion of your personal information. To exercise these rights, contact us using the details on our Contact page.

Cookies
See our separate Cookie Policy for details on the cookies this site uses.

Changes to this policy
We may update this policy from time to time. The version on this page is always the current one.`,
  },
  {
    slug: "terms-conditions",
    title: "Terms & Conditions",
    content: `These terms and conditions govern your use of this website and any quote request or booking made with SK Speedy Removals & Haulage ("we", "us", "our").

Quotes
Quotes generated through our online quote wizard are estimates based on the information you provide. A final price is confirmed once we've reviewed the full details of your move, and may change if the actual scope of work differs from what was submitted (for example, additional items, restricted access, or a longer distance than stated).

Bookings
A booking is only confirmed once we've agreed final details and dates with you directly — submitting the online form does not itself create a binding contract.

Cancellations
Please contact us as soon as possible if you need to cancel or reschedule. Cancellation terms will be confirmed at the time of booking.

Liability
We take reasonable care in handling your belongings. Any claims for loss or damage should be reported to us promptly, in writing, within a reasonable period after your move. Our full liability terms will be set out in your booking confirmation.

Website use
This website and its content are provided for general information about our services. We try to keep information accurate and up to date but do not guarantee that it is always complete or error-free.

Governing law
These terms are governed by the laws of England and Wales.

Contact
Questions about these terms can be sent to us via our Contact page.`,
  },
  {
    slug: "cookie-policy",
    title: "Cookie Policy",
    content: `This cookie policy explains how SK Speedy Removals & Haulage uses cookies and similar technologies on this website.

What are cookies
Cookies are small text files stored on your device that help websites function and, in some cases, remember your preferences or measure how the site is used.

Cookies we use
Necessary cookies: used to remember your cookie consent choice and to support core site functionality (for example, keeping you signed in to the admin panel). These cannot be switched off, as the site would not function correctly without them.

We do not currently set analytics, advertising, or third-party tracking cookies. If that changes, this page will be updated to list them along with their purpose and duration.

Managing cookies
You can also control or delete cookies through your browser settings at any time. Blocking all cookies may affect how parts of this site work.

Your consent
When you first visit this site, you'll be asked to accept or decline non-essential cookies via the banner shown at the bottom of the page. You can change your mind at any time using the "Cookie preferences" link in the footer.`,
  },
];
