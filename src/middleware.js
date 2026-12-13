import { defineMiddleware } from 'astro:middleware';

// Site bir donem .html uzantili adreslerle yayindaydi.
// O adreslere gelen herkesi kalici olarak temiz adrese gonderiyoruz.
export const onRequest = defineMiddleware((context, next) => {
  const { pathname, search } = context.url;

  if (pathname.length > 5 && pathname.endsWith('.html')) {
    const clean = pathname.slice(0, -'.html'.length);
    return context.redirect((clean === '/index' ? '/' : clean) + search, 301);
  }

  if (pathname.length > 1 && pathname.endsWith('/')) {
    return context.redirect(pathname.replace(/\/+$/, '') + search, 301);
  }

  return next();
});
