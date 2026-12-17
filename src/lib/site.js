import pagesData from '../data/pages.json';
import heroes from '../data/heroes.json';

export const SITE = {
  brand: 'Water Damage Restoration Midvale',
  domain: 'waterdamagerestorationmidvale.site',
  base: 'https://waterdamagerestorationmidvale.site',
  phone: '(385) 488-1110',
  tel: 'tel:+13854881110',
  city: 'Midvale', state: 'UT', zip: '84047',
};
export const pages = pagesData.pages;
export const bySlug = new Map(pages.map((p) => [p.slug, p]));
export function canonicalFor(slug) { return `${SITE.base}${slug === '/' ? '/' : slug}`; }

const CITY = { murray:'Murray', sandy:'Sandy', 'cottonwood-heights':'Cottonwood Heights',
  'west-jordan':'West Jordan', taylorsville:'Taylorsville', 'south-jordan':'South Jordan' };
const LABELS = {
  '/':'Home','/about/':'About','/contact/':'Contact','/service-areas/':'Service Areas',
  '/privacy-policy/':'Privacy Policy',
  '/emergency-water-removal/':'Emergency Water Removal',
  '/burst-pipe-water-damage/':'Burst Pipes and Leaks',
  '/flood-damage-restoration/':'Flooded Basements',
  '/structural-drying/':'Drying and Mitigation',
  '/sewage-cleanup/':'Sewage Cleanup','/mold-remediation/':'Mold Remediation',
  '/fire-damage-restoration/':'Fire and Smoke Damage',
  '/crime-scene-biohazard-cleanup/':'Biohazard Cleanup',
  '/hoarding-cleanup/':'Hoarding Cleanup',
  '/commercial-water-damage/':'Commercial Water Damage',
  '/insurance-claims-help/':'Insurance Claim Help',
};
export function labelFor(page) {
  if (LABELS[page.slug]) return LABELS[page.slug];
  const parts = page.slug.split('/').filter(Boolean);
  if (parts[0] === 'areas') return CITY[parts[1]] || parts[1];
  return parts[parts.length - 1];
}
const pick = (slugs) => slugs.map((s) => bySlug.get(s)).filter(Boolean);
export const servicePages = pick([
  '/emergency-water-removal/','/burst-pipe-water-damage/','/flood-damage-restoration/',
  '/structural-drying/','/sewage-cleanup/','/mold-remediation/','/fire-damage-restoration/',
  '/crime-scene-biohazard-cleanup/','/hoarding-cleanup/','/commercial-water-damage/',
  '/insurance-claims-help/']);
export const areaPages = pick([
  '/areas/sandy/','/areas/murray/','/areas/west-jordan/','/areas/south-jordan/',
  '/areas/taylorsville/','/areas/cottonwood-heights/']);
export const AREA_CITIES = ['Midvale','Sandy','Murray','West Jordan','South Jordan','Taylorsville','Cottonwood Heights'];

export function plainText(segments) { return segments.map((s) => s.t).join(''); }
export function faqPairs(page) {
  const pairs = []; const blocks = page.blocks;
  for (let i = 0; i < blocks.length; i++) {
    const b = blocks[i];
    if (b.type === 'h3' && b.faq && blocks[i + 1]?.type === 'p')
      pairs.push({ q: b.text, a: plainText(blocks[i + 1].segments) });
  }
  return pairs;
}
const BIZ_ID = `${SITE.base}/#business`;
const SITE_ID = `${SITE.base}/#website`;
const SERVICE_TYPE = {
  '/emergency-water-removal/':'Emergency water removal',
  '/burst-pipe-water-damage/':'Burst pipe and leak water damage cleanup',
  '/flood-damage-restoration/':'Flood cleanup and flooded basement cleanup',
  '/structural-drying/':'Water mitigation and structural drying',
  '/sewage-cleanup/':'Sewage backup cleanup',
  '/mold-remediation/':'Mold remediation',
  '/fire-damage-restoration/':'Fire and smoke damage cleanup',
  '/crime-scene-biohazard-cleanup/':'Biohazard and crime scene cleanup',
  '/hoarding-cleanup/':'Hoarding cleanup',
  '/commercial-water-damage/':'Commercial water damage restoration',
  '/insurance-claims-help/':'Water damage insurance claim help',
};
/** Schema per Dec 2026 plan: HomeAndConstructionBusiness (no streetAddress —
 *  no staffed address confirmed), Service per page, BreadcrumbList,
 *  FAQPage extracted from the same blocks that render. */
export function jsonLd(page) {
  const slug = page.slug, canonical = canonicalFor(slug), graph = [];
  const isHome = slug === '/';
  const areaCity = slug.startsWith('/areas/') ? CITY[slug.split('/').filter(Boolean)[1]] : null;
  const hero = heroes[slug];
  const heroUrl = hero ? `${SITE.base}/images/${hero.file}` : null;
  const bizRef = { '@id': BIZ_ID };
  graph.push({ '@type':'WebSite','@id':SITE_ID,name:SITE.brand,url:`${SITE.base}/`,inLanguage:'en-US',publisher:bizRef });
  graph.push({
    '@type':'HomeAndConstructionBusiness','@id':BIZ_ID,name:SITE.brand,
    url:`${SITE.base}/`,telephone:'+1-385-488-1110',logo:`${SITE.base}/favicon.svg`,
    ...(heroes['/'] ? { image:`${SITE.base}/images/${heroes['/'].file}` } : {}),
    openingHoursSpecification:{ '@type':'OpeningHoursSpecification',
      dayOfWeek:['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'],
      opens:'00:00',closes:'23:59' },
    areaServed: AREA_CITIES.map((c) => ({ '@type':'City',name:`${c}, UT` })),
  });
  let breadcrumb = null;
  if (!isHome) {
    const crumbs = [{ name:'Home', item:`${SITE.base}/` }];
    if (areaCity) {
      crumbs.push({ name:'Service Areas', item:`${SITE.base}/service-areas/` });
      crumbs.push({ name:areaCity, item:canonical });
    } else crumbs.push({ name:labelFor(page), item:canonical });
    breadcrumb = { '@type':'BreadcrumbList','@id':`${canonical}#breadcrumb`,
      itemListElement: crumbs.map((c,i) => ({ '@type':'ListItem',position:i+1,name:c.name,item:c.item })) };
  }
  graph.push({ '@type':'WebPage','@id':`${canonical}#webpage`,url:canonical,
    name:page.seo_title,description:page.meta_description,inLanguage:'en-US',
    isPartOf:{ '@id':SITE_ID },about:bizRef,
    ...(heroUrl ? { primaryImageOfPage:{ '@type':'ImageObject',url:heroUrl } } : {}),
    ...(breadcrumb ? { breadcrumb:{ '@id':`${canonical}#breadcrumb` } } : {}),
    ...(page.lastmod ? { dateModified:page.lastmod } : {}) });
  if (breadcrumb) graph.push(breadcrumb);
  if (areaCity) {
    graph.push({ '@type':'Service','@id':`${canonical}#service`,
      name:`Water damage restoration in ${areaCity}, UT`,serviceType:'Water damage restoration',
      provider:bizRef,areaServed:{ '@type':'City',name:`${areaCity}, UT` },url:canonical,
      ...(heroUrl ? { image:heroUrl } : {}) });
  } else if (SERVICE_TYPE[slug]) {
    graph.push({ '@type':'Service','@id':`${canonical}#service`,
      name:SERVICE_TYPE[slug],serviceType:SERVICE_TYPE[slug],provider:bizRef,
      areaServed: AREA_CITIES.map((c) => ({ '@type':'City',name:`${c}, UT` })),
      url:canonical, ...(heroUrl ? { image:heroUrl } : {}) });
  } else if (slug === '/about/') {
    graph.push({ '@type':'AboutPage','@id':`${canonical}#aboutpage`,name:page.seo_title,url:canonical,isPartOf:{ '@id':SITE_ID },mainEntity:bizRef });
  } else if (slug === '/contact/') {
    graph.push({ '@type':'ContactPage','@id':`${canonical}#contactpage`,name:page.seo_title,url:canonical,isPartOf:{ '@id':SITE_ID },mainEntity:bizRef });
  } else if (slug === '/service-areas/') {
    graph.push({ '@type':'CollectionPage','@id':`${canonical}#collectionpage`,name:page.seo_title,url:canonical,isPartOf:{ '@id':SITE_ID },about:bizRef });
  }
  const faqs = faqPairs(page);
  if (faqs.length) graph.push({ '@type':'FAQPage','@id':`${canonical}#faq`,isPartOf:{ '@id':SITE_ID },
    mainEntity: faqs.map((f) => ({ '@type':'Question',name:f.q,acceptedAnswer:{ '@type':'Answer',text:f.a } })) });
  return { '@context':'https://schema.org','@graph':graph };
}
