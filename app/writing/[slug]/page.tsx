import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArticleBody } from "@/components/article-body";
import { formatDate, getPosts } from "@/lib/posts";
import "./article.css";

type Props = PageProps<"/writing/[slug]">;

export const dynamicParams = false;

export async function generateStaticParams() {
  return (await getPosts()).map(({ slug }) => ({ slug }));
}

async function findPost({ params }: Props) {
  const { slug } = await params;
  return (await getPosts()).find(post => post.slug === slug) ?? notFound();
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { title, description, date } = await findPost(props);
  return {
    title,
    description,
    openGraph: { type: "article", title, description, publishedTime: date },
  };
}

export default async function Article(props: Props) {
  const post = await findPost(props);
  return (
    <article>
      <h1>{post.title}</h1>
      <time dateTime={post.date}>{formatDate(post.date, true)}</time>
      <ArticleBody source={post.content} />
      <Link className="back" href="/">All writing</Link>
    </article>
  );
}
