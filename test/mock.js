import http from 'node:http';

/* Máy chủ giả: Google OAuth + Calendar + Drive, PubMed (NCBI), Gemini. Chỉ dùng cho kiểm thử. */
export function startMock() {
  const calls = [];
  let expires = 3600;
  let nextUser = { sub: 'u1', email: 'bs.a@example.com', name: 'BS A', picture: 'https://example.com/a.jpg', email_verified: true };
  const events = [];
  const files = [];
  let pubmedXml = null;
  let fotmobOk = true;

  const server = http.createServer(async (req, res) => {
    const chunks = [];
    for await (const c of req) chunks.push(c);
    const raw = Buffer.concat(chunks);
    const url = new URL(req.url, 'http://x');
    const rec = { method: req.method, path: url.pathname, q: Object.fromEntries(url.searchParams), auth: req.headers.authorization, ct: req.headers['content-type'], body: raw };
    calls.push(rec);
    const json = (code, o) => { res.writeHead(code, { 'content-type': 'application/json' }); res.end(JSON.stringify(o)); };
    const body = () => { try { return JSON.parse(raw.toString()); } catch { return {}; } };

    if (url.pathname === '/o/oauth2/v2/auth') {
      const ru = new URL(url.searchParams.get('redirect_uri'));
      ru.searchParams.set('code', 'abc'); ru.searchParams.set('state', url.searchParams.get('state'));
      res.writeHead(302, { location: ru.toString().replace('http://app.test', process.env.TEST_APP_BASE || 'http://app.test') }); return res.end();
    }
    if (url.pathname === '/token') {
      const f = new URLSearchParams(raw.toString());
      if (f.get('grant_type') === 'refresh_token' && f.get('refresh_token') !== 'RT-' + nextUser.sub) return json(400, { error: 'invalid_grant' });
      return json(200, { access_token: 'AT-' + nextUser.sub + '-' + calls.length, refresh_token: 'RT-' + nextUser.sub, expires_in: expires });
    }
    if (url.pathname === '/revoke') return json(200, {});
    if (url.pathname === '/v1/userinfo') return json(200, nextUser);

    if (url.pathname === '/calendar/v3/users/me/calendarList') {
      return json(200, { items: [{ id: 'family1@group.calendar.google.com', summary: 'Gia đình' }, { id: nextUser.email, summary: nextUser.name, primary: true, accessRole: 'owner' }] });
    }
    if (url.pathname.startsWith('/calendar/v3/calendars/') && url.pathname.includes('/events')) {
      const parts = url.pathname.split('/');
      if (req.method === 'GET') return json(200, { items: events.filter((e) => !e.deleted), nextPageToken: undefined });
      if (req.method === 'POST') { const e = { id: 'ev' + (events.length + 1), htmlLink: 'https://calendar.google.com/e/' + (events.length + 1), status: 'confirmed', ...body() }; events.push(e); return json(200, e); }
      if (req.method === 'DELETE') { const e = events.find((x) => x.id === parts[parts.length - 1]); if (!e) return json(404, { error: { message: 'Not Found' } }); e.deleted = true; res.writeHead(204); return res.end(); }
    }
    if (url.pathname === '/drive/v3/files' && req.method === 'POST') {
      const f = { id: 'f' + (files.length + 1), webViewLink: 'https://drive.google.com/file/d/f' + (files.length + 1) + '/view', ...body() }; files.push(f); return json(200, f);
    }
    if (url.pathname === '/upload/drive/v3/files' && req.method === 'POST') {
      const f = { id: 'f' + (files.length + 1), webViewLink: 'https://drive.google.com/file/d/f' + (files.length + 1) + '/view', name: 'uploaded', raw: raw.toString('latin1') }; files.push(f); return json(200, f);
    }
    if (url.pathname === '/drive/v3/files' && req.method === 'GET') return json(200, { files: files.map(({ raw: _r, ...x }) => x) });

    // 20 đội giả: đội i thắng 19-i, thua i (mỗi trận 1-0), nên tổng thắng = tổng thua, bàn thắng = bàn thua
    const teams = Array.from({ length: 20 }, (_, i) => ({ id: 100 + i, name: i === 0 ? 'Arsenal' : i === 1 ? 'Manchester City' : 'Team [' + i + ']', wins: 19 - i, draws: 0, losses: i, pts: (19 - i) * 3 }));
    if (url.pathname === '/leagues/47/table/premier-league') {
      if (!fotmobOk) { res.writeHead(403); return res.end('blocked'); }
      const d = { table: [{ data: { legend: [{ title: 'Champions League', indices: [0, 1, 2, 3] }, { title: 'Relegation', indices: [17, 18, 19] }], table: { all: teams.map((x) => ({ ...x, scoresStr: x.wins + '-' + x.losses })) } }, teamForm: { 100: ['W', 'D', 'L', 'W', 'W'].map((resultString) => ({ resultString })) } }] };
      res.writeHead(200, { 'content-type': 'text/html' });
      return res.end('<html><script id="__NEXT_DATA__" type="application/json">' + JSON.stringify({ props: { pageProps: d } }) + '</script></html>');
    }
    if (url.pathname === '/apis/v2/sports/soccer/eng.1/standings') {
      return json(200, { children: [{ standings: { entries: teams.map((x, i) => ({ team: { displayName: x.name }, note: i > 16 ? { description: 'Relegation' } : undefined, stats: Object.entries({ rank: i + 1, wins: x.wins, ties: 0, losses: x.losses, pointsFor: x.wins, pointsAgainst: x.losses, points: x.pts }).map(([name, value]) => ({ name, value })) })).reverse() } }] });
    }

    if (url.pathname === '/eutils/esearch.fcgi') return json(200, { esearchresult: { count: '2', idlist: ['111', '222'] } });
    if (url.pathname === '/eutils/efetch.fcgi') {
      res.writeHead(200, { 'content-type': 'text/xml' });
      if (pubmedXml) return res.end(pubmedXml);
      return res.end(`<?xml version="1.0"?><PubmedArticleSet>
<PubmedArticle><MedlineCitation><PMID Version="1">111</PMID><Article><Journal><Title>Surgical Endoscopy</Title><ISOAbbreviation>Surg Endosc</ISOAbbreviation><JournalIssue><PubDate><Year>2026</Year><Month>Dec</Month><Day>03</Day></PubDate></JournalIssue></Journal><ArticleTitle>TAPP versus TEP &amp; outcomes</ArticleTitle><Abstract><AbstractText Label="BACKGROUND">Hernia repair.</AbstractText><AbstractText Label="RESULTS">No difference.</AbstractText></Abstract><AuthorList><Author><LastName>Nguyen</LastName><Initials>M</Initials></Author><Author><LastName>Tran</LastName><Initials>A</Initials></Author></AuthorList></Article></MedlineCitation><PubmedData><ArticleIdList><ArticleId IdType="pubmed">111</ArticleId><ArticleId IdType="doi">10.1/abc</ArticleId></ArticleIdList></PubmedData></PubmedArticle>
<PubmedArticle><MedlineCitation><PMID Version="1">222</PMID><Article><Journal><Title>Hernia</Title><ISOAbbreviation>Hernia</ISOAbbreviation><JournalIssue><PubDate><Year>2026</Year></PubDate></JournalIssue></Journal><ArticleTitle>Mesh fixation</ArticleTitle></Article></MedlineCitation><PubmedData><ArticleIdList><ArticleId IdType="pubmed">222</ArticleId></ArticleIdList></PubmedData></PubmedArticle>
</PubmedArticleSet>`);
    }

    const gm = /^\/v1beta\/models\/([^/:]+):generateContent$/.exec(url.pathname);
    if (gm) {
      const b = body();
      const last = b.contents[b.contents.length - 1];
      const hasToolResult = last.parts.some((x) => x.functionResponse);
      const decl = b.tools && b.tools[0].functionDeclarations;
      if (decl && !hasToolResult) {
        return json(200, { candidates: [{ finishReason: 'STOP', content: { role: 'model', parts: [{ text: 'Đang thêm. ' }, { functionCall: { id: 'g1', name: decl[0].name, args: { title: 'Họp khoa' } }, thoughtSignature: 'sig1' }] } }] });
      }
      const imgs = last.parts.filter((x) => x.inlineData).length;
      const schemaOk = decl ? JSON.stringify(decl[0].parameters) : '';
      return json(200, { candidates: [{ finishReason: 'STOP', content: { role: 'model', parts: [{ text: `model=${gm[1]};images=${imgs};n=${b.contents.length}${hasToolResult ? ';fr=' + JSON.stringify(last.parts[0].functionResponse) + ';sig=' + JSON.stringify(b.contents.flatMap((c) => c.parts).find((p) => p.functionCall)?.thoughtSignature) : ''}` }] } }] });
    }
    json(404, { error: { message: 'mock: ' + url.pathname } });
  });

  return new Promise((ok) => server.listen(0, '127.0.0.1', () => {
    const port = server.address().port;
    ok({
      port, base: `http://127.0.0.1:${port}`, calls, events, files,
      setExpires: (n) => { expires = n; },
      setFotmob: (v) => { fotmobOk = v; },
      setPubmedXml: (x) => { pubmedXml = x; },
      setUser: (u) => { nextUser = { email_verified: true, picture: '', ...u }; },
      close: () => server.close(),
    });
  }));
}
