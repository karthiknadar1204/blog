import { Example } from "./interactive-example";

const target = "d31auj4yjg8n5c.cloudfront.net";

function DnsRecord({ type, name, value }: { type: string; name: string; value: string }) {
  return (
    <dl className="domain-fields">
      <div><dt>Type</dt><dd>{type}</dd></div>
      <div><dt>Name</dt><dd>{name}</dd></div>
      <div><dt>{type === "TXT" ? "Value" : "Target"}</dt><dd>{value}</dd></div>
    </dl>
  );
}

export function DomainRecords() {
  return <Example name="domain-records" title="Which hostname are you connecting?" scenes={[
    {
      label: "kitkat.blog",
      content: <>
        <DnsRecord type="TXT" name="_marcel" value="marcel-verification=7c92…" />
        <DnsRecord type="TXT" name="_cf-challenge" value={target} />
        <DnsRecord type="ALIAS" name="@" value={target} />
      </>,
      description: "The root needs two TXT records for verification. The last record points the root at CloudFront. Your provider may call it ANAME or offer CNAME flattening.",
    },
    {
      label: "www.kitkat.blog",
      content: <>
        <DnsRecord type="TXT" name="_marcel.www" value="marcel-verification=9f13…" />
        <DnsRecord type="CNAME" name="www" value={target} />
      </>,
      description: "Marcel checks a different token at _marcel.www.kitkat.blog. The CNAME points www to CloudFront. This subdomain skips the second TXT record.",
    },
  ]} />;
}

function RequestPath({ steps }: { steps: string[] }) {
  return <ol className="request-path">{steps.map(step => <li key={step}>{step}</li>)}</ol>;
}

export function DomainRedirect() {
  return <Example name="domain-redirect" title="What changes in the address bar?" scenes={[
    {
      label: "DNS only",
      content: <RequestPath steps={["www.kitkat.blog", "IP address", "TLS failed"]} />,
      description: "This happened in my test. DNS resolved, but the secure connection failed before my browser could receive a redirect.",
    },
    {
      label: "Both active",
      content: <RequestPath steps={["www.kitkat.blog", "HTTPS works", "Blog at www"]} />,
      description: "With www connected and redirects off, the browser can display the blog and keep www in the address bar.",
    },
    {
      label: "Redirect on",
      content: <RequestPath steps={["www.kitkat.blog", "308 redirect", "kitkat.blog"]} />,
      description: "When I enable the redirect, CloudFront replies with the primary address. The browser makes a second request, this time without www.",
    },
  ]} />;
}
