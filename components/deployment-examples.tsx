import { Fragment, type ReactNode } from "react";

type Scene = {
  label: string;
  description: string;
  content: ReactNode;
};

function Example({ name, title, scenes }: { name: string; title: string; scenes: Scene[] }) {
  return (
    <figure className="deploy-example">
      <figcaption id={name}>{title}</figcaption>
      <div className="scene-picker" role="group" aria-labelledby={name}
        style={{ gridTemplateColumns: `repeat(${scenes.length}, minmax(0, 1fr))` }}>
        {scenes.map(({ label, content, description }, index) => (
          <Fragment key={label}>
            <label>
              <input type="radio" name={name} value={label} defaultChecked={index === 0}
                aria-describedby={`${name}-note-${index}`} />
              {label}
            </label>
            <div className="scene">
              {content}
              <p id={`${name}-note-${index}`}>{description}</p>
            </div>
          </Fragment>
        ))}
      </div>
    </figure>
  );
}

function Pair({ left, right }: { left: [string, string]; right: [string, string] }) {
  return (
    <div className="example-pair">
      <div><span>{left[0]}</span><b>{left[1]}</b></div>
      <div><span>{right[0]}</span><b>{right[1]}</b></div>
    </div>
  );
}

const originalHeading = "Karthik Nadar";
const editedHeading = "Karthik’s notes";

export function RevisionExample() {
  return <Example name="revision" title="Which heading will Marcel build?" scenes={[
    {
      label: "At import",
      content: <Pair left={["GitHub · main", originalHeading]} right={["Marcel · ea306d3", originalHeading]} />,
      description: "The branch and the commit I selected both contain the original heading.",
    },
    {
      label: "After a new push",
      content: <Pair left={["GitHub · main", editedHeading]} right={["Marcel · ea306d3", originalHeading]} />,
      description: "The branch now contains my edit. This deployment still builds the original heading from ea306d3.",
    },
  ]} />;
}

export function ImportExample() {
  return <Example name="transaction" title="What did PostgreSQL save?" scenes={[
    {
      label: "Success",
      content: <Pair left={["Project", "blog"]} right={["Deployment and job", "blog-1 · queued"]} />,
      description: "One click saved the project and the work to do. Marcel can now tell a worker to check blog-1.",
    },
    {
      label: "Write fails",
      content: <Pair left={["Project", "Nothing saved"]} right={["Deployment and job", "Nothing saved"]} />,
      description: "The job could not be saved. PostgreSQL undid the other writes in the transaction. I can start over.",
    },
    {
      label: "Retry",
      content: <Pair left={["Project", "blog"]} right={["Deployment and job", "blog-1 · queued"]} />,
      description: "The save worked but I lost the reply. Repeating the import finds the existing project. I still have just one build.",
    },
  ]} />;
}

const jobs = [
  { id: "blog-1", owner: "Me" },
  { id: "docs-1", owner: "Me" },
  { id: "shop-1", owner: "You" },
];

type Status = "queued" | "building" | "ready";

const sequence: { statuses: [Status, Status, Status]; messages: string[]; description: string }[] = [
  {
    statuses: ["queued", "queued", "queued"], messages: ["blog-1", "docs-1", "shop-1"],
    description: "All three jobs are saved. Each has a message in SQS. Both slots are free.",
  },
  {
    statuses: ["building", "queued", "queued"], messages: ["docs-1", "shop-1"],
    description: "Start used the ID blog-1 to launch my build. The message is gone. My blog still holds a slot.",
  },
  {
    statuses: ["building", "queued", "queued"], messages: ["shop-1"],
    description: "Start checked docs-1. My blog already holds a slot. The message disappears, but docs-1 stays queued.",
  },
  {
    statuses: ["building", "queued", "building"], messages: [],
    description: "Your shop gets the second slot. SQS is empty. PostgreSQL still shows my docs waiting.",
  },
  {
    statuses: ["ready", "queued", "building"], messages: ["docs-1"],
    description: "The blog is ready. Marcel finds docs-1 in PostgreSQL and sends a new message with the same ID.",
  },
  {
    statuses: ["ready", "building", "building"], messages: [],
    description: "Start checks docs-1 again. My slot is free this time, so the docs build alongside your shop.",
  },
];

export function QueueExample() {
  return <Example name="queue" title="Two slots, three deployments" scenes={sequence.map(({ statuses, messages, description }, index) => {
    const slots = ["Me", "You"].map(owner => jobs.find((job, i) => job.owner === owner && statuses[i] === "building"));
    return {
      label: String(index + 1),
      description,
      content: (
        <div className="queue-state">
          <div className="queue-messages">
            <span>SQS messages</span>
            <div>{messages.length ? messages.map(id => <code key={id}>{id}</code>) : "Empty"}</div>
          </div>
          <div className="queue-ledger">
            <div><span>PostgreSQL</span><span>Owner</span><span>Status</span></div>
            {jobs.map(({ id, owner }, i) => (
              <div key={id}><code>{id}</code><span>{owner}</span><b data-state={statuses[i]}>{statuses[i]}</b></div>
            ))}
          </div>
          <div className="queue-slots">
            <span>Active slots</span>
            <div>{slots.map((job, slot) => job ? <b key={job.id}>{job.id}</b> : <span key={slot}>Free</span>)}</div>
          </div>
        </div>
      ),
    };
  })} />;
}

function Path({ steps }: { steps: string[] }) {
  return <ol className="request-path">{steps.map(step => <li key={step}>{step}</li>)}</ol>;
}

export function RequestExample() {
  return <Example name="request" title="What does the reader get back?" scenes={[
    {
      label: "Home page",
      content: <Path steps={["GET /", "Blog · v1", "Next.js", "HTML page"]} />,
      description: "Your browser opens the home page. Version 1 of marcel-site-blog returns the heading Karthik Nadar.",
    },
    {
      label: "RSS feed",
      content: <Path steps={["GET /rss.xml", "Blog · v1", "Next.js", "XML feed"]} />,
      description: "Your RSS reader asks the same function, marcel-site-blog, for a list of posts. Only the path changed.",
    },
  ]} />;
}

export function AddressExample() {
  return <Example name="address" title="Open the blog after the edit" scenes={[
    {
      label: "Live address",
      content: <Path steps={["Profile link", "production", "Blog · v1", originalHeading]} />,
      description: "Your friend opens the link in my profile. CloudFront still sends that request to Monday’s version.",
    },
    {
      label: "Preview link",
      content: <Path steps={["Preview link", "deploy-blog-2", "Blog · v2", editedHeading]} />,
      description: "You open the link I sent you. It goes straight to Tuesday’s version of the same blog function.",
    },
  ]} />;
}

function BlogLinks({ live }: { live: 1 | 3 }) {
  return (
    <div className="example-pair">
      <div>
        <span>Preview → v2</span>
        <b>{editedHeading}</b>
        <span>preview.example</span>
      </div>
      <div>
        <span>Production → v{live}</span>
        <b>{live === 1 ? originalHeading : editedHeading}</b>
        <span>blog.example</span>
      </div>
    </div>
  );
}

export function PromotionExample() {
  return <Example name="promotion" title="What do readers see after I click Promote?" scenes={[
    {
      label: "Building",
      content: <BlogLinks live={1} />,
      description: "Fargate builds Tuesday’s commit with the production settings. The live heading still says Karthik Nadar.",
    },
    {
      label: "Ready",
      content: <BlogLinks live={3} />,
      description: "Version 3 passes the checks. Both pages now have the same heading, but the feed links use different domains.",
    },
    {
      label: "Failed",
      content: <BlogLinks live={1} />,
      description: "If the build fails instead, Marcel keeps version 1 live. I can fix the edit while readers keep using the blog.",
    },
  ]} />;
}

function BlogVersions({ live, paused }: { live: 1 | 3; paused: boolean }) {
  return (
    <div className="release-versions">
      {[originalHeading, editedHeading, editedHeading].map((heading, index) => {
        const version = index + 1;
        const current = live === version;
        return (
          <div key={version} data-live={current}>
            <b>v{version}</b>{heading}
            {current && <span>← production</span>}
            {version === 2 && <span>← preview</span>}
          </div>
        );
      })}
      <small>Automatic updates {paused ? "paused" : "enabled"}</small>
    </div>
  );
}

export function RollbackExample() {
  return <Example name="rollback" title="Where does the production link point?" scenes={[
    {
      label: "Before",
      content: <BlogVersions live={3} paused={false} />,
      description: "Readers get version 3. Monday’s version is still available in the same Lambda function.",
    },
    {
      label: "Roll back",
      content: <BlogVersions live={1} paused />,
      description: "The same bookmark now opens version 1. The feed works again and the preview stays on version 2.",
    },
    {
      label: "Resume",
      content: <BlogVersions live={1} paused={false} />,
      description: "Version 1 stays live. The next successful production deployment can replace it automatically.",
    },
  ]} />;
}
