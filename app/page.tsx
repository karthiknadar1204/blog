import Link from "next/link";
import { formatDate, getPosts } from "@/lib/posts";

export default async function Writing() {
  const posts = await getPosts();
  const years = Map.groupBy(posts, post => post.date.slice(0, 4));

  return (
    <>
      <h1>Karthik Nadar</h1>
      <section aria-labelledby="writing">
        <h2 id="writing">Writing</h2>
        {!posts.length && <p>No posts yet.</p>}
        {Array.from(years, ([year, entries]) => (
          <section className="year" key={year}>
            <h3>{year}</h3>
            <ul>
              {entries.map(post => (
                <li key={post.slug}>
                  <Link href={`/writing/${post.slug}`}>
                    <span>{post.title}</span>
                    <time dateTime={post.date}>{formatDate(post.date, false)}</time>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </section>
    </>
  );
}
