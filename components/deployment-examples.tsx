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

export function RevisionExample() {
  return <Example name="revision" title="Which heading will Marcel build?" scenes={[
    {
      label: "At import",
      content: <Pair left={["GitHub · main", "Karthik Nadar"]} right={["Marcel · ea306d3", "Karthik Nadar"]} />,
      description: "The branch and the commit I selected both contain the original heading.",
    },
    {
      label: "After a new push",
      content: <Pair left={["GitHub · main", "Karthik’s notes"]} right={["Marcel · ea306d3", "Karthik Nadar"]} />,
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
      content: <Path steps={["Profile link", "production", "Blog · v1", "Karthik Nadar"]} />,
      description: "Your friend opens the link in my profile. CloudFront still sends that request to Monday’s version.",
    },
    {
      label: "Preview link",
      content: <Path steps={["Preview link", "deploy-blog-2", "Blog · v2", "Karthik’s notes"]} />,
      description: "You open the link I sent you. It goes straight to Tuesday’s version of the same blog function.",
    },
  ]} />;
}
