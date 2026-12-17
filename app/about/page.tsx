import Link from "next/link";
import { ExternalLink } from "@/components/external-link";

export const metadata = { title: "About" };

export default function About() {
  return (
    <>
      <h1>About</h1>
      <div className="prose">
        <p>
          I’m Karthik Nadar. I like taking apart the tools I use every day
          and building small versions of them to see how they work.
        </p>
        <p>
          I started <Link href="/projects">Marcel</Link> because I wanted to know
          what happens when you click Deploy. So far, that’s taken me through
          build queues, container isolation, DNS, and request tracing.
        </p>
        <p>
          This is where I’ll share what I learn along the way.
          You can find my code on <ExternalLink href="https://github.com/karthiknadar1204">GitHub</ExternalLink>.
        </p>
      </div>
    </>
  );
}
