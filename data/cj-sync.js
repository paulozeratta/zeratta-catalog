'use strict';
/* Importação segura de múltiplas abas CJ. Exige Fall/Winter + Accs para impedir sincronização parcial. */
const CJ_SHEET_ID='1VK3Q6wIYbjOpqsS1RhyD7mqwmraLlegehcPAQKDg_RA';
// Itens removidos por decisão da ZERATTA; não reimportar da planilha CJ.
const CJ_EXCLUDED_IDS=new Set(['cj-1447860782342737920','cj-2611090929201605000']);
let cjPendingProducts=null;
function cjCsvParse(raw){
 const text=String(raw||'').replace(/^\uFEFF/,'');
 const rows=[];let row=[],cell='',quoted=false;
 for(let i=0;i<text.length;i++){
  const c=text[i];
  if(quoted){if(c==='"'&&text[i+1]==='"'){cell+='"';i++}else if(c==='"')quoted=false;else cell+=c}
  else if(c==='"')quoted=true;
  else if(c===','){row.push(cell);cell=''}
  else if(c==='\n'||c==='\r'){if(c==='\r'&&text[i+1]==='\n')i++;row.push(cell);if(row.some(x=>x.trim()))rows.push(row);row=[];cell=''}
  else cell+=c;
 }
 row.push(cell);if(row.some(x=>x.trim()))rows.push(row);
 return rows;
}
function cjUrlToItem(url,category,number){
 if(!validSupplierUrl(url))throw Error('URL não é de produto CJ: '+url);
 const path=new URL(url).pathname;
 const m=path.match(/^\/product\/(.+)-p-([a-z0-9-]+)\.html$/i);
 if(!m)throw Error('Formato de URL CJ inválido: '+url);
 const id='cj-'+m[2].toLowerCase(),old=byId.get(id);
 const fromSlug=m[1].replace(/-/g,' ').replace(/\bmens\b/ig,"Men's").replace(/\bpu\b/ig,'PU')
  .replace(/\s+/g,' ').trim().replace(/\b[a-z]/g,x=>x.toUpperCase()).replace(/Men'S/g,"Men's");
 return {id,number,shopTitle:old?.shopTitle||fromSlug,before:old?.before||fromSlug,
  shopHandle:old?.shopHandle||'',storeUrl:old?.storeUrl||'',adminUrl:old?.adminUrl||'',sourceUrl:url,image:old?.image||'',
  status:old?.status||'MINERADO',category,origin:old?.origin||'Novo',date:old?.date||'2026-11-30',
  price:old?.price??null,priceMax:old?.priceMax??null,cost:old?.cost??null,variants:old?.variants??null,sourceOriginalNumbers:old?.sourceOriginalNumbers||[],
  supplierNumber:old?.supplierNumber??null,confidence:old?.confidence||'cj_link',issues:old?.issues||[],freight:old?.freight??null,
  notes:old?.notes||'',supplierSKU:old?.supplierSKU||'',unitCostWorstVariant:old?.unitCostWorstVariant??null,
  shopifyPublishedPrice:old?.shopifyPublishedPrice??null,shopifyPublishedCompareAt:old?.shopifyPublishedCompareAt??null,
  originalShopifyPrice:old?.originalShopifyPrice??null,recommendedSale:old?.recommendedSale??null,
  shopifyPriceSource:old?.shopifyPriceSource||'Planilha CJ · custos e preços não informados',shopifyLinkedAt:old?.shopifyLinkedAt||null,imageSource:old?.imageSource||null};
}
function cjNormalizeCategory(raw){
 const value=String(raw||'').replace(/\s*\(\d+\)\s*$/,'').trim().toUpperCase();
 return value==='BOOTS'?'LEATHER BOOTS':value;
}
function cjReadSheetFiles(files){
 if(!Array.isArray(files)||!files.length)throw Error('Selecione os CSVs das abas Fall/Winter e Accs.');
 const products=[],seen=new Set(),duplicates=new Set(),categories=new Set();
 for(const file of files){
  const rows=file.rows;
  if(!Array.isArray(rows)||rows.length<2)continue;
  const headers=rows[0]||[];
  for(let col=0;col<headers.length;col++){
   const raw=String(headers[col]||'').replace(/\s*\(\d+\)\s*$/,'').trim();
   if(!raw||/adicionar depois/i.test(raw))continue;
   const category=cjNormalizeCategory(raw);
   categories.add(raw.toUpperCase());
   for(const row of rows.slice(1)){
    const url=String(row[col]||'').trim();if(!url)continue;
    const item=cjUrlToItem(url,category,products.length+1);
    if(CJ_EXCLUDED_IDS.has(item.id))continue;
    if(seen.has(item.id)){duplicates.add(item.id);continue;}
    seen.add(item.id);products.push(item);
   }
  }
 }
 const hasFall=[...categories].some(x=>/HOODIES|LEATHER JACKET|BOOTS|PUFFER|SWEATER|SWEATSHIRTS/.test(x));
 const hasAccs=[...categories].some(x=>/SUNGLASSES|WALLETS|BELTS/.test(x));
 if(!hasFall||!hasAccs)throw Error('Importação parcial bloqueada. Selecione juntos os CSVs Fall/Winter e Accs; Summer é opcional.');
 if(duplicates.size)throw Error('IDs CJ duplicados entre abas: '+[...duplicates].slice(0,10).join(', '));
 if(!products.length)throw Error('Não há links de produto CJ nas abas selecionadas.');
 return products;
}
function cjApplyCatalog(next,message){
 const oldKey=PRODUCTS.map(p=>p.id+'|'+p.category+'|'+p.sourceUrl).join('\n');
 const newKey=next.map(p=>p.id+'|'+p.category+'|'+p.sourceUrl).join('\n');
 if(oldKey===newKey)return false;
 PRODUCTS.splice(0,PRODUCTS.length,...next);
 byId.clear();for(const p of PRODUCTS)byId.set(p.id,p);
 for(const id of Object.keys(state.saved))if(!byId.has(id))delete state.saved[id];
 for(const name of ['dirty','linkDirty','pricingDirty']){
  for(const id of Object.keys(cloud[name]))if(!byId.has(id))delete cloud[name][id];
 }
 cloudPersistDirty();persist();
 state.search='';state.category='';state.origin='';state.audit='';
 $('search').value='';$('origin').value='';$('audit').value='';
 const category=$('category');
 category.innerHTML='<option value="">Todas as categorias</option>';
 for(const name of [...new Set(PRODUCTS.map(p=>p.category))]){
  const opt=document.createElement('option');opt.value=name;
  opt.textContent=name+' ('+PRODUCTS.filter(p=>p.category===name).length+')';category.append(opt);
 }
 refreshCatalogMetrics();
 $('visible-total').textContent=' / '+PRODUCTS.length;
 render();
 $('sheet-sync-status').textContent=message+' · '+PRODUCTS.length+' produtos, '+new Set(PRODUCTS.map(p=>p.category)).size+' categorias. Fretes individuais mantidos sem preenchimento.';
 return true;
}
$('sheet-csv-btn').addEventListener('click',()=>$('sheet-csv-file').click());
$('sheet-csv-file').addEventListener('change',async e=>{
 const files=[...e.target.files||[]];if(!files.length)return;
 try{
  const imported=[];
  for(const file of files)imported.push({name:file.name,rows:cjCsvParse(await file.text())});
  const next=cjReadSheetFiles(imported);
  cjApplyCatalog(next,'CSV das abas Fall/Winter + Accs carregado');
  cjPendingProducts=next;
  $('sheet-publish-btn').disabled=false;
  $('sheet-sync-status').textContent='CSV importado: '+next.length+' produtos elegíveis. Clique Publicar catálogo no GitHub para atualizar a versão compartilhada. Fretes não são preenchidos automaticamente.';
  toast('Base completa carregada; clique Publicar no GitHub para sincronizar.');
 }catch(err){alert('Falha na importação: '+err.message)}
 finally{e.target.value=''}
});

$('sheet-publish-btn').addEventListener('click',async()=>{
 if(!cjPendingProducts)return;
 if(!cloud.token){alert('Conecte primeiro seu token GitHub com Contents Read/Write na seção de sincronização.');return}
 if(!confirm('Substituir a lista pública de produtos por '+cjPendingProducts.length+' itens deste CSV?'))return;
 const button=$('sheet-publish-btn');button.disabled=true;
 try{
  const url='https://api.github.com/repos/'+CLOUD_REPO+'/contents/data/products.js';
  const headers={'Authorization':'Bearer '+cloud.token,'Accept':'application/vnd.github+json',
   'X-GitHub-Api-Version':'2022-11-28'};
  const lookup=await fetch(url+'?ref=main',{headers,cache:'no-store'});
  if(!lookup.ok)throw Error('Leitura GitHub HTTP '+lookup.status);
  const meta=await lookup.json();
  const content='window.ZERATTA_PRODUCTS='+JSON.stringify(cjPendingProducts)+';\n';
  const write=await fetch(url,{method:'PUT',headers:{...headers,'Content-Type':'application/json'},
   body:JSON.stringify({message:'sync: atualizar catálogo CJ a partir da planilha CSV',
     content:cloudEncode(content),sha:meta.sha,branch:'main'})});
  if(!write.ok)throw Error('Gravação GitHub HTTP '+write.status);
  $('sheet-sync-status').textContent='Atualização enviada ao GitHub: '+cjPendingProducts.length+' produtos. A publicação do site é acionada pelo commit.';
  cjPendingProducts=null;toast('Lista publicada no GitHub.');
 }catch(err){alert('Não foi possível publicar: '+err.message);button.disabled=false}
});
$('sheet-sync-status').textContent='Base CJ publicada: '+PRODUCTS.length+' produtos. Para sincronizar, selecione juntos os CSVs Fall/Winter e Accs; Summer é opcional.';
