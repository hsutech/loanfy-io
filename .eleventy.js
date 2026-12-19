import {stackComparisons} from './cards.mjs';
export default function(eleventyConfig) {
  eleventyConfig.addPassthroughCopy({ "src/assets": "assets" });
  eleventyConfig.addPassthroughCopy({ "src/robots.txt": "robots.txt" });
  eleventyConfig.addPassthroughCopy({ "src/_redirects": "_redirects" });
  eleventyConfig.addPassthroughCopy({ "src/sitemap.xml": "sitemap.xml" });

  eleventyConfig.addTransform("mobile-comparisons", function(content) {
    if (!this.page.outputPath?.endsWith(".html") || !content.includes("loanfy.css")) return content;
    return stackComparisons(content);
  });

  return {
    dir: {
      input: "src",
      output: "dist"
    },
    htmlTemplateEngine: "njk",
    markdownTemplateEngine: "njk"
  };
}
