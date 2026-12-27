const test = require("node:test");
const assert = require("node:assert/strict");
const handler = require("../api/index");

function response() {
  return {
    headers: {}, code: 0, body: "",
    setHeader(name, value) { this.headers[name] = value; },
    status(code) { this.code = code; return this; },
    send(body) { this.body = body; return this; }
  };
}

test("plain text metadata without artwork fetch; title is not truncated", async () => {
  const previous = global.fetch;
  const oldKey = process.env.LASTFM_API_KEY;
  const oldUser = process.env.LASTFM_USERNAME;
  try {
    process.env.LASTFM_API_KEY = "test-only-key";
    process.env.LASTFM_USERNAME = "hasanjws";
    let calls = 0;
    const title = "A much longer title than the existing SVG supports & <music>";
    global.fetch = async (url) => {
      calls++;
      assert.match(url, /method=user.getrecenttracks/);
      return { ok: true, json: async () => ({ recenttracks: { track: [{ name: title, artist: {"#text":"Adamlar"}, image:[{"#text":"https://example.test/cover.jpg"}], "@attr": {nowplaying:"true"} }] } }) };
    };
    const res = response();
    await handler({query:{format:"json"}},res);
    assert.equal(res.code,200);
    assert.match(res.headers["Content-Type"], /^application\/json/);
    assert.deepEqual(JSON.parse(res.body), {username:"hasanjws",track:{title,artist:"Adamlar",nowPlaying:true}});
    assert.equal(calls,1);
    assert.doesNotMatch(res.body,/test-only-key|cover\.jpg/);

    const other = response();
    await handler({query:{format:"json",username:"other"}},other);
    assert.equal(other.code,400);
    assert.equal(calls,1);

    global.fetch = async () => ({ok:true,json:async()=>({recenttracks:{track:[]}})});
    const empty=response(); await handler({query:{format:"json"}},empty);
    assert.equal(empty.code,200);
    assert.equal(JSON.parse(empty.body).track,null);

    global.fetch = async () => ({ok:false,json:async()=>({error:29})});
    const failed=response(); await handler({query:{format:"json"}},failed);
    assert.equal(failed.code,502);
    assert.equal(failed.headers["Cache-Control"],"no-store");

    global.fetch = async () => ({ok:true,json:async()=>({recenttracks:{track:[{name:"Track",artist:{"#text":"Artist"},image:[]}]}})});
    const normalSvg=response(); await handler({query:{}},normalSvg);
    assert.equal(normalSvg.code,200);
    assert.equal(normalSvg.headers["Content-Type"],"image/svg+xml");
    assert.match(normalSvg.body,/Last.fm: Track by Artist/);

    delete process.env.LASTFM_API_KEY;
    const missing=response(); await handler({query:{format:"json"}},missing);
    assert.equal(missing.code,503);

    // Non-JSON path retains the existing SVG response contract.
    const svg=response(); await handler({query:{}},svg);
    assert.equal(svg.code,200);
    assert.equal(svg.headers["Content-Type"],"image/svg+xml");
    assert.match(svg.body,/^<svg/);
  } finally {
    global.fetch=previous;
    if(oldKey===undefined) delete process.env.LASTFM_API_KEY; else process.env.LASTFM_API_KEY=oldKey;
    if(oldUser===undefined) delete process.env.LASTFM_USERNAME; else process.env.LASTFM_USERNAME=oldUser;
  }
});
