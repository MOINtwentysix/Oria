export interface LegalSection {
  heading: string;
  paragraphs?: string[];
  bullets?: string[];
  footerParagraphs?: string[];
}

export interface LegalDocument {
  title: string;
  subtitle: string;
  lastUpdated: string;
  intro: string[];
  sections: LegalSection[];
}

export const PRIVACY_POLICY: LegalDocument = {
  title: 'Privacy Policy',
  subtitle: 'Oria Account',
  lastUpdated: 'December 28, 2026',
  intro: [
    'This Privacy Policy explains how Eymen Er (M26 Group) (“we,” “us,” or “our”) processes personal data in connection with Oria Account (https://clerk.oria.moin26.dev), our central authentication and identity service powered by Clerk.',
    'We process personal data in compliance with the EU General Data Protection Regulation (GDPR / DSGVO) and applicable German law (BDSG, TDDDG).',
  ],
  sections: [
    {
      heading: '1. Data Controller',
      paragraphs: [
        'Eymen Er (M26 Group)',
        'Email: hello@moin26.dev',
      ],
    },
    {
      heading: '2. Data Processed by Oria Account',
      paragraphs: [
        'When you register, sign in, or authenticate via OAuth 2.0 with PKCE (S256), the Account Service processes:',
      ],
      bullets: [
        'Account Identifiers: Unique user ID (sub / user_id), username (preferred_username), display name (name, given_name, family_name).',
        'Contact Data: Email address and email verification status.',
        'Profile Image: Optional profile picture URL (picture).',
        'Authentication & Security Metadata: Session tokens, OAuth authorization codes, PKCE challenges, redirect URIs (e.g., oria://oauth/callback or app web callbacks), timestamps, IP address, browser/device type, and security/audit logs used to prevent fraud and abuse.',
        'Third-Party Sign-In Metadata (if social login providers are enabled in Clerk): Provider identifier and the basic profile fields shared by that provider.',
      ],
    },
    {
      heading: '3. Purpose & Legal Basis',
      bullets: [
        'Account creation, authentication, and OAuth sign-in to Connected Apps: Art. 6(1)(b) GDPR (performance of a contract).',
        'Security, abuse prevention, fraud protection, and rate limiting: Art. 6(1)(f) GDPR (legitimate interest in operating a secure identity service).',
        'Strictly necessary session cookies/storage: § 25(2) No. 2 TDDDG (required to keep you authenticated during login and active sessions).',
      ],
      footerParagraphs: [
        'Oria Account does not use advertising cookies, marketing trackers, or sell your personal data.',
      ],
    },
    {
      heading: '4. Data Sharing with Connected Apps',
      paragraphs: [
        'When you authorize a Connected App via OAuth 2.0, Oria Account shares only the claims permitted by the requested scopes:',
      ],
      bullets: [
        'profile: user ID, username, display name, optional profile picture.',
        'email: email address.',
      ],
      footerParagraphs: [
        'Each Connected App stores and processes that received data under its own Privacy Policy (for Oria, see https://app.oria.moin26.dev/privacy).',
      ],
    },
    {
      heading: '5. Identity Infrastructure & International Transfers',
      paragraphs: [
        'Oria Account uses Clerk (clerk.com) as its authentication processor to host login flows, manage user identities, issue OAuth tokens, and secure sessions.',
        'Clerk and its sub-processors may process personal data outside the European Economic Area (EEA), including in the United States. Where applicable, transfers are safeguarded by adequacy decisions (such as the EU-U.S. Data Privacy Framework) and/or EU Standard Contractual Clauses (SCCs) under Art. 46 GDPR.',
      ],
    },
    {
      heading: '6. Data Retention',
      bullets: [
        'Account & Profile Data: Stored while your Oria Account remains active and deleted promptly upon account deletion request (subject to brief backup/legal retention periods where required by law).',
        'OAuth Codes & PKCE State: Short-lived and invalidated/deleted immediately after token exchange or expiration.',
        'Security & Audit Logs: Retained temporarily by Clerk and our infrastructure for security monitoring, debugging, and abuse prevention.',
      ],
    },
    {
      heading: '7. Security',
      paragraphs: [
        'Oria Account uses HTTPS/TLS encryption, OAuth 2.0 Authorization Code flow with PKCE (S256), CSRF state verification, and managed authentication safeguards provided by Clerk.',
      ],
    },
    {
      heading: '8. Children’s Privacy',
      paragraphs: [
        'Oria Account is not intended for children under 13 years of age. We do not knowingly collect personal data from children under 13. Where applicable law requires a higher age for valid consent (for example, age 16 in Germany under Art. 8 GDPR), users below that age must obtain parental or legal guardian consent before registering or authorizing data sharing.',
        'If you believe a child under 13 (or without required parental consent) has created an Oria Account, please contact hello@moin26.dev so we can promptly delete the account and data.',
      ],
    },
    {
      heading: '9. Your Rights (GDPR / DSGVO)',
      paragraphs: ['You have the right to:'],
      bullets: [
        'Access (Art. 15), Rectification (Art. 16), Erasure (Art. 17), Restriction (Art. 18), Data Portability (Art. 20), and Objection (Art. 21).',
        'Withdraw consent at any time (Art. 7(3)).',
        'Lodge a complaint with a supervisory authority (Art. 77), such as Die Landesbeauftragte für Datenschutz und Informationsfreiheit der Freien Hansestadt Bremen.',
      ],
      footerParagraphs: [
        'Contact hello@moin26.dev to exercise your rights or delete your Oria Account.',
      ],
    },
    {
      heading: '10. Changes & Contact',
      paragraphs: [
        'We may update this Privacy Policy as Oria Account evolves (for example, if we add passkeys, MFA, or new sign-in methods). The latest version is indicated by the “Last Updated” date above.',
        'Contact:',
        'Eymen Er (M26 Group)',
        'Email: hello@moin26.dev',
      ],
    },
  ],
};

export const TERMS_OF_SERVICE: LegalDocument = {
  title: 'Terms of Service',
  subtitle: 'Oria Account',
  lastUpdated: 'December 28, 2026',
  intro: [
    'These Terms of Service (“Terms”) govern your creation and use of an Oria Account hosted at https://clerk.oria.moin26.dev (the “Account Service”), operated by Eymen Er (M26 Group) (“we,” “us,” or “our”). Your Oria Account provides single sign-on authentication (OAuth 2.0) for Oria and any authorized apps or services operated by Eymen Er (M26 Group) (“Connected Apps”).',
    'By creating or using an Oria Account, you agree to these Terms.',
  ],
  sections: [
    {
      heading: '1. Eligibility',
      paragraphs: [
        'You must be at least 13 years old to create an Oria Account.',
        'If you are between 13 and the age of majority in your country (e.g., 18 in Germany), you may only create and use an Oria Account with the permission and supervision of a parent or legal guardian, who agrees to these Terms on your behalf.',
      ],
    },
    {
      heading: '2. Account Credentials & Security',
      paragraphs: [
        'You agree to provide accurate, current information (such as a valid email address) and to keep it up to date.',
        'You are responsible for maintaining the confidentiality of your login credentials and for all activity performed through your Oria Account.',
        'Notify us promptly at hello@moin26.dev if you suspect unauthorized access or misuse of your account.',
      ],
    },
    {
      heading: '3. OAuth Access & Connected Apps',
      paragraphs: [
        'When you sign in to a Connected App (such as Oria) using Oria Account, you authorize the Account Service to share basic identity information within the requested OAuth scopes (currently profile and email).',
        'Use of each Connected App is also governed by that app’s own Terms of Service and Privacy Policy.',
      ],
    },
    {
      heading: '4. Acceptable Use',
      paragraphs: ['You agree not to:'],
      bullets: [
        'Create fraudulent, impersonated, or automated/bot accounts.',
        'Share, sell, or transfer your account access to third parties.',
        'Attempt to bypass OAuth/PKCE security checks, exploit authentication endpoints, or disrupt the Account Service.',
        'Use your Oria Account for unlawful, abusive, or harmful activities.',
      ],
    },
    {
      heading: '5. Suspension & Deletion',
      paragraphs: [
        'You may stop using your Oria Account at any time or request deletion by emailing hello@moin26.dev.',
        'Deleting your Oria Account disables sign-in across Connected Apps and initiates deletion of account data in accordance with the Oria Account Privacy Policy.',
        'We may suspend or terminate accounts that violate these Terms, pose a security risk, or are used fraudulently.',
      ],
    },
    {
      heading: '6. Availability & Disclaimer',
      paragraphs: [
        'The Account Service is provided “as is” and “as available.” Authentication infrastructure is powered by Clerk; we may perform maintenance, security updates, or changes to login flows as needed.',
      ],
    },
    {
      heading: '7. Limitation of Liability',
      paragraphs: [
        'We are fully liable for intent, gross negligence, injury to life, body, or health, and mandatory statutory liability.',
        'For slight negligence, we are liable only for breaches of essential contractual obligations, limited to foreseeable, typical damage.',
        'Mandatory consumer protection rights under applicable law remain unaffected.',
      ],
    },
    {
      heading: '8. Changes, Governing Law & Contact',
      paragraphs: [
        'We may update these Terms from time to time and update the date above. These Terms are governed by the laws of the Federal Republic of Germany (excluding conflict-of-law rules and the CISG); mandatory EU consumer rights remain unaffected.',
        'Operator:',
        'Eymen Er (M26 Group)',
        'Email: hello@moin26.dev',
      ],
    },
  ],
};
