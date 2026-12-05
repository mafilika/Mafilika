#!/usr/bin/env node
// Optional: copies the 3 starter articles from blog-seed.json into Contentful as published entries.
// Needs: CONTENTFUL_SPACE_ID, CONTENTFUL_MANAGEMENT_TOKEN (Settings > CMA tokens), optional CONTENTFUL_ENVIRONMENT, CONTENTFUL_LOCALE.
const fs = require('fs');
const SPACE = process.env.CONTENTFUL_SPACE_ID, TOKEN = process.env.CONTENTFUL_MANAGEMENT_TOKEN;
const ENV = process.env.CONTENTFUL_ENVIRONMENT || 'master', LOCALE = process.env.CONTENTFUL_LOCALE || 'en-US';
if (!SPACE || !TOKEN) { console.error('Set CONTENTFUL_SPACE_ID and CONTENTFUL_MANAGEMENT_TOKEN'); process.exit(1); }
const base = `https://api.contentful.com/spaces/${SPACE}/environments/${ENV}`;
const headers = (extra = {}) => ({ Authorization: `Bearer ${TOKEN}`, 'Content-Type': 'application/vnd.contentful.management.v1+json', ...extra });
const L = (v) => ({ [LOCALE]: v });
(async () => {
  const { posts } = JSON.parse(fs.readFileSync(__dirname + '/blog-seed.json', 'utf8'));
  for (const p of posts) {
    const fields = { title: L(p.title), slug: L(p.slug), excerpt: L(p.excerpt), body: L(p.body), category: L(p.category),
      tags: L(p.tags), publishDate: L(p.publishDate), seoDescription: L(p.seoDescription), faq: L(p.faq) };
    const res = await fetch(`${base}/entries`, { method: 'POST', headers: headers({ 'X-Contentful-Content-Type': 'blogPost' }), body: JSON.stringify({ fields }) });
    const entry = await res.json();
    if (!res.ok) { console.error('Create failed:', p.slug, JSON.stringify(entry)); continue; }
    const pub = await fetch(`${base}/entries/${entry.sys.id}/published`, { method: 'PUT', headers: headers({ 'X-Contentful-Version': String(entry.sys.version) }) });
    console.log(pub.ok ? `Published: ${p.slug}` : `Publish failed: ${p.slug} ${await pub.text()}`);
  }
})();
