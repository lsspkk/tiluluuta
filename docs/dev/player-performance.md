# Player performance: keep the main thread free for the sound

Status: plan (2026-12-09, Task 62). Decides how Soitto shows the playing beat and moves the
sheet without taking main-thread time from the sound. Research from the saved pages below.

## Why the sound clicks

smplr's Sequencer is lookahead scheduling ("a tale of two clocks"): a timer on the main thread
wakes every 50 ms and hands the next 200 ms of notes to the audio thread. Once handed over, the
notes play on time whatever the page does. But the timer itself is "skewed by tens of
milliseconds or more by layout, rendering, garbage collection": if the main thread is busy longer
than the lookahead, notes are handed over late and play late or start abruptly
([audio-webdev-two-clocks](../web/audio-webdev-two-clocks.txt)). The article's example of what
breaks it: "smooth-scroll a full musical score along with your audio". That is what Soitto does.

What Soitto did per beat (before Task 62): the player's state changed, the whole Soitto screen
re-rendered with every bar and beat of the sheet (chord names recomputed), the ball element was
created anew (a new layer), a smooth `scrollIntoView` ran on each new row, and the glows were
`box-shadow`s.

## Rules

1. Bigger lookahead. "To be resilient to slower machines … it's best to have a large overall
   lookahead and a reasonably short interval"; "if you have a very complex layout that happens
   frequently … make the lookahead larger" ([audio-webdev-two-clocks](../web/audio-webdev-two-clocks.txt)).
   The cost is that a tempo change is heard later. Tiluluuta: 500 ms lookahead, 25 ms interval.
2. No React render per beat. The beat position is a transient value: subscribe to it outside
   React and change the view directly, as zustand's "transient updates" recipe does ("can make a
   drastic performance impact when you are allowed to mutate the view directly",
   [lib-zustand-readme](../web/lib-zustand-readme.txt)). React renders the sheet only when the
   song or the style changes.
3. Move things with `transform` and `opacity` only. They skip layout and paint, and CSS
   animations and Web Animations of them run on the compositor thread, so "if the browser is
   running some expensive tasks on the main thread, these animations can keep going"
   ([perf-webdev-animations-and-performance](../web/perf-webdev-animations-and-performance.txt),
   [perf-webdev-animations-guide](../web/perf-webdev-animations-guide.txt),
   [perf-webdev-compositor-only](../web/perf-webdev-compositor-only.txt)).
4. One cursor, made once. The ball, the bar tint and the beat light are single elements over the
   sheet that move to the beat's place; never created per beat. `will-change: transform` on
   those few elements only: it is a last resort and costs memory when overused
   ([perf-mdn-will-change](../web/perf-mdn-will-change.txt)).
5. No animated shadows or blur. Blur and shadows are the most expensive paints; a moving element
   keeps its look baked into its layer, so a glow is drawn once (an SVG gradient), never
   animated ([perf-webdev-simplify-paint](../web/perf-webdev-simplify-paint.txt),
   [perf-ahlin-box-shadow](../web/perf-ahlin-box-shadow.txt)).
6. The sheet moves with a transform, not by scrolling: the list of rows translates up one row at
   a time with a CSS transition, only when the playing row changes.
7. The beat time stays from the audio clock: the player delays each beat callback to the moment
   the beat is heard (`getOutputTimestamp()` could refine it later,
   [audio-mdn-output-timestamp](../web/audio-mdn-output-timestamp.txt)).

## Later, if this is not enough

Lookahead scheduling depends on the main thread running; the other way is to render the audio
ahead with `OfflineAudioContext` ([audio-gatech-no-clocks](../web/audio-gatech-no-clocks.txt)).
That is epic M13, the engine bench.
