# Fun band sounds: what is here, where it came from, how it was made

Rendered 2026-12-09 by `scripts/render-fun-sounds.py` (Task 50, second round). Unlike the other
folders, these files are not copies: each one was rendered or processed by that script, with its
effects (compression, saturation, EQ, chorus, reverb) baked in. Run the script again to rebuild
the folder from its sources. `manifest.json` lists every file. The app's dance band plays them
(`app/src/lib/audio/funBand.ts`, the Dancepop styles, Task 51); the listening demo
(`app/demo/fun.html`, dev server) uses them too.

## bass/, epiano/, guitar/, strings/, brass/: GeneralUser GS

- Made by: S. Christian Collins, GeneralUser GS v2.0.3 SoundFont
  (https://github.com/mrbumpy409/GeneralUser-GS @ 684543d). Presets: 33 Finger Bass, 4 Tine
  Electric Piano, 28 Muted Guitar, 48 Fast Strings, 61 Brass Section.
- How: each note (every third semitone) played by TinySoundFont at velocity 100, then processed.
- Licence: GeneralUser GS License v2.0, copied here as
  [LICENSE-GeneralUser-GS.txt](LICENSE-GeneralUser-GS.txt): "You may use GeneralUser GS without
  restriction for your own music creation, private or commercial ... feel free to use it in your
  software projects, and to modify the SoundFont bank or its packaging to suit your needs."

## supersaw/, pluck/, synthbass/, bass808/: ours

- Synthesised by the script itself (numpy): no outside source. Part of Tiluluuta,
  GPL-3.0-or-later.

## drums/: Hydrogen TR-808 kit, processed

- Made by: the Hydrogen drum machine project, kit `h2o808`, via
  https://github.com/smpldsnds/hydrogen-drum-samples (the same set as ../drums/h2o808/).
- How: 808_Kick_Short, 808_Kick_Long, 808_Clap, 808_Snare_1, 808_Hat_Closed, 808_Hat_Open,
  808_Shaker and 808_Cymbal, each processed (kick saturated and compressed, clap brightened with a
  room reverb, and so on: the DRUMS table in the script).
- Licence: GNU GPL version 2 (or later, upstream Hydrogen); a modified work stays under the GPL.
  The licence text is in [drums/LICENSE](drums/LICENSE).
