# m3u-playlist-tools

Check, convert and merge **M3U / M3U8 IPTV playlists**. This is a small JavaScript library and command-line tool with zero dependencies. It runs in Node 18+ and in the browser.

It's the same logic that runs the free online tools on [PlaylistM3U](https://playlistm3u.com/m3u/). If you'd rather not install anything, use those:

| Online tool | What it does |
|---|---|
| [M3U Checker](https://playlistm3u.com/m3u/checker/) | Finds the errors that make TiviMate, Kodi or VLC reject a playlist |
| [M3U Converter](https://playlistm3u.com/m3u/converter/) | Converts M3U to JSON, CSV, a plain URL list or clean M3U8 |
| [M3U Merger](https://playlistm3u.com/m3u/merger/) | Combines playlists and removes duplicate streams |
| [M3U Editor](https://playlistm3u.com/m3u/editor/) | Renames, regroups and deletes channels in the browser |
| [M3U Maker](https://playlistm3u.com/m3u/maker/) | Builds a playlist from scratch |

## Install

```bash
npm install github:chafikayoub/m3u-playlist-tools
# or run it without installing:
npx github:chafikayoub/m3u-playlist-tools check playlist.m3u
```

## Command line

```bash
m3u-tools check playlist.m3u                 # errors and warnings; exits 1 if there are errors
m3u-tools convert playlist.m3u --to csv -o channels.csv
m3u-tools merge a.m3u b.m3u --by-name -o merged.m3u
m3u-tools groups https://iptv-org.github.io/iptv/countries/us.m3u
```

Inputs can be local files or `http(s)` URLs.

## Library

```js
import { parseM3U, validateM3U, toJSON, mergePlaylists } from 'm3u-playlist-tools'; // after npm install github:chafikayoub/m3u-playlist-tools

const { channels, issues } = validateM3U(text);
for (const i of issues) console.log(i.severity, i.line, i.message);

const merged = mergePlaylists([listA, listB], { dedupeByName: true });
console.log(merged.channels.length, 'channels,', merged.duplicates, 'duplicates dropped');
```

| Function | Returns |
|---|---|
| `parseM3U(text)` | `Channel[]`: `{ name, url, group, logo, tvgId, line }` |
| `validateM3U(text)` | `{ channels, issues, hasHeader }`. Each issue is `{ severity, line, message }`. |
| `toM3U / toJSON / toCSV / toURLList(channels)` | `string` |
| `mergePlaylists(texts, { dedupeByName })` | `{ channels, duplicates }` |
| `countByGroup(channels)` | `{ [groupTitle]: count }` |

## What the checker catches

| Severity | Problem |
|---|---|
| Error | Missing `#EXTM3U` header |
| Error | Byte-order mark (BOM) before the header. TiviMate and Kodi PVR reject these files. |
| Error | `#EXTINF` without a comma, or two `#EXTINF` lines in a row |
| Error | A stream URL with no `#EXTINF` before it, or an entry with no URL after it |
| Warning | Whitespace in a URL |
| Warning | Insecure `http://` streams, or protocols other than HTTP |
| Warning | Duplicate stream URLs |

If a playlist passes the checker but still won't play, the cause is usually the stream or the app, not the file. See the [IPTV troubleshooting guides](https://playlistm3u.com/iptv-fix/) and the [M3U playlist guide](https://playlistm3u.com/iptv-guides/m3u-playlist-guide/).

## Legal

This project only reads and rewrites playlist text. It does not host, find or distribute any streams. Use it with playlists you have the right to watch, such as the public [iptv-org](https://github.com/iptv-org/iptv) lists.

## License

MIT © [PlaylistM3U](https://playlistm3u.com/)
