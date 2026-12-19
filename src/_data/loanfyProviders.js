import {readFileSync} from 'node:fs';
const read = name => JSON.parse(readFileSync(new URL('../_includes/'+name+'.json', import.meta.url), 'utf8'));
const records=read('lf-records');
const schema=JSON.stringify(read('lf-schema'));
export default records.map(p=>({...p, related:p.relatedSlugs.map(slug=>records.find(row=>row.slug===slug)),schema:schema.replaceAll('__PROVIDER_NAME__',p.name).replaceAll('__PROVIDER_SLUG__',p.slug)}));
