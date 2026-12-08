import type { Metadata } from "next";
import Link from "next/link";
import { ContactLine, LegalPage, Section } from "@/components/legal/LegalPage";

export const metadata: Metadata = {
  title: "Terms of Service — StudyHub",
  description: "The rules for using StudyHub: your account, acceptable use, community guidelines, your content, AI features and our responsibilities.",
};

const TOC: [string, string][] = [
  ["agreement", "1. The agreement"],
  ["eligibility", "2. Who can use StudyHub"],
  ["account", "3. Your account"],
  ["acceptable-use", "4. Acceptable use"],
  ["community", "5. Community guidelines"],
  ["code", "6. Running code"],
  ["your-content", "7. Your content"],
  ["our-content", "8. Our content and licences"],
  ["ai", "9. AI features"],
  ["results", "10. No guarantee of results"],
  ["service", "11. The service and changes"],
  ["third-party", "12. Third-party links and services"],
  ["copyright", "13. Copyright complaints"],
  ["disclaimers", "14. Disclaimers"],
  ["liability", "15. Limitation of liability"],
  ["indemnity", "16. Indemnity"],
  ["termination", "17. Suspension and termination"],
  ["law", "18. Governing law and disputes"],
  ["general", "19. General"],
  ["contact", "20. Contact"],
];

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms of Service"
      toc={TOC}
      intro={
        <p>
          These terms are the agreement between you and StudyHub when you use the StudyHub website and app. Please read them carefully. By
          creating an account or using StudyHub, you agree to these terms and to our <Link href="/privacy">Privacy Policy</Link>. If you
          don&apos;t agree, please don&apos;t use the service.
        </p>
      }
      summary={[
        <>StudyHub is a free study aid. It can&apos;t guarantee that you&apos;ll pass a test or get a job.</>,
        <>You own your code, notes and resume. We use them only to run StudyHub for you.</>,
        <>Be respectful in the community. No harassment, spam, cheating help or leaked exam questions.</>,
        <>Don&apos;t abuse the code sandbox, scrape the site or try to break its security.</>,
        <>AI answers can be wrong. Check anything important before you rely on it.</>,
      ]}
    >
      <Section id="agreement" title="1. The agreement">
        <p>
          &ldquo;StudyHub&rdquo;, &ldquo;we&rdquo; and &ldquo;us&rdquo; mean the team that runs StudyHub. &ldquo;You&rdquo; means the person
          using it. These terms, the <Link href="/privacy">Privacy Policy</Link> and any rules shown inside a feature (for example on a mock
          test) together form the whole agreement between us.
        </p>
      </Section>

      <Section id="eligibility" title="2. Who can use StudyHub">
        <ul>
          <li>You must be at least 13 years old.</li>
          <li>
            If you&apos;re under 18, or under the age of majority where you live, you may use StudyHub only with your parent or guardian&apos;s
            permission, and they agree to these terms on your behalf.
          </li>
          <li>You may not use StudyHub if we have closed your account before for breaking these terms, or if the law forbids it.</li>
        </ul>
      </Section>

      <Section id="account" title="3. Your account">
        <ul>
          <li>Give accurate information when you sign up and keep it up to date.</li>
          <li>Keep your password secret. You&apos;re responsible for everything done under your account.</li>
          <li>One person per account. Don&apos;t share, sell or transfer your account, or create one for someone else.</li>
          <li>
            If you think someone else has used your account, change your password, use{" "}
            <Link href="/settings?tab=account">Settings → Account → Sign out of all devices</Link>, and tell us through <ContactLine />.
          </li>
          <li>
            You can delete your account at any time from <Link href="/settings?tab=data">Settings → Your data</Link>.
          </li>
        </ul>
      </Section>

      <Section id="acceptable-use" title="4. Acceptable use">
        <p>Use StudyHub to learn and to prepare for placements and interviews. You agree not to:</p>
        <ul>
          <li>break any law, or infringe anyone else&apos;s rights, including copyright, privacy and trade secrets;</li>
          <li>probe, scan or test our security, or get around rate limits, sign-in or access controls, without our written permission;</li>
          <li>scrape, crawl or bulk-download content, or access StudyHub with bots or scripts other than an ordinary browser;</li>
          <li>copy, resell, republish or build a competing product from StudyHub&apos;s lessons, problems, test cases or other content;</li>
          <li>upload viruses or malicious files, or interfere with the service or other users&apos; use of it;</li>
          <li>pretend to be another person or organisation, or misrepresent your connection with a company;</li>
          <li>use StudyHub to cheat in a live exam, online assessment or interview, or to help others cheat.</li>
        </ul>
      </Section>

      <Section id="community" title="5. Community guidelines">
        <p>The community works when people help each other. When you post, comment or write a study log:</p>
        <ul>
          <li>Be respectful. No harassment, bullying, hate speech, threats or sexual content.</li>
          <li>No spam, self-promotion schemes, referral farming, or misleading links.</li>
          <li>
            Don&apos;t share questions from live or confidential assessments, content covered by a non-disclosure agreement, or leaked papers.
          </li>
          <li>Don&apos;t post other people&apos;s personal information, such as phone numbers, emails or documents.</li>
          <li>Share experiences honestly. Don&apos;t post fake interview experiences or fake offers.</li>
        </ul>
        <p>
          Use the <strong>Report</strong> option on a post or reply to flag content that breaks these guidelines. Our moderators may remove
          content, limit features or suspend accounts. We aren&apos;t required to monitor everything posted, and posts reflect the views of the
          people who wrote them, not StudyHub.
        </p>
      </Section>

      <Section id="code" title="6. Running code">
        <ul>
          <li>Code you run on practice problems and in the playground executes in a sandbox with limits on time, memory and output.</li>
          <li>
            Don&apos;t submit code designed to escape the sandbox, attack other systems, mine cryptocurrency, send network traffic or use
            excessive resources.
          </li>
          <li>
            Hidden test cases and grading logic are part of our content. Don&apos;t try to extract them, or share them so others can game the
            results.
          </li>
          <li>Results and timings are for practice. They may differ from those of real judges or company platforms.</li>
        </ul>
      </Section>

      <Section id="your-content" title="7. Your content">
        <p>
          You own what you create on StudyHub: your code, notes, resumes, study logs and posts. To run the service you give us a limited,
          worldwide, non-exclusive, royalty-free licence to store, copy, process and display that content, only as needed to provide StudyHub
          (for example to run your code, sync your progress, analyse your resume or show your post to other users).
        </p>
        <ul>
          <li>For private content, this licence ends when you delete the content or your account.</li>
          <li>
            For community posts and comments, it lasts while they&apos;re on StudyHub. Copies other people have already seen or quoted may
            remain.
          </li>
        </ul>
        <p>
          Only upload content you have the right to share. If you send us feedback or suggestions, we may use them to improve StudyHub without
          owing you anything.
        </p>
      </Section>

      <Section id="our-content" title="8. Our content and licences">
        <p>
          Lessons, problems, test cases, roadmaps, company guides, templates, labs, the design and the software belong to StudyHub or its
          licensors. We give you a personal, non-transferable licence to use them for your own preparation while you have an account.
        </p>
        <p>
          Some practice problems and statements are adapted from openly licensed sources, such as Exercism (MIT License). Those parts stay under
          their original licences, and we credit the source on the problem. Company names and logos belong to their owners. StudyHub isn&apos;t
          affiliated with or endorsed by the companies it covers.
        </p>
      </Section>

      <Section id="ai" title="9. AI features">
        <ul>
          <li>
            Ask StudyHub, hints, error explanations and the resume tools use an AI model. Their answers can be wrong, incomplete or out of date.
            Check anything important before you rely on it.
          </li>
          <li>
            What you send to these features is processed as described in the <Link href="/privacy#ai">Privacy Policy</Link>. Don&apos;t send
            confidential information.
          </li>
          <li>
            Resume feedback is a suggestion. It doesn&apos;t guarantee how any employer or applicant tracking system will judge your resume.
          </li>
          <li>You&apos;re responsible for how you use AI output, including making sure work you submit elsewhere is your own.</li>
          <li>We may limit how often you can use AI features so they stay available for everyone.</li>
        </ul>
      </Section>

      <Section id="results" title="10. No guarantee of results">
        <p>
          StudyHub is a study aid. We don&apos;t guarantee that you&apos;ll pass any test or interview, or get any placement, job or offer.
          Company information (hiring rounds, topics, eligibility, packages) is compiled from public sources and candidate reports and can be
          out of date. Always check the official listing.
        </p>
      </Section>

      <Section id="service" title="11. The service and changes">
        <ul>
          <li>StudyHub is currently free to use.</li>
          <li>
            We work to keep StudyHub available, but it may sometimes be down for maintenance or for reasons beyond our control. We don&apos;t
            promise any particular uptime.
          </li>
          <li>
            We may add, change or remove features, lessons or problems. If we remove something significant that you rely on, we&apos;ll try to
            tell you first.
          </li>
          <li>
            If we ever introduce paid plans, we&apos;ll show the price and terms before you pay anything. Features you already have won&apos;t
            silently become paid.
          </li>
        </ul>
      </Section>

      <Section id="third-party" title="12. Third-party links and services">
        <p>
          StudyHub links to outside websites such as company career pages, documentation, videos and problem sources, and relies on services
          such as Google sign-in. We don&apos;t control those sites and aren&apos;t responsible for their content, availability or privacy
          practices. Your use of them is governed by their own terms.
        </p>
      </Section>

      <Section id="copyright" title="13. Copyright complaints">
        <p>
          If you believe content on StudyHub infringes your copyright, email <ContactLine /> with &ldquo;Copyright&rdquo; in the subject.
          Include:
        </p>
        <ul>
          <li>the work you believe is infringed;</li>
          <li>the link to the content on StudyHub;</li>
          <li>your contact details;</li>
          <li>a statement that you have a good-faith belief the use isn&apos;t authorised;</li>
          <li>a statement that your notice is accurate and that you&apos;re the owner or are authorised to act for them.</li>
        </ul>
        <p>We&apos;ll review it, remove infringing content where appropriate, and may close accounts that repeatedly infringe.</p>
      </Section>

      <Section id="disclaimers" title="14. Disclaimers">
        <p>
          StudyHub is provided &ldquo;as is&rdquo; and &ldquo;as available&rdquo;. To the extent the law allows, we disclaim all warranties,
          express or implied, including merchantability, fitness for a particular purpose, accuracy and non-infringement. We don&apos;t promise
          that StudyHub will be error-free or uninterrupted, or that content (including AI output and company data) is complete or current.
        </p>
      </Section>

      <Section id="liability" title="15. Limitation of liability">
        <p>
          To the extent the law allows, StudyHub isn&apos;t liable for indirect, incidental, special or consequential losses, or for lost data,
          opportunities, profits or goodwill, arising from your use of the service. Because StudyHub is free, our total liability for any claim
          is limited to ₹1,000.
        </p>
        <p>
          Nothing in these terms limits liability that can&apos;t be limited by law, such as for fraud, or takes away rights you have under
          consumer protection law.
        </p>
      </Section>

      <Section id="indemnity" title="16. Indemnity">
        <p>
          If you break these terms or the law while using StudyHub, and that leads to a claim against us, you agree to cover the reasonable
          costs of that claim, to the extent the law allows.
        </p>
      </Section>

      <Section id="termination" title="17. Suspension and termination">
        <ul>
          <li>You can stop using StudyHub and delete your account at any time.</li>
          <li>
            We may suspend or close an account, or remove content, if it seriously or repeatedly breaks these terms, puts others at risk, or if
            the law requires it. We&apos;ll tell you why unless the law or a security concern prevents it.
          </li>
          <li>
            If you think we made a mistake, email <ContactLine /> and we&apos;ll review the decision.
          </li>
        </ul>
        <p>Sections 7 (for content already shared), 8, 10 and 13 to 19 continue to apply after the agreement ends.</p>
      </Section>

      <Section id="law" title="18. Governing law and disputes">
        <p>
          These terms are governed by the laws of India. Before starting any formal dispute, please contact us so we can try to resolve it
          informally; most problems can be fixed by email. If that doesn&apos;t work within 30 days, the courts of India have jurisdiction.
          This doesn&apos;t take away any protection the law of your own country gives you as a consumer.
        </p>
      </Section>

      <Section id="general" title="19. General">
        <ul>
          <li>
            <strong>Changes:</strong> we may update these terms. We&apos;ll change the date at the top, and for significant changes we&apos;ll
            tell you in the app at least 14 days before they take effect. If you keep using StudyHub after that, you accept the new terms.
          </li>
          <li>
            <strong>Severability:</strong> if part of these terms can&apos;t be enforced, the rest still applies.
          </li>
          <li>
            <strong>No waiver:</strong> if we don&apos;t enforce a right straight away, we haven&apos;t given it up.
          </li>
          <li>
            <strong>Assignment:</strong> you can&apos;t transfer these terms to someone else. We may transfer them if StudyHub is reorganised or
            transferred, and we&apos;ll tell you if that happens.
          </li>
          <li>
            <strong>Events beyond our control:</strong> we aren&apos;t responsible for delays or failures caused by events we can&apos;t
            reasonably control, such as outages at our providers.
          </li>
        </ul>
      </Section>

      <Section id="contact" title="20. Contact">
        <p>
          Questions about these terms: email <ContactLine />. For help using StudyHub, visit the <Link href="/help">Help Center</Link>.
        </p>
      </Section>
    </LegalPage>
  );
}
