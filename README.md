# Bingo Buddies

[Play in a browser](https://trunten.github.io/tv-bingo/) or install Bingo Buddies from the Trunten TV catalogue alongside Koma TV and Matchday.

## Samsung TV

Refresh your existing Trunten TV source in Apps2Samsung TV-Store. The short source is [k.signed](https://koma.trunten-atp.workers.dev/k.signed). The SHA-256 fingerprint of the public key in DER format is `9235bf34d5fb419ed37ed3c8706d132bb6110677fed18ed85efbde1702d55fb3`.

For manual installation use the [unsigned Tizen 8 widget](https://raw.githubusercontent.com/trunten/tv-bingo/main/samsung/Bingo_Buddies_1.6.0.wgt). Keep the same author certificate for updates.

## Player tickets

Scan the code on the ready screen or open [a ticket](https://trunten.github.io/tv-bingo/card/) in a separate tab. Tickets are generated locally and marked manually. Each tab remembers its own ticket on refresh. The Tickets button pauses automatic play to show a larger code. Choose Done and resume when ready.

## Playing

New players start with music on and automatic calling at four-second intervals. Saved settings take priority. Start game plays the selected caller’s welcome and then draws the first number automatically, even in manual mode. Use the arrows and OK, or click a control. Switch between Fifi and Freddie in Settings to hear a sample. Choose manual calling or automatic play with a 2, 4, 6 or 8 second gap after each call. The latest number is gold, earlier calls are mint, and the five most recent previous numbers are below the host.

Choose Bingo! to pause for a ticket check. Confirm to finish, or keep playing and resume. Back pauses automatic play or closes a menu. Settings are saved locally. A new round shuffles all 90 numbers.

## Background music

Open Settings and highlight the track below Music. Left and Right browse the playlist, and OK or a tap advances one track. Choosing a track turns on its preview and saves it for play. Music on the main screen toggles sound for the selected track without changing the selection. All six tracks loop offline and get quieter during calls.

- Rainbow Puzzle is the default. Baby Hero, Cheerful Day, Easy Peasy and Trick or Treat are also by [PlayOnLoop.com](https://www.playonloop.com/). The four extra loops are matched to Rainbow Puzzle at about −18.8 LUFS.
- Bingo Lounge is the original game tune.

## Adding tracks

Run `python3 add_track.py new-id "Track name" path/to/loop.wav` in the repository root with a loop-ready WAV or MP3. Match the existing music level of about −19 LUFS. Keep IDs stable across releases. The helper embeds audio in playlist.js for offline play. Rainbow Puzzle reuses the existing lounge key in clips.js. Include appropriate credits for new tracks.

## Development

GitHub Pages serves the root of main. The widget uses the same files. For a new build, bump the query versions of changed scripts in index.html for Pages. Use plain script filenames in the TV copy. Update the version in config.xml and zip bingo-buddies.jpg, ticket-qr.png, index.html, config.xml, icon.png, fox.png, Nunito_700Bold.ttf, OFL.txt, game.js, intro.js, calls.js, playlist.js and clips.js at the root of the widget. Use a fresh filename and update samsung/latest.json with the new size, SHA-256 and UTC publication time. Keep both Tizen IDs unchanged. The catalogue is managed in trunten/lg-anime under samsung/store.mjs.

Version 1.6.0 uses locally rendered British English speech from Kokoro-82M (Alice for Fifi, a processed blend of Alice and Puck for Freddie). The MP3 calls and win announcements are embedded in clips.js alongside the stereo WAV loop “Rainbow Puzzle” (short version) by [PlayOnLoop.com](https://www.playonloop.com/), attenuated by 8 dB for the mix. Nunito is distributed under the SIL Open Font License in OFL.txt.

The offline intro.js file contains both welcomes and the revised Fifi winner announcement. Load it after clips.js.
