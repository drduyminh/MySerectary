import process from 'node:process';
import { GErr } from './google.js';

/* PubMed E-utilities. Đọc XML bằng biểu thức chính quy cho nhẹ CPU (Workers gói free giới hạn ~10 ms CPU mỗi lượt). */
const BASE = () => process.env.NCBI_BASE || 'https://eutils.ncbi.nlm.nih.gov/entrez/eutils';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function ncbi(path, params) {
  const q = new URLSearchParams({
    tool: 'myserectary',
    ...(process.env.NCBI_EMAIL ? { email: process.env.NCBI_EMAIL } : {}),
    ...(process.env.NCBI_API_KEY ? { api_key: process.env.NCBI_API_KEY } : {}),
    ...params,
  });
  // NCBI cho 3 yêu cầu/giây (10 nếu có API key): gặp 429 thì chờ rồi thử lại
  for (let i = 0; ; i++) {
    const r = await fetch(`${BASE()}/${path}?${q}`);
    if (r.status === 429 && i < 3) { await sleep(400 * (i + 1)); continue; }
    if (r.status === 429) throw new GErr('rate_limited', 'PubMed giới hạn tốc độ', 429);
    if (!r.ok) throw new GErr('pubmed_error', 'PubMed lỗi ' + r.status, 502);
    return r.text();
  }
}

const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" };
const dec = (s) => String(s || '').replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e) => {
  if (e[0] !== '#') return ENT[e] ?? m;
  const n = e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : +e.slice(1);
  try { return String.fromCodePoint(n); } catch { return m; }
});
const strip = (s) => dec(String(s || '').replace(/<[^>]+>/g, '')).replace(/\s+/g, ' ').trim();
const reCache = new Map();
const re = (name, g) => {
  const k = name + (g ? '/g' : '');
  if (!reCache.has(k)) reCache.set(k, new RegExp(`<${name}(\\s[^>]*)?>([\\s\\S]*?)</${name}>`, g ? 'g' : ''));
  const r = reCache.get(k); r.lastIndex = 0; return r;
};
const one = (xml, name) => { const m = re(name).exec(xml || ''); return m ? m[2] : ''; };
const all = (xml, name) => [...String(xml || '').matchAll(re(name, true))].map((m) => ({ a: m[1] || '', b: m[2] }));
const attr = (a, n) => { const m = new RegExp(`\\b${n}="([^"]*)"`).exec(a || ''); return m ? dec(m[1]) : ''; };

export async function searchArticles(a) {
  const params = {
    db: 'pubmed', term: a.query, retmode: 'json', retmax: Math.min(+a.max_results || 20, 200),
    sort: a.sort === 'pub_date' ? 'pub_date' : 'relevance',
  };
  if (a.date_from || a.date_to) {
    params.datetype = a.datetype || 'edat';
    params.mindate = a.date_from || '1900/01/01';
    params.maxdate = a.date_to || '3000';
  }
  const j = JSON.parse(await ncbi('esearch.fcgi', params));
  return { pmids: (j.esearchresult && j.esearchresult.idlist) || [], count: +(j.esearchresult && j.esearchresult.count) || 0 };
}

function date(x) {
  if (!x) return undefined;
  const y = strip(one(x, 'Year')) || (strip(one(x, 'MedlineDate')).match(/\d{4}/) || [''])[0];
  return { year: y, month: strip(one(x, 'Month')), day: strip(one(x, 'Day')) };
}

function parseArticle(pa) {
  const med = one(pa, 'MedlineCitation'), art = one(med, 'Article');
  const ids = all(one(one(pa, 'PubmedData'), 'ArticleIdList'), 'ArticleId');
  const doiEl = ids.find((i) => attr(i.a, 'IdType') === 'doi');
  const doi = doiEl ? strip(doiEl.b) : '';
  const abs = all(one(art, 'Abstract'), 'AbstractText').map((p) => {
    const lab = attr(p.a, 'Label');
    return (lab ? lab + ': ' : '') + strip(p.b);
  }).join('\n');
  const journal = one(art, 'Journal');
  const ed = all(art, 'ArticleDate').find((d) => attr(d.a, 'DateType') === 'Electronic');
  return {
    identifiers: { pmid: strip(one(med, 'PMID')), doi },
    doi,
    title: strip(one(art, 'ArticleTitle')),
    authors: all(one(art, 'AuthorList'), 'Author')
      .map((x) => ({ last_name: strip(one(x.b, 'LastName')), initials: strip(one(x.b, 'Initials')) }))
      .filter((x) => x.last_name),
    journal: { title: strip(one(journal, 'Title')), iso_abbreviation: strip(one(journal, 'ISOAbbreviation')) },
    publication_date: date(one(one(journal, 'JournalIssue'), 'PubDate')) || { year: '', month: '', day: '' },
    electronic_publication_date: ed ? date(ed.b) : undefined,
    abstract: abs,
  };
}

export async function getArticleMetadata(a) {
  const ids = (a.pmids || []).map(String).filter((x) => /^\d+$/.test(x)).slice(0, 50);
  if (!ids.length) return { articles: [] };
  const xml = await ncbi('efetch.fcgi', { db: 'pubmed', id: ids.join(','), retmode: 'xml' });
  return { articles: all(xml, 'PubmedArticle').map((p) => p.b).filter((b) => /<Article[\s>]/.test(b)).map(parseArticle) };
}

export async function callPubMed(tool, args) {
  if (tool === 'search_articles') return searchArticles(args || {});
  if (tool === 'get_article_metadata') return getArticleMetadata(args || {});
  throw new GErr('bad_request', 'Không hỗ trợ PubMed/' + tool);
}
