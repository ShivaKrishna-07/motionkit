# instant

This film's media: audio/ holds the voice lines (Kokoro, made by voice.mjs), vo.json and beats.json; avatars/ the six avatars from the Instant app.

The music is Mixkit's "Tech House vibes" (track 130, free under the Mixkit licence, no credit needed). The licence doesn't allow
sharing the file on its own, so it isn't in git. To get it back:

1. Download https://assets.mixkit.co/music/130/130.mp3 and save it as audio/track.mp3.
2. Run `node scripts/edit-music.mjs instant`: it cuts the track to the timeline's MUSIC_EDIT into audio/music-edit.wav,
   which Film.tsx plays.
