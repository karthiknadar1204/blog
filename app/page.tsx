import Link from "next/link";
import { Landscape } from "@/components/landscape";
import { formatDate, getPosts } from "@/lib/posts";

export default async function Writing() {
  const posts = await getPosts();
  const groups = Map.groupBy(posts, post => post.series ?? post.date.slice(0, 4));

  return (
    <>
      <h1>Karthik Nadar</h1>
      <p className="intro">
        I’m a software engineer from Mumbai. I write about how software works,
        from backend systems and infrastructure to AI memory and context engineering.
      </p>
      <Landscape />
      <section aria-labelledby="writing">
        <h2 id="writing">Writing</h2>
        {!posts.length && <p className="empty">No posts yet.</p>}
        {Array.from(groups, ([name, entries]) => {
          const id = name.toLowerCase().replaceAll(" ", "-");
          const series = entries[0].series;
          const year = entries[0].date.slice(0, 4);
          const sameYear = entries.every(post => post.date.startsWith(year));
          if (series) entries.sort((a, b) => a.part - b.part);

          return (
            <section key={name} className="post-group" aria-labelledby={id}>
              <header>
                <h3 id={id}>
                  <a href={`#${id}`}>
                    {series && (
                      <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M3 7V5a1 1 0 0 1 1-1h5l3 3h8a1 1 0 0 1 1 1v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Zm0 3h18" />
                      </svg>
                    )}
                    {name}
                  </a>
                </h3>
                {series && sameYear && <span>{year}</span>}
              </header>
              <ul className={series ? "series" : undefined}>
                {entries.map(post => (
                  <li key={post.slug}>
                    <Link href={`/writing/${post.slug}`}>
                      <span>{post.title}</span>
                      <time dateTime={post.date}>{formatDate(post.date, !sameYear)}</time>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </section>
    </>
  );
}
