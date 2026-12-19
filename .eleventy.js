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

  return {
    dir: {
      input: "site",
      output: "dist"
    },
    htmlTemplateEngine: "njk",
    markdownTemplateEngine: "njk"
  };
}
