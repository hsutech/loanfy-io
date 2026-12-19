// The first column holds the field names, one product or loan amount per remaining column.
export function stackComparisons(html) {
  return html.replace(/<table\b[^>]*>[\s\S]*?<\/table>/gi,table=>{
    if(table.includes('table-fixed')) return table; // Already has a mobile list.
    const rows=[...table.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)].map(row=>
      [...row[1].matchAll(/<t[hd]\b[^>]*>([\s\S]*?)<\/t[hd]>/gi)].map(cell=>cell[1].trim()));
    const cols=rows[0]?.length;
    if(cols===2) return table.replace('class="w-full','class="lf-facts w-full');
    if(![4,5].includes(cols)||rows.some(row=>row.length!==cols))return table;
    const cards=rows[0].slice(1).map((title,i)=>{
      const pairs=rows.slice(1).map(row=>'<div><dt>'+row[0]+'</dt><dd>'+row[i+1]+'</dd></div>').join('');
      return '<article><h3>'+title+'</h3><dl>'+pairs+'</dl></article>';
    });
    return table.replace('class="w-full','class="lf-compare w-full')+'<div class="lf-cards">'+cards.join('')+'</div>';
  });
}
