const { fetchJson } = require('../utils/httpClient');

function imageFromPage(page) {
  const url = page.originalimage && page.originalimage.source
    ? page.originalimage.source
    : page.thumbnail && page.thumbnail.source;
  if (!url) return null;
  return {
    url,
    source: 'Wikipedia',
    license: null,
    attribution: 'Wikimedia project contributors'
  };
}

async function lookup(scientificName, options = {}) {
  const url = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(scientificName)}`;
  const request = options.fetchJson || fetchJson;
  let page;
  try {
    page = await request(url, options);
  } catch {
    // The Action API can still resolve scientific-name redirects when the summary endpoint fails.
  }

  let pageUrl = page?.content_urls?.desktop?.page || null;
  let extract = page?.type === 'disambiguation' ? null : page?.extract;
  if (!extract?.trim()) {
    const params = new URLSearchParams({
      action: 'query', titles: scientificName, redirects: '1', prop: 'extracts|info|pageprops',
      inprop: 'url', explaintext: '1', exintro: '1', exsentences: '3', format: 'json', formatversion: '2'
    });
    try {
      const response = await request(`https://en.wikipedia.org/w/api.php?${params}`, options);
      const article = response?.query?.pages?.[0];
      if (article && !article.missing && !Object.hasOwn(article.pageprops || {}, 'disambiguation')) {
        extract = article.extract;
        pageUrl = article.fullurl || pageUrl;
      }
    } catch (error) {
      if (!page) throw error;
    }
  }

  if (!extract?.trim() && !pageUrl) return null;

  return {
    title: page?.title || null,
    description: extract?.trim() ? { text: extract.trim(), source: 'Wikipedia' } : null,
    image: page ? imageFromPage(page) : null,
    url: pageUrl,
    source: pageUrl ? { name: 'Wikipedia', url: pageUrl } : null
  };
}

module.exports = {
  lookup
};
