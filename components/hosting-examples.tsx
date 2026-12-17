import { Example } from "./interactive-example";

const target = "d31auj4yjg8n5c.cloudfront.net";

function RecordFields({ type, name, value }: { type: string; name: string; value: string }) {
  return (
    <dl className="domain-fields">
      <div><dt>Type</dt><dd>{type}</dd></div>
      <div><dt>Name</dt><dd>{name}</dd></div>
      <div><dt>{type === "TXT" ? "Value" : "Target"}</dt><dd>{value}</dd></div>
    </dl>
  );
}

export function DomainRecords() {
  return <Example name="domain-records" title="What did I enter at Hostinger?" scenes={[
    {
      label: "Marcel",
      content: <RecordFields type="TXT" name="_marcel" value="marcel-verification=7c92…" />,
      description: "Marcel expects this text at _marcel.kitkat.blog. I shortened the example token here. Each new connection gets its own full value.",
    },
    {
      label: "CloudFront",
      content: <RecordFields type="TXT" name="_cf-challenge" value={target} />,
      description: "CloudFront supplied this address. Marcel checks for it as text at _cf-challenge.kitkat.blog. Visitors still go to the old destination.",
    },
    {
      label: "Traffic",
      content: <RecordFields type="ALIAS" name="@" value={target} />,
      description: "Same address, different job. Hostinger uses it to answer requests for the IP addresses of kitkat.blog. This step moves traffic.",
    },
  ]} />;
}

function RequestPath({ steps }: { steps: string[] }) {
  return <ol className="request-path">{steps.map(step => <li key={step}>{step}</li>)}</ol>;
}

export function DomainRedirect() {
  return <Example name="domain-redirect" title="What happens when I open the www address?" scenes={[
    {
      label: "DNS only",
      content: <RequestPath steps={["www.kitkat.blog", "IP address", "TLS failed"]} />,
      description: "This is what I observed. DNS resolved, but the secure connection failed before the browser could receive an HTTP response.",
    },
    {
      label: "Both active",
      content: <RequestPath steps={["www.kitkat.blog", "HTTPS works", "Blog at www"]} />,
      description: "Suppose I connect www as a second domain. With redirects off, the browser can display the same blog and keep www in the address bar.",
    },
    {
      label: "Redirect on",
      content: <RequestPath steps={["www.kitkat.blog", "308 redirect", "kitkat.blog"]} />,
      description: "With kitkat.blog as primary, I can turn on the redirect for www. The browser makes a second request to the primary address.",
    },
  ]} />;
}
