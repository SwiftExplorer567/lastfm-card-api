# Last.fm Card API

Dynamic SVG "Now Playing" card for Last.fm, ready for Vercel Serverless deployment.

## Environment Variables
- `LASTFM_API_KEY`: Your Last.fm API Key.
- `LASTFM_USERNAME`: Your Last.fm Username (default: `hasanjws`).

## Deployment
1. Import this repository into [Vercel](https://vercel.com).
2. Set `LASTFM_API_KEY` and `LASTFM_USERNAME` in Vercel Settings -> Environment Variables.
3. Deploy!

## Text metadata

Request `/?format=json` for the latest track of the configured Last.fm user.
The endpoint uses the same server-side API key, omits artwork and returns JSON:

```json
{"username":"hasanjws","track":{"title":"Example track","artist":"Example artist","nowPlaying":false}}
```

A successful empty history returns `track: null`. A temporary API/configuration error
returns a non-200 response; consumers should keep the last valid snapshot.
This mode does not accept a different username. The default SVG endpoint is unchanged.
