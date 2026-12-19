import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import { cache } from "react";
import matter from "gray-matter";

const directory = join(process.cwd(), "posts");

function publicationDate(value: unknown, file: string) {
  const date = value instanceof Date ? value.toISOString().slice(0, 10) : value;
  if (typeof date !== "string" || !/^\d{4}-\d\d-\d\d$/.test(date) ||
    !Number.isFinite(Date.parse(date)) || new Date(date).toISOString().slice(0, 10) !== date) {
    throw new Error(`${file} needs a valid date in YYYY-MM-DD format.`);
  }
  return date;
}

async function readPost(file: string) {
  const { data, content } = matter(await readFile(join(directory, file), "utf8"));
  if (data.draft) return null;

  const slug = file.slice(0, -4);
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) {
    throw new Error(`Use lowercase words separated by hyphens for ${file}.`);
  }
  if (typeof data.title !== "string" || !data.title.trim()) {
    throw new Error(`${file} needs a title.`);
  }

  return {
    slug,
    title: data.title.trim(),
    series: typeof data.series === "string" ? data.series.trim() || undefined : undefined,
    part: typeof data.part === "number" ? data.part : 0,
    date: publicationDate(data.date, file),
    description: typeof data.description === "string" ? data.description : undefined,
    content,
  };
}

export const getPosts = cache(async () => {
  const files = await readdir(directory);
  const posts = await Promise.all(files.filter(file => file.endsWith(".mdx")).map(readPost));
  return posts.filter(post => post !== null).sort((a, b) =>
    b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug)
  );
});

export function formatDate(date: string, includeYear: boolean) {
  return new Date(date).toLocaleDateString("en-US", {
    month: includeYear ? "long" : "short",
    day: "numeric",
    year: includeYear ? "numeric" : undefined,
    timeZone: "UTC",
  });
}
