import snapshot from '../data/snapshot.json';

export const SITE_URL = 'https://www.resatesisat.com';
export const BRAND = 'Resa Tesisat';
export const S = snapshot.siteInfo;
export { snapshot };

const businessNode = {
  '@type': 'Plumber',
  '@id': `${SITE_URL}/#business`,
  name: BRAND,
  url: SITE_URL,
  telephone: ['+905333446704', '+905363942863'],
  image: S.heroImage,
  logo: `${SITE_URL}/assets/logo.png`,
  priceRange: '₺₺',
  address: {
    '@type': 'PostalAddress',
    streetAddress: 'Battalgazi Mahallesi, Doğa Sokak No:1 Dükkan 1',
    addressLocality: 'Esenyurt',
    addressRegion: 'İstanbul',
    addressCountry: 'TR'
  },
  areaServed: snapshot.areas.allEuropeanDistricts.map((d) => ({
    '@type': 'City',
    name: `${d}, İstanbul`
  })),
  openingHoursSpecification: [
    {
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
      opens: '00:00',
      closes: '23:59'
    }
  ],
  makesOffer: snapshot.services.map((s) => ({
    '@type': 'Offer',
    itemOffered: { '@type': 'Service', name: s.title, url: `${SITE_URL}/hizmet/${s.slug}` }
  }))
};

const faqNode = (pairs) => ({
  '@type': 'FAQPage',
  mainEntity: pairs.map((f) => ({
    '@type': 'Question',
    name: f.q,
    acceptedAnswer: { '@type': 'Answer', text: f.a }
  }))
});

export const buildSchema = ({ path, service, post }) => {
  const graph = [businessNode];
  if (service) {
    graph.push({
      '@type': 'Service',
      name: service.title,
      serviceType: service.title,
      description: service.shortDesc,
      url: `${SITE_URL}${path}`,
      provider: { '@id': `${SITE_URL}/#business` },
      areaServed: { '@type': 'AdministrativeArea', name: 'İstanbul Avrupa Yakası' }
    });
    if (service.faqs && service.faqs.length) graph.push(faqNode(service.faqs));
  } else if (post) {
    graph.push({
      '@type': 'BlogPosting',
      headline: post.title,
      description: post.excerpt,
      image: post.image,
      url: `${SITE_URL}${path}`,
      inLanguage: 'tr-TR',
      author: { '@id': `${SITE_URL}/#business` },
      publisher: { '@id': `${SITE_URL}/#business` },
      keywords: (post.tags || []).join(', ')
    });
  } else {
    graph.push(faqNode(snapshot.faqs));
  }
  return { '@context': 'https://schema.org', '@graph': graph };
};
