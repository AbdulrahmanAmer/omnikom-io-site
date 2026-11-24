import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { page } from "./lib/schema";

/** One JSON file per page, written by the content agent (doc/build/content-contract.md). The site builder never writes them. */
export const collections = {
  pages: defineCollection({
    loader: glob({ pattern: "*.json", base: "./src/content/pages" }),
    schema: page,
  }),
};
