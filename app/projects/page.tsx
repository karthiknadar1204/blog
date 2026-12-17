import { ExternalLink } from "@/components/external-link";

export const metadata = { title: "Projects" };

export default function Projects() {
  return (
    <>
      <h1>Projects</h1>
      <section className="project">
        <h2>
          <ExternalLink href="https://github.com/karthiknadar1204/marcel">Marcel</ExternalLink>
        </h2>
        <p>
          A deployment platform I’m building to understand what happens between
          pushing a commit and serving a website. It builds GitHub repositories
          on AWS and supports previews, rollbacks, custom domains and analytics.
        </p>
      </section>
    </>
  );
}
