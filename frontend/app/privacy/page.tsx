import type { Metadata } from "next";
import Link from "next/link";
import { ContactLine, LegalPage, Section } from "@/components/legal/LegalPage";

export const metadata: Metadata = {
  title: "Privacy Policy — StudyHub",
  description: "What StudyHub collects, why, who it is shared with, what is public in the community, and how to export or delete your data.",
};

const TOC: [string, string][] = [
  ["scope", "1. Who we are and scope"],
  ["collect", "2. What we collect"],
  ["use", "3. How we use it"],
  ["basis", "4. Legal bases"],
  ["community", "5. What others can see"],
  ["share", "6. Who we share it with"],
  ["ai", "7. AI features"],
  ["device", "8. Stored on your device"],
  ["cookies", "9. Cookies"],
  ["retention", "10. How long we keep it"],
  ["rights", "11. Your rights and choices"],
  ["security", "12. Security"],
  ["transfers", "13. International transfers"],
  ["children", "14. Children"],
  ["changes", "15. Changes to this policy"],
  ["contact", "16. Contact and grievances"],
];

// Describes what the app actually does today. When a feature starts collecting or sharing something new, update this page.
export default function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy Policy"
      toc={TOC}
      intro={
        <p>
          StudyHub helps students prepare for placements: lessons, practice problems, a code playground, an SQL lab, company guides, an AI
          study assistant, resume tools and a community. This policy explains what personal data we collect when you use StudyHub, why we
          collect it, who can see it, and how you can export or delete it.
        </p>
      }
      summary={[
        <>We collect what you give us (account, profile, progress, code, notes, resumes, community posts) and basic technical logs.</>,
        <>We don&apos;t sell your data, show ads or use third-party advertising or analytics trackers.</>,
        <>Community posts, comments, likes, follows and shared study logs are visible to other people. Some posts can be read without signing in.</>,
        <>Text you send to the AI assistant or resume tools is processed by an AI model, either Groq or a model on our own servers.</>,
        <>You can download your data or delete your account at any time from Settings → Your data.</>,
      ]}
    >
      <Section id="scope" title="1. Who we are and scope">
        <p>
          &ldquo;StudyHub&rdquo;, &ldquo;we&rdquo; and &ldquo;us&rdquo; mean the team that runs the StudyHub website and app. We decide how and
          why your personal data is processed, so we are the data controller (or &ldquo;data fiduciary&rdquo; under India&apos;s Digital
          Personal Data Protection Act, 2023).
        </p>
        <p>
          This policy covers the StudyHub website, the signed-in app and its backend. It doesn&apos;t cover other websites we link to, such as
          company career pages, problem sources or learning resources. Those sites have their own policies.
        </p>
      </Section>

      <Section id="collect" title="2. What we collect">
        <h3>Information you give us</h3>
        <ul>
          <li>
            <strong>Account details:</strong> your email address and password (stored hashed by our sign-in provider; we never see it in plain
            text), or your name, email and profile picture if you sign in with Google.
          </li>
          <li>
            <strong>Profile:</strong> what you tell us during setup and on your profile, such as your name, college, branch, graduation year,
            target role, target companies, skill levels and study goals.
          </li>
          <li>
            <strong>Learning activity:</strong> lessons you complete and how far you read, saved lessons and bookmarks, notes, quiz and
            mock-test answers, your review queue, Daily Question history, roadmap progress and study plans.
          </li>
          <li>
            <strong>Code and queries:</strong> code you run or submit on practice problems, your submission history and results, custom inputs
            you try, and projects you create in the code playground.
          </li>
          <li>
            <strong>Resumes:</strong> if you use the resume tools, the resume you upload or paste (we extract its text), the target company and
            role, any job description you add, and the analysis we produce.
          </li>
          <li>
            <strong>AI conversations:</strong> questions you ask the assistant, and the lesson, code, error or text you send with them.
          </li>
          <li>
            <strong>Community content:</strong> posts, comments, likes, people you follow, daily study logs you write, and reports you send
            about other people&apos;s posts (with the reason you give).
          </li>
          <li>
            <strong>Messages to us:</strong> what you write when you email us for support, feedback or a privacy request.
          </li>
        </ul>

        <h3>Information created as you use StudyHub</h3>
        <ul>
          <li>
            <strong>Progress and stats:</strong> streaks, activity heatmaps, solved counts, readiness scores and recommendations calculated from
            your activity.
          </li>
          <li>
            <strong>Notifications</strong> we create for you, such as a completed lesson, a solved problem or a review that is due.
          </li>
          <li>
            <strong>Technical data:</strong> request logs kept by our servers and hosting providers, such as IP address, browser and device
            type, pages requested, time of request and error details. We use these to run the service, stop abuse and fix bugs.
          </li>
        </ul>

        <h3>What we don&apos;t collect</h3>
        <p>
          We don&apos;t collect payment details (StudyHub is free), precise location, contacts, or sensitive data such as health or religion.
          Please don&apos;t put that kind of information in your profile, notes, resume, posts or AI requests.
        </p>
      </Section>

      <Section id="use" title="3. How we use it">
        <ul>
          <li>To create and run your account, sign you in and keep it secure.</li>
          <li>To save your progress and sync it across your devices.</li>
          <li>To run and grade your code against test cases and show you the results.</li>
          <li>To analyse your resume, answer your questions and explain errors with AI.</li>
          <li>To show your streaks, heatmap, readiness, recommendations, review queue and notifications.</li>
          <li>To run the community: show posts and profiles, count likes and followers, and moderate content.</li>
          <li>To answer support requests and privacy requests.</li>
          <li>To keep StudyHub safe: rate limits, abuse prevention, debugging and security monitoring.</li>
          <li>To understand which features are used so we can improve them, using our own aggregate counts, never third-party trackers.</li>
        </ul>
        <p>We don&apos;t use your data for advertising, and we don&apos;t make automated decisions about you that have legal or similar effects.</p>
      </Section>

      <Section id="basis" title="4. Legal bases">
        <p>Where the law asks us to name a reason for processing your data, we rely on:</p>
        <ul>
          <li>
            <strong>Providing the service you asked for:</strong> your account, progress, code runs, AI answers and resume analysis.
          </li>
          <li>
            <strong>Consent:</strong> for example when you choose to post in the community, use the AI tools or upload a resume. You can
            withdraw consent at any time by deleting that content or your account. This doesn&apos;t affect processing that already happened.
          </li>
          <li>
            <strong>Legitimate interests:</strong> keeping StudyHub secure, preventing abuse and fixing bugs, in ways you would reasonably
            expect.
          </li>
          <li>
            <strong>Legal obligations:</strong> when the law requires us to keep or disclose information.
          </li>
        </ul>
      </Section>

      <Section id="community" title="5. What others can see">
        <p>Most of what you do on StudyHub is private to you. The community is the exception:</p>
        <table>
          <thead>
            <tr>
              <th>Visible to others</th>
              <th>Private to you</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Your display name and profile picture on community posts and profiles</td>
              <td>Your email address and password</td>
            </tr>
            <tr>
              <td>Posts and comments you write, and posts you like</td>
              <td>Notes, bookmarks and saved lessons</td>
            </tr>
            <tr>
              <td>Who you follow and who follows you</td>
              <td>Code, submissions and playground projects</td>
            </tr>
            <tr>
              <td>Daily study logs you share</td>
              <td>Resumes, resume analyses and AI conversations</td>
            </tr>
            <tr>
              <td>Your number of posts and followers</td>
              <td>Quiz answers, review queue and SQL Lab work</td>
            </tr>
          </tbody>
        </table>
        <p>
          The community feed can be read by visitors who aren&apos;t signed in, so treat posts as public. You can delete your own posts and
          comments at any time. Our moderators can remove content that breaks the <Link href="/terms">Terms of Service</Link>.
        </p>
        <p>
          If you share an image of your Daily Question result with the Share button, the picture is created in your browser. Where it goes
          next is up to you.
        </p>
      </Section>

      <Section id="share" title="6. Who we share it with">
        <p>We share personal data only with service providers that run StudyHub for us, and only what each one needs:</p>
        <table>
          <thead>
            <tr>
              <th>Provider</th>
              <th>Purpose</th>
              <th>Data involved</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Supabase</td>
              <td>Sign-in, password resets and email verification, and our database</td>
              <td>Account, profile, progress, submissions, community content, resume analyses, notifications</td>
            </tr>
            <tr>
              <td>Google</td>
              <td>Sign-in, only if you choose &ldquo;Continue with Google&rdquo;</td>
              <td>Name, email, profile picture</td>
            </tr>
            <tr>
              <td>Groq</td>
              <td>AI model for the assistant, hints, error explanations and resume tools</td>
              <td>The text and code you send with an AI request</td>
            </tr>
            <tr>
              <td>Hosting providers</td>
              <td>Running the website, the backend and the sandbox that executes your code</td>
              <td>Everything the service handles, plus request logs</td>
            </tr>
          </tbody>
        </table>
        <p>
          These providers process data on our instructions and may not use it for their own purposes, except as their own terms allow for
          security and abuse prevention.
        </p>
        <p>We may also disclose information:</p>
        <ul>
          <li>if the law, a court order or a government authority requires it;</li>
          <li>to protect the rights, safety or property of our users, the public or StudyHub, for example to investigate abuse;</li>
          <li>
            if StudyHub is reorganised, merged or transferred. The new owner would have to honour this policy, and we would tell you first.
          </li>
        </ul>
        <p>
          <strong>We never sell personal data or share it for advertising.</strong>
        </p>
      </Section>

      <Section id="ai" title="7. AI features">
        <ul>
          <li>
            When you use Ask StudyHub, hints, error explanations or the resume tools, the text you send is passed to a large language model to
            generate a reply. Depending on availability, that model is hosted by <strong>Groq</strong> or runs on <strong>our own servers</strong>.
          </li>
          <li>We send only what the request needs, such as your question, the current lesson or problem, your code and the error.</li>
          <li>We don&apos;t use your conversations to train AI models. Groq processes requests under its own API terms and privacy policy.</li>
          <li>
            Your current chat can stay open as you move between pages. You can turn this off and clear the conversation in{" "}
            <Link href="/settings?tab=assistant">Settings → AI Assistant</Link>.
          </li>
          <li>Don&apos;t include passwords, personal identifiers or anything confidential in AI requests.</li>
        </ul>
      </Section>

      <Section id="device" title="8. Stored on your device">
        <p>StudyHub saves some data in your browser so it loads fast and keeps working when your connection drops:</p>
        <ul>
          <li>
            <strong>Local storage:</strong> progress, code drafts for each problem and language, notes, theme, editor settings and other
            preferences.
          </li>
          <li>
            <strong>IndexedDB:</strong> your SQL Lab database and query files, and your code playground projects. SQL Lab queries run entirely
            in your browser and never reach our servers. Playground code is sent to our servers only when you press Run.
          </li>
          <li>
            <strong>Session storage:</strong> your current AI chat, if you keep it open across pages.
          </li>
        </ul>
        <p>
          When you&apos;re signed in, your progress syncs to your account. Clearing your browser data, or using{" "}
          <Link href="/settings?tab=data">Settings → Your data → Sign out and clear this device</Link>, removes the local copy.
        </p>
      </Section>

      <Section id="cookies" title="9. Cookies">
        <p>We use only cookies that StudyHub needs in order to work:</p>
        <table>
          <thead>
            <tr>
              <th>Cookie</th>
              <th>Purpose</th>
              <th>Duration</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Sign-in cookies (StudyHub and Supabase)</td>
              <td>Keep you signed in and protect your session</td>
              <td>Until you sign out or the session expires</td>
            </tr>
            <tr>
              <td>Setup cookie</td>
              <td>Remembers that you finished onboarding so you aren&apos;t asked again</td>
              <td>Until you sign out</td>
            </tr>
          </tbody>
        </table>
        <p>
          We don&apos;t use advertising, analytics or tracking cookies, so there&apos;s no consent banner and nothing to opt out of. You can
          block cookies in your browser, but then you won&apos;t be able to sign in.
        </p>
      </Section>

      <Section id="retention" title="10. How long we keep it">
        <ul>
          <li>
            <strong>Account, profile, progress, submissions and resumes:</strong> while your account exists.
          </li>
          <li>
            <strong>Community posts and comments:</strong> until you delete them or your account, or a moderator removes them.
          </li>
          <li>
            <strong>Server and request logs:</strong> normally up to 30 days, longer only when needed to investigate abuse or a security
            incident.
          </li>
          <li>
            <strong>Support emails:</strong> as long as needed to help you, and then up to 12 months.
          </li>
        </ul>
        <p>
          When you delete your account we delete your data from our database straight away. Copies in backups and provider logs are removed as
          those roll over, normally within 30 days. We may keep limited records longer if the law requires it.
        </p>
      </Section>

      <Section id="rights" title="11. Your rights and choices">
        <p>You can do most of this yourself, right now:</p>
        <ul>
          <li>
            <strong>Access and correct:</strong> view and edit your profile, targets and goals from <Link href="/profile">Profile</Link>.
          </li>
          <li>
            <strong>Export (portability):</strong> download a copy of your data as JSON from{" "}
            <Link href="/settings?tab=data">Settings → Your data</Link>.
          </li>
          <li>
            <strong>Delete:</strong> delete individual posts, comments, notes and files, or delete your whole account from{" "}
            <Link href="/settings?tab=data">Settings → Your data</Link>. Account deletion removes your data and your login and can&apos;t be
            undone.
          </li>
          <li>
            <strong>Notifications:</strong> choose which ones you get in <Link href="/settings?tab=learning">Settings → Learning</Link>.
          </li>
          <li>
            <strong>Withdraw consent:</strong> stop using a feature and delete what it stored, such as resumes, AI chats or community posts.
          </li>
        </ul>
        <p>
          Depending on where you live, you may also have the right to ask what we hold about you and how we use it, to restrict or object to
          processing, to nominate someone to act for you if you die or become unable to (in India), and to complain to a data protection
          authority. In India that is the Data Protection Board of India; in the EU or UK, your local supervisory authority.
        </p>
        <p>
          To use these rights, email <ContactLine />. We may need to confirm it&apos;s really you before acting. We aim to reply within 30
          days, and we don&apos;t charge for reasonable requests.
        </p>
      </Section>

      <Section id="security" title="12. Security">
        <ul>
          <li>All traffic between your browser and StudyHub is encrypted with HTTPS.</li>
          <li>Passwords are hashed by our sign-in provider and never stored in plain text.</li>
          <li>Database access is restricted so each user can read and change only their own private records.</li>
          <li>
            Code you run executes in an isolated sandbox with no network access, capped time, memory and output, away from our database.
          </li>
          <li>AI and other provider keys live only on our servers, never in the app you download.</li>
          <li>Only a small number of administrators can use the moderation tools, to review reports and remove content that breaks the rules.</li>
        </ul>
        <p>
          No system is perfectly secure. Use a strong, unique password and sign out on shared computers. If we discover a breach that affects
          your personal data, we&apos;ll notify you and the relevant authorities as the law requires.
        </p>
      </Section>

      <Section id="transfers" title="13. International transfers">
        <p>
          Our providers may store and process data in countries other than yours, including India, the United States and the European Union.
          When data leaves your country we rely on the safeguards the law allows, such as the provider&apos;s standard contractual terms, and we
          choose providers that use industry-standard security.
        </p>
      </Section>

      <Section id="children" title="14. Children">
        <p>
          StudyHub is built for college students and job seekers and isn&apos;t directed at children. If you are under 18, use StudyHub only
          with your parent or guardian&apos;s permission. We don&apos;t knowingly collect data from children under 13. If you believe a child
          has given us personal data without that permission, contact us and we&apos;ll delete it.
        </p>
      </Section>

      <Section id="changes" title="15. Changes to this policy">
        <p>
          When we change this policy we update the date at the top. If a change is significant, for example a new kind of data, a new provider
          or a new way your information becomes visible to others, we&apos;ll tell you in the app before it takes effect. Earlier versions are
          available on request.
        </p>
      </Section>

      <Section id="contact" title="16. Contact and grievances">
        <p>
          For privacy questions, data requests or complaints, email <ContactLine /> with &ldquo;Privacy&rdquo; in the subject line. This
          address also serves as our grievance contact under India&apos;s data protection and IT laws. We&apos;ll acknowledge your message
          promptly and aim to resolve it within 30 days.
        </p>
        <p>
          See also our <Link href="/terms">Terms of Service</Link> and the <Link href="/help">Help Center</Link>.
        </p>
      </Section>
    </LegalPage>
  );
}
