import { ExternalLink } from "@/components/external-link";

export const metadata = { title: "About" };

export default function About() {
  return (
    <>
      <h1>About</h1>
      <div className="prose">
        <p>I’m Karthik Nadar, a 23-year-old software engineer from Mumbai.</p>
        <p>
          I like to reverse engineer the software I use. When a feature makes me
          curious, I try to build a small version of it. This is where I write
          about what I tried, what broke, and what I learned.
        </p>
        <p>
          I love working on AI memory and context engineering. If I come back to
          a project after a month, how can an AI assistant tell which decisions
          still hold and which ones I’ve changed my mind about?
        </p>
        <p>
          You can find my code on <ExternalLink href="https://github.com/karthiknadar1204">GitHub</ExternalLink>.
        </p>
      </div>
    </>
  );
}
