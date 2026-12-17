import { Example } from "./interactive-example";

const total = 500;
const columns = 50;
const spacing = 5;

function CountGrid({ name, label, count }: { name: string; label: string; count: number }) {
  const width = columns * spacing;
  const height = (total / columns) * spacing;
  const rows = Math.floor(count / columns) * spacing;
  return (
    <div>
      <span>{label}</span>
      <b>{count}</b>
      <svg viewBox={`0 0 ${width} ${height}`} aria-hidden="true">
        <defs>
          <pattern id={name} width={spacing} height={spacing} patternUnits="userSpaceOnUse">
            <circle cx="2.5" cy="2.5" r="1.65" fill="white" />
          </pattern>
          <mask id={name + "-dots"}>
            <rect width={width} height={height} fill={`url(#${name})`} />
          </mask>
        </defs>
        <g mask={`url(#${name}-dots)`}>
          <rect width={width} height={height} fill="var(--line)" />
          <rect width={width} height={rows} fill="currentColor" />
          <rect y={rows} width={(count % columns) * spacing} height={spacing} fill="currentColor" />
        </g>
      </svg>
    </div>
  );
}

function Slots({ active }: { active: (number | null)[] }) {
  return (
    <div className="burst-slots">
      {active.map((job, index) => (
        <span key={index}>Slot {index + 1}<b>{job ? "Job " + job : "Free"}</b></span>
      ))}
    </div>
  );
}

const burst = [
  {
    messages: total, active: [null, null], done: 0,
    description: "Marcel saves 500 jobs and sends a message for each one. Nobody has claimed a slot yet.",
  },
  {
    messages: 498, active: [1, 2], done: 0,
    description: "Start launches the first two builds and returns. AWS removes those two messages. Both slots are still busy.",
  },
  {
    messages: 0, active: [1, 2], done: 0,
    description: "Start checks the other 498 IDs before either build finishes. All 498 jobs are still waiting in PostgreSQL.",
  },
  {
    messages: 1, active: [null, 2], done: 1,
    description: "Deployment 1 is ready. Marcel finds job 3 in PostgreSQL and sends a fresh SQS message for it.",
  },
  {
    messages: 0, active: [3, 2], done: 1,
    description: "Start claims job 3. One deployment has finished, two are active and 497 are still waiting.",
  },
];

export function BurstExample() {
  return <Example name="burst" title="Where are the 500 deployments?" scenes={burst.map(({ messages, active, done, description }, i) => {
    const waiting = total - done - active.filter(Boolean).length;
    return {
      label: String(i + 1),
      description,
      content: (
        <div className="burst-state">
          <div className="count-grids">
            <CountGrid name={`sqs-${i}`} label="SQS messages" count={messages} />
            <CountGrid name={`jobs-${i}`} label="Queued jobs" count={waiting} />
          </div>
          <Slots active={active} />
        </div>
      ),
    };
  })} />;
}

function duration(minutes: number) {
  const hours = Math.floor(minutes / 60);
  const remaining = minutes % 60;
  return [hours && hours + "h", remaining && remaining + "m"].filter(Boolean).join(" ");
}

const capacity = [
  { slots: 2, owners: 500, description: "Two slots finish two jobs every two minutes. The last pair starts 8 hours and 18 minutes after the first." },
  { slots: 10, owners: 500, description: "Ten jobs can run together. The last ten start 98 minutes after the first ten." },
  { slots: 50, owners: 500, description: "With enough capacity for 50 simultaneous deployments, the last group starts after 18 minutes." },
  { slots: 50, owners: 1, description: "Now one owner submits all 500 jobs. The per-owner rule leaves 49 slots free. Only one deployment can run at a time." },
];

export function CapacityExample() {
  return <Example name="capacity" title="How long would 500 deployments take?" scenes={capacity.map(({ slots, owners, description }) => {
    const parallel = Math.min(slots, owners);
    const groups = Math.ceil(total / parallel);
    const minutes = groups * 2;
    return {
      label: owners === 1 ? "1 owner" : slots + " slots",
      description,
      content: (
        <div className="capacity-state">
          <div><span>Active at once</span><b>{parallel} of {slots}</b></div>
          <div><span>Last start</span><b>{duration(minutes - 2)}</b></div>
          <div><span>All finished</span><b>{duration(minutes)}</b></div>
          <div className="capacity-scale" aria-hidden="true">
            <span>0</span><div><i style={{ width: `${100 / parallel}%` }} /></div><span>16h 40m</span>
          </div>
        </div>
      ),
    };
  })} />;
}

const picks = [
  {
    label: "Old query", jobs: [1, 2], active: [1, null],
    description: "The oldest two jobs are both mine. Job 1 starts. Marcel refuses job 2, leaving a slot open until another check.",
  },
  {
    label: "Today", jobs: [1, 101], active: [1, 101],
    description: "PostgreSQL first picks one job per eligible owner. My job 1 and your job 101 can start together.",
  },
  {
    label: "Job 1 ends", jobs: [2], active: [2, 101],
    description: "Your job 101 is still running. My job 2 has waited longer than job 102, so it gets the free slot.",
  },
];

export function FairnessExample() {
  return <Example name="fairness" title="Who gets the second slot?" scenes={picks.map(({ label, description, jobs, active }) => ({
    label,
    description,
    content: (
      <div className="fairness-state">
        <div className="owner-jobs">
          <span>Me<b>1–100</b></span><span>You<b>101</b></span><span>Sam<b>102</b></span>
        </div>
        <div className="selected-jobs">Query picks <b>{jobs.join(" and ")}</b></div>
        <Slots active={active} />
      </div>
    ),
  }))} />;
}

const architectures = [
  {
    label: "A", heading: "Marcel today",
    path: ["Save job", "SQS", "Start checks slots", "Fargate"],
    description: "Marcel sends all 500 IDs. Start does the database check for each message, even when both slots are occupied.",
  },
  {
    label: "B", heading: "Wait in SQS",
    path: ["Save job", "SQS", "Free worker polls", "Fargate"],
    description: "Each worker waits for its deployment to finish before polling again. It can receive a job whose owner is already busy.",
  },
  {
    label: "C", heading: "Reserve slots before sending messages",
    path: ["Save job", "Reserve in SQL", "SQS", "Start", "Fargate"],
    description: "The dispatcher reserves two jobs and sends those IDs. SQS can hold the messages if Start is unavailable.",
  },
  {
    label: "D", heading: "Invoke Start directly",
    path: ["Save job", "Reserve in SQL", "Invoke Start", "Fargate"],
    description: "The dispatcher invokes Start for the two reservations. Marcel has to detect a reservation that never reaches a worker.",
  },
];

export function ArchitectureExample() {
  return <Example name="designs" title="Who decides when a build can start?" scenes={architectures.map(({ label, heading, path, description }) => ({
    label,
    description,
    content: (
      <div className="scheduler-path">
        <b>{heading}</b>
        <ol className="request-path">{path.map(step => <li key={step}>{step}</li>)}</ol>
      </div>
    ),
  }))} />;
}

const attempts = [
  {
    label: "Reserve", state: "Reserved", token: "A", worker: "Never called",
    description: "The dispatcher reserves job 3 for one minute. It commits reservation A, then crashes before invoking Start.",
  },
  {
    label: "Timeout", state: "Expired", token: "A", worker: "Never called",
    description: "One minute passes. No worker has claimed A. A scheduled check can now recover job 3.",
  },
  {
    label: "Retry", state: "Reserved", token: "B", worker: "Called with B",
    description: "The dispatcher replaces A with B in a transaction and invokes Start with job 3 and reservation B.",
  },
  {
    label: "Claim", state: "Preparing", token: "B", worker: "Claimed with B",
    description: "Start claims B once. Even if an old invocation carrying A arrives now, its token cannot match B.",
  },
];

export function ReservationExample() {
  return <Example name="reservation" title="A proposed retry for job 3" scenes={attempts.map(({ label, state, token, worker, description }) => ({
    label,
    description,
    content: (
      <div className="example-pair">
        <div><span>Job 3 · token {token}</span><b>{state}</b></div>
        <div><span>Start</span><b>{worker}</b></div>
      </div>
    ),
  }))} />;
}
