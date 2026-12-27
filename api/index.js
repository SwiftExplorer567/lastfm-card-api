function escapeXml(value = "") {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function truncate(value = "", max = 38) {
  return value.length > max ? value.slice(0, max - 1) + "…" : value;
}

async function imageUrlToDataUri(url) {
  if (!url) return null;
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    const contentType = res.headers.get("content-type") || "image/jpeg";
    const buffer = Buffer.from(await res.arrayBuffer());
    return `data:${contentType};base64,${buffer.toString("base64")}`;
  } catch {
    return null;
  }
}

function buildSvg({ title, artist, album, isNowPlaying, artworkDataUri, username }) {
  const safeTitle = escapeXml(truncate(title || "Unknown track", 22));
  const safeArtist = escapeXml(truncate(artist || "Unknown artist", 30));
  const safeAlbum = escapeXml(truncate(album || "Unknown album", 34));
  const safeUser = escapeXml(username || "listener");

  const eqBars = isNowPlaying
    ? `
      <rect x="0" y="8" width="3" height="8" rx="1.5" fill="#34D399">
        <animate attributeName="height" values="3;13;5;10;3" dur="0.9s" repeatCount="indefinite" begin="0s"/>
        <animate attributeName="y"      values="13;3;11;6;13" dur="0.9s" repeatCount="indefinite" begin="0s"/>
      </rect>
      <rect x="5" y="4" width="3" height="12" rx="1.5" fill="#34D399" opacity="0.75">
        <animate attributeName="height" values="10;3;13;5;10" dur="0.9s" repeatCount="indefinite" begin="0.18s"/>
        <animate attributeName="y"      values="6;13;3;11;6"  dur="0.9s" repeatCount="indefinite" begin="0.18s"/>
      </rect>
      <rect x="10" y="6" width="3" height="10" rx="1.5" fill="#34D399" opacity="0.55">
        <animate attributeName="height" values="6;12;3;9;6"  dur="0.9s" repeatCount="indefinite" begin="0.36s"/>
        <animate attributeName="y"      values="10;4;13;7;10" dur="0.9s" repeatCount="indefinite" begin="0.36s"/>
      </rect>`
    : `
      <rect x="0"  y="9"  width="3" height="6" rx="1.5" fill="#2E3D52"/>
      <rect x="5"  y="11" width="3" height="4" rx="1.5" fill="#2E3D52" opacity="0.7"/>
      <rect x="10" y="10" width="3" height="6" rx="1.5" fill="#2E3D52" opacity="0.5"/>`;

  const statusColor = isNowPlaying ? "#34D399" : "#3D5068";
  const statusText = isNowPlaying ? "NOW PLAYING" : "LAST PLAYED";
  const statusSpacing = isNowPlaying ? "1.5" : "1.2";

  const pulseRing = isNowPlaying
    ? `<rect x="18" y="18" width="100" height="100" rx="18" fill="none" stroke="#34D399" stroke-width="1.2">
        <animate attributeName="opacity"      values="0.35;0.08;0.35" dur="2.4s" repeatCount="indefinite"/>
        <animate attributeName="stroke-width" values="1;2.5;1"        dur="2.4s" repeatCount="indefinite"/>
      </rect>`
    : "";

  const artwork = artworkDataUri
    ? `
      <image href="${artworkDataUri}" x="20" y="20" width="96" height="96"
        preserveAspectRatio="xMidYMid slice" clip-path="url(#cover)"/>
      <rect x="20.5" y="20.5" width="95" height="95" rx="15.5"
        fill="none" stroke="rgba(255,255,255,0.07)"/>`
    : `
      <rect x="20" y="20" width="96" height="96" rx="16" fill="#0E1520"/>
      <g transform="translate(68,68)" opacity="0.45">
        <circle r="30" fill="none" stroke="#1E2D40" stroke-width="1"/>
        <circle r="20" fill="none" stroke="#1E2D40" stroke-width="0.75"/>
        <circle r="11" fill="none" stroke="#1E2D40" stroke-width="0.75"/>
        <circle r="4"  fill="#1E2D40"/>
        <line x1="-8" y1="-24" x2="-8" y2="8"  stroke="#34D399" stroke-width="1.5" stroke-linecap="round"/>
        <line x1="8"  y1="-28" x2="8"  y2="4"  stroke="#34D399" stroke-width="1.5" stroke-linecap="round"/>
        <polygon points="-8,-24 8,-28 8,-18 -8,-14" fill="#34D399" opacity="0.5"/>
        <circle cx="-8" cy="8" r="5" fill="none" stroke="#34D399" stroke-width="1.5"/>
        <circle cx="8"  cy="4" r="5" fill="none" stroke="#34D399" stroke-width="1.5"/>
      </g>`;

  return `<svg width="460" height="136" viewBox="0 0 460 136" fill="none"
  xmlns="http://www.w3.org/2000/svg"
  role="img" aria-label="Last.fm: ${safeTitle} by ${safeArtist}"
  shape-rendering="geometricPrecision">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="460" y2="136" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#0B0F18"/>
      <stop offset="1" stop-color="#07090F"/>
    </linearGradient>
    <radialGradient id="glow1" cx="68" cy="68" r="110" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#34D399" stop-opacity="0.07"/>
      <stop offset="1" stop-color="#34D399" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="topShine" x1="230" y1="0" x2="230" y2="54" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#34D399" stop-opacity="0"/>
      <stop offset="0.12" stop-color="#34D399" stop-opacity="0.11"/>
      <stop offset="0.5" stop-color="#34D399" stop-opacity="0.035"/>
      <stop offset="1" stop-color="#34D399" stop-opacity="0"/>
    </linearGradient>
    <radialGradient id="glow2" cx="392" cy="28" r="96" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#34D399" stop-opacity="0.045"/>
      <stop offset="0.55" stop-color="#34D399" stop-opacity="0.015"/>
      <stop offset="1" stop-color="#34D399" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="accentLine" x1="0" y1="0.5" x2="460" y2="0.5" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#34D399" stop-opacity="0"/>
      <stop offset="0.03" stop-color="#34D399" stop-opacity="0"/>
      <stop offset="0.07" stop-color="#34D399" stop-opacity="0.18"/>
      <stop offset="0.14" stop-color="#34D399" stop-opacity="0.55"/>
      <stop offset="0.24" stop-color="#34D399" stop-opacity="0.88"/>
      <stop offset="0.5" stop-color="#34D399" stop-opacity="1"/>
      <stop offset="0.76" stop-color="#34D399" stop-opacity="0.88"/>
      <stop offset="0.86" stop-color="#34D399" stop-opacity="0.55"/>
      <stop offset="0.93" stop-color="#34D399" stop-opacity="0.18"/>
      <stop offset="0.97" stop-color="#34D399" stop-opacity="0"/>
      <stop offset="1" stop-color="#34D399" stop-opacity="0"/>
    </linearGradient>
    <filter id="accentBloom" x="-12%" y="-500%" width="124%" height="1100%" color-interpolation-filters="sRGB">
      <feGaussianBlur in="SourceGraphic" stdDeviation="4.5"/>
    </filter>
    <mask id="cardMask">
      <rect width="460" height="136" rx="20" fill="white"/>
    </mask>
    <clipPath id="cover">
      <rect x="20" y="20" width="96" height="96" rx="16"/>
    </clipPath>
  </defs>

  <g mask="url(#cardMask)">
    <rect width="460" height="136" fill="url(#bg)"/>
    <rect width="460" height="54" fill="url(#topShine)"/>
    <rect width="460" height="136" fill="url(#glow1)"/>
    <rect width="460" height="136" fill="url(#glow2)"/>
    <g transform="translate(415,-28)" opacity="0.09">
      <circle cx="24" cy="24" r="58" fill="none" stroke="#34D399" stroke-width="0.8"/>
      <circle cx="24" cy="24" r="44" fill="none" stroke="#34D399" stroke-width="0.6"/>
      <circle cx="24" cy="24" r="30" fill="none" stroke="#34D399" stroke-width="0.6"/>
      <circle cx="24" cy="24" r="17" fill="none" stroke="#34D399" stroke-width="0.8"/>
      <circle cx="24" cy="24" r="5"  fill="#34D399" opacity="0.5"/>
    </g>

    <rect x="20" y="20" width="96" height="96" rx="16" fill="#0E1520"/>
    ${artwork}
    ${pulseRing}

    <g transform="translate(132,23)">
      ${eqBars}
      <text x="19" y="14"
        fill="${statusColor}"
        font-family="'SF Mono','Cascadia Code','Fira Code',Consolas,monospace"
        font-size="9" font-weight="700" letter-spacing="${statusSpacing}"
      >${statusText}</text>
    </g>

    <text x="132" y="67" fill="#EDF2F8"
      font-family="-apple-system,BlinkMacSystemFont,'Segoe UI','Helvetica Neue',Helvetica,sans-serif"
      font-size="21" font-weight="800" letter-spacing="-0.3"
    >${safeTitle}</text>

    <text x="132" y="88" fill="#697A8D"
      font-family="-apple-system,BlinkMacSystemFont,'Segoe UI','Helvetica Neue',Helvetica,sans-serif"
      font-size="14" font-weight="600"
    >${safeArtist}</text>

    <text x="132" y="107" fill="#344055"
      font-family="-apple-system,BlinkMacSystemFont,'Segoe UI','Helvetica Neue',Helvetica,sans-serif"
      font-size="12" font-weight="500"
    >${safeAlbum}</text>

    <line x1="132" y1="117" x2="440" y2="117" stroke="rgba(255,255,255,0.04)" stroke-width="1"/>

    <text x="440" y="129" text-anchor="end" fill="#253040"
      font-family="'SF Mono','Cascadia Code',Consolas,monospace"
      font-size="10" font-weight="600" letter-spacing="0.4"
    >@${safeUser}</text>

    <rect width="460" height="136" fill="none" stroke="rgba(255,255,255,0.08)" stroke-width="1"/>
    <line x1="20" y1="0.5" x2="440" y2="0.5" stroke="url(#accentLine)" stroke-width="2.5" stroke-linecap="butt" opacity="0.42" filter="url(#accentBloom)"/>
    <line x1="20" y1="0.5" x2="440" y2="0.5" stroke="url(#accentLine)" stroke-width="1" stroke-linecap="butt"/>
  </g>
</svg>`.trim();
}

async function fetchRecentTrack(username, apiKey) {
  const apiUrl =
    "https://ws.audioscrobbler.com/2.0/?method=user.getrecenttracks" +
    "&user=" + encodeURIComponent(username) +
    "&api_key=" + encodeURIComponent(apiKey) +
    "&format=json&limit=1";
  const apiRes = await fetch(apiUrl, { signal: AbortSignal.timeout(8000) });
  if (!apiRes.ok) throw new Error("Last.fm HTTP failure");
  const data = await apiRes.json();
  if (data?.error || !Array.isArray(data?.recenttracks?.track)) {
    throw new Error("Invalid Last.fm response");
  }
  return data.recenttracks.track[0] || null;
}

// A lightweight public representation of the same configured user's latest
// track. No artwork lookup, SVG generation, or API credential in the response.
async function sendTrackJson(query, res, apiKey) {
  const username = process.env.LASTFM_USERNAME || "hasanjws";
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Cache-Control", "no-store");

  const send = (code, payload) => res.status(code).send(JSON.stringify(payload));
  if (query.username !== undefined &&
      (typeof query.username !== "string" ||
       query.username.toLowerCase() !== username.toLowerCase())) {
    return send(400, { error: "Unsupported username" });
  }
  if (!apiKey) return send(503, { error: "Last.fm unavailable" });

  try {
    const track = await fetchRecentTrack(username, apiKey);
    let recentTrack = null;
    if (track) {
      const title = track.name;
      const artist = track.artist?.["#text"] || track.artist?.name;
      if (typeof title !== "string" || !title.trim() ||
          typeof artist !== "string" || !artist.trim()) {
        throw new Error("Incomplete Last.fm track");
      }
      recentTrack = { title, artist, nowPlaying: track["@attr"]?.nowplaying === "true" };
    }
    res.setHeader("Cache-Control", "public, max-age=60, s-maxage=60, stale-while-revalidate=30");
    return send(200, { username, track: recentTrack });
  } catch {
    return send(502, { error: "Last.fm unavailable" });
  }
}

module.exports = async (req, res) => {
  const query = req.query || {};
  const apiKey = process.env.LASTFM_API_KEY;
  if (query.format === "json") return sendTrackJson(query, res, apiKey);
  const username = query.username || process.env.LASTFM_USERNAME || "hasanjws";

  let svg = "";

  if (!apiKey) {
    svg = buildSvg({
      title: "API key missing",
      artist: "Configure LASTFM_API_KEY",
      album: "",
      isNowPlaying: false,
      artworkDataUri: null,
      username,
    });
  } else {
    try {
      const track = await fetchRecentTrack(username, apiKey);

      if (!track) {
        svg = buildSvg({
          title: "Nothing playing",
          artist: "Last.fm",
          album: "",
          isNowPlaying: false,
          artworkDataUri: null,
          username,
        });
      } else {
        const title = track.name || "Unknown track";
        const artist = track.artist?.["#text"] || track.artist?.name || "Unknown artist";
        const album = track.album?.["#text"] || "";
        const isNowPlaying = track["@attr"]?.nowplaying === "true";

        const images = Array.isArray(track.image) ? track.image : [];
        const artworkUrl =
          images.find((i) => i.size === "extralarge" && i["#text"])?.["#text"] ||
          images.find((i) => i.size === "large" && i["#text"])?.["#text"] ||
          images.find((i) => i["#text"])?.["#text"] ||
          null;

        const artworkDataUri = await imageUrlToDataUri(artworkUrl);

        svg = buildSvg({ title, artist, album, isNowPlaying, artworkDataUri, username });
      }
    } catch (err) {
      svg = buildSvg({
        title: "Nothing playing",
        artist: "Last.fm",
        album: "",
        isNowPlaying: false,
        artworkDataUri: null,
        username,
      });
    }
  }

  res.setHeader("Content-Type", "image/svg+xml");
  res.setHeader("Cache-Control", "public, max-age=60, s-maxage=60, stale-while-revalidate=30");
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.status(200).send(svg);
};

// Local test runner
if (require.main === module) {
  const http = require("http");
  const server = http.createServer(async (req, res) => {
    const url = new URL(req.url, `http://${req.headers.host || "localhost:3000"}`);
    req.query = Object.fromEntries(url.searchParams.entries());
    res.status = (code) => {
      res.statusCode = code;
      return res;
    };
    res.send = (body) => {
      res.end(body);
      return res;
    };
    await module.exports(req, res);
  });
  server.listen(3000, () => {
    console.log("Card server running at http://localhost:3000");
  });
}
