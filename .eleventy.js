import {stackComparisons} from './cards.mjs';
export default function(eleventyConfig) {
  eleventyConfig.addPassthroughCopy({ "site/assets": "assets" });
  eleventyConfig.addPassthroughCopy({ "site/robots.txt": "robots.txt" });
  eleventyConfig.addPassthroughCopy({ "site/_redirects": "_redirects" });
  eleventyConfig.addPassthroughCopy({ "site/sitemap.xml": "sitemap.xml" });

  eleventyConfig.addPassthroughCopy({ "site/_headers": "_headers" });
  eleventyConfig.addTransform("mobile-comparisons", function(content) {
    if (!this.page.outputPath?.endsWith(".html") || !content.includes("site.css")) return content;
    return stackComparisons(content);
  });

  eleventyConfig.on("eleventy.after", async ({dir}) => {
    const {default: release} = await import("./site/_data/release.js");
    if (!release.enabled) return;
    const {writeFile} = await import("node:fs/promises");
    await writeFile(dir.output+"/robots.txt", "User-agent: *\nAllow: /\nSitemap: https://cumberlandfinance.com/sitemap.xml\n");
    await writeFile(dir.output+"/_headers", "/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n/apply/*\n  Cache-Control: no-store\n  X-Robots-Tag: noindex, follow\n");
  });
  return {
    dir: {
      input: "site",
      output: "dist"
    },
    htmlTemplateEngine: "njk",
    markdownTemplateEngine: "njk"
  };
}
