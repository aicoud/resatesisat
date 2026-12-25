// ============================================================================
// VERİ KATMANI
// Sayfa açılırken derleme anındaki anlık görüntüyle çalışır, hemen ardından
// Wix CMS'ten canlı veriyi çekip aynı nesneleri yerinde günceller. Böylece
// CMS'te yapılan bir değişiklik için siteyi yeniden derlemek gerekmiyor.
// ============================================================================

import snapshot from '../data/snapshot.json';

export const WIX_CLIENT_ID = '5abc5883-9378-4895-aa05-8e8407cea155';
const TOKEN_URL = 'https://www.wixapis.com/oauth2/token';
const QUERY_URL = 'https://www.wixapis.com/data/v2/items/query';
const INSERT_URL = 'https://www.wixapis.com/data/v2/items';
const TOKEN_KEY = 'resa_wix_visitor';

export const SITE_INFO = { ...snapshot.siteInfo };
export const QUICK_ISSUES = [...snapshot.quickIssues];
export const SERVICES = [...snapshot.services];
export const AREAS = {
  hubAndNear: [...snapshot.areas.hubAndNear],
  allEuropeanDistricts: [...snapshot.areas.allEuropeanDistricts],
  regions: [...snapshot.areas.regions]
};
export const REVIEWS = [...snapshot.reviews];
export const FAQS = [...snapshot.faqs];
export const BLOG_POSTS = [...snapshot.blogPosts];

const listeners = new Set();
export const onDataChange = (fn) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};
const notify = () => listeners.forEach((fn) => fn());

const refill = (target, items) => {
  target.length = 0;
  items.forEach((item) => target.push(item));
};

// --- Ziyaretçi oturumu (client id herkese açık, gizli anahtar değil) ---
let tokenPromise = null;

const readStoredToken = () => {
  try {
    const raw = window.localStorage.getItem(TOKEN_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && parsed.token && parsed.expiresAt > Date.now() + 60000) return parsed.token;
  } catch (err) {
    /* depolama kapalı olabilir, sorun değil */
  }
  return null;
};

const storeToken = (token, expiresInSeconds) => {
  try {
    window.localStorage.setItem(
      TOKEN_KEY,
      JSON.stringify({ token, expiresAt: Date.now() + (expiresInSeconds || 14400) * 1000 })
    );
  } catch (err) {
    /* depolama kapalı olabilir, sorun değil */
  }
};

export const getVisitorToken = () => {
  if (typeof window === 'undefined') return Promise.resolve(null);
  const stored = readStoredToken();
  if (stored) return Promise.resolve(stored);
  if (tokenPromise) return tokenPromise;

  tokenPromise = fetch(TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ clientId: WIX_CLIENT_ID, grantType: 'anonymous' })
  })
    .then((res) => {
      if (!res.ok) throw new Error('token ' + res.status);
      return res.json();
    })
    .then((json) => {
      storeToken(json.access_token, json.expires_in);
      return json.access_token;
    })
    .catch((err) => {
      tokenPromise = null;
      throw err;
    });

  return tokenPromise;
};

const queryCollection = async (dataCollectionId, sortField) => {
  const token = await getVisitorToken();
  const body = {
    dataCollectionId,
    query: { paging: { limit: 100 } }
  };
  if (sortField) body.query.sort = [{ fieldName: sortField, order: 'ASC' }];

  const res = await fetch(QUERY_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: token },
    body: JSON.stringify(body)
  });
  if (!res.ok) throw new Error(dataCollectionId + ' ' + res.status);
  const json = await res.json();
  return (json.dataItems || []).map((item) => item.data);
};

export const insertItem = async (dataCollectionId, data) => {
  const token = await getVisitorToken();
  const res = await fetch(INSERT_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: token },
    body: JSON.stringify({ dataCollectionId, dataItem: { data } })
  });
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(dataCollectionId + ' insert ' + res.status + ' ' + text.slice(0, 180));
  }
  return res.json();
};

const toAreas = (rows) => ({
  hubAndNear: rows
    .filter((r) => r.kind === 'hub')
    .map((r) => ({ name: r.name, time: r.time, note: r.note })),
  allEuropeanDistricts: rows.filter((r) => r.kind === 'district').map((r) => r.name),
  regions: rows
    .filter((r) => r.kind === 'region')
    .map((r) => ({ title: r.name, time: r.time, districts: r.districts }))
});

const unwrap = (value) => {
  if (!value) return [];
  if (Array.isArray(value)) return value;
  if (Array.isArray(value.items)) return value.items;
  return [];
};

export const refreshFromCms = async () => {
  if (typeof window === 'undefined') return;
  try {
    const [siteInfo, quickIssues, services, areas, reviews, faqs, blogPosts] = await Promise.all([
      queryCollection('SiteInfo'),
      queryCollection('QuickIssues', 'sortOrder'),
      queryCollection('Services', 'sortOrder'),
      queryCollection('Areas', 'sortOrder'),
      queryCollection('Reviews', 'sortOrder'),
      queryCollection('Faqs', 'sortOrder'),
      queryCollection('BlogPosts', 'sortOrder')
    ]);

    if (siteInfo[0]) Object.assign(SITE_INFO, siteInfo[0]);

    if (quickIssues.length) {
      refill(
        QUICK_ISSUES,
        quickIssues.map((r) => ({
          id: r.issueId,
          label: r.label,
          advice: r.advice,
          time: r.time,
          slug: r.slug,
          waText: r.waText
        }))
      );
    }

    if (services.length) {
      refill(
        SERVICES,
        services.map((r) => ({
          ...r,
          faqs: unwrap(r.faqs),
          article: unwrap(r.article),
          whenToCall: r.whenToCall || [],
          steps: r.steps || []
        }))
      );
    }

    if (areas.length) {
      const next = toAreas(areas);
      refill(AREAS.hubAndNear, next.hubAndNear);
      refill(AREAS.allEuropeanDistricts, next.allEuropeanDistricts);
      refill(AREAS.regions, next.regions);
    }

    if (reviews.length) refill(REVIEWS, reviews);
    if (faqs.length) refill(FAQS, faqs.map((r) => ({ q: r.question, a: r.answer })));
    if (blogPosts.length) {
      refill(
        BLOG_POSTS,
        blogPosts.map((r) => ({ ...r, sections: unwrap(r.sections), tags: r.tags || [] }))
      );
    }

    notify();
  } catch (err) {
    // Canlı veri alınamazsa derleme anındaki içerik ekranda kalır.
    if (typeof console !== 'undefined') console.warn('CMS yenilenemedi:', err.message);
  }
};
