import { evaluate } from "@mdx-js/mdx";
import rehypeShiki from "@shikijs/rehype";
import * as runtime from "react/jsx-runtime";
import rehypeSlug from "rehype-slug";
import * as examples from "./deployment-examples";
import * as scheduling from "./scheduling-examples";
import * as hosting from "./hosting-examples";
import remarkGfm from "remark-gfm";

export async function ArticleBody({ source }: { source: string }) {
  const { default: Content } = await evaluate(source, {
    ...runtime,
    remarkPlugins: [remarkGfm],
    rehypePlugins: [
      rehypeSlug,
      [rehypeShiki, {
        themes: { light: "github-light", dark: "github-dark" },
        langs: ["typescript", "javascript", "tsx", "json", "bash", "sql", "yaml", "diff"],
        fallbackLanguage: "text",
      }],
    ],
  });

  return <div className="prose"><Content components={{ ...examples, ...scheduling, ...hosting }} /></div>;
}
