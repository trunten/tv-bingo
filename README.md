# Bingo Buddies

[Play in a browser](https://trunten.github.io/tv-bingo/) or install Bingo Buddies from the Trunten TV catalogue alongside Koma TV and Matchday.

## Samsung TV

Refresh your existing Trunten TV source in Apps2Samsung TV-Store. The short source is [k.signed](https://koma.trunten-atp.workers.dev/k.signed). The SHA-256 fingerprint of the public key in DER format is `9235bf34d5fb419ed37ed3c8706d132bb6110677fed18ed85efbde1702d55fb3`.

For manual installation use the [unsigned Tizen 8 widget](https://raw.githubusercontent.com/trunten/tv-bingo/main/samsung/Bingo_Buddies_1.2.1.wgt). Keep the same author certificate for updates.

## Playing

Use the arrows and OK, or click a control. Switch between Fifi and Freddie in Settings to hear a sample. Choose manual calling or automatic play with a 2, 4, 6 or 8 second gap after each call. The latest number is gold, earlier calls are mint, and the five most recent previous numbers are below the host.

Choose Bingo! to pause for a ticket check. Confirm to finish, or keep playing and resume. Back pauses automatic play or closes a menu. Settings are saved locally. A new round shuffles all 90 numbers.

## Development

GitHub Pages serves the root of main. The widget uses the same files. For a new build, bump the clips.js query version in index.html for Pages. In the TV copy use the plain clips.js filename. Update the version in config.xml and zip index.html, config.xml, icon.png, fox.png, Nunito_700Bold.ttf, OFL.txt, game.js, calls.js and clips.js at the root of the widget. Use a fresh filename and update samsung/latest.json with the new size, SHA-256 and UTC publication time. Keep both Tizen IDs unchanged. The catalogue is managed in trunten/lg-anime under samsung/store.mjs.

Version 1.2.1 uses locally rendered British English speech from Kokoro-82M (Alice for Fifi, a processed blend of Alice and Puck for Freddie). The MP3 calls and win announcements are embedded in clips.js alongside the stereo WAV loop “Rainbow Puzzle” (short version) by [PlayOnLoop.com](https://www.playonloop.com/), attenuated by 8 dB for the mix. Nunito is distributed under the SIL Open Font License in OFL.txt.
