import {createHash} from 'node:crypto';
import {readFileSync,writeFileSync,readdirSync} from 'node:fs';
import {join} from 'node:path';

function publishAssets(output) {
  const versions = new Map();
  for (const ext of ['css', 'js']) {
    const data = readFileSync(new URL('./site/assets/site.'+ext, import.meta.url));
    const hash = createHash('sha256').update(data).digest('hex').slice(0,12);
    const file = 'choice-'+hash+'.'+ext;
    writeFileSync(join(output,'assets',file),data);
    versions.set('/assets/site.'+ext, '/assets/'+file);
  }
  for (const name of readdirSync(output,{recursive:true})) {
    if (!name.endsWith('.html')) continue;
    const path = join(output,name);
    let html = readFileSync(path,'utf8');
    for (const [source,version] of versions) html = html.replaceAll(source,version);
    writeFileSync(path,html);
  }
}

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
    publishAssets(dir.output);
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

