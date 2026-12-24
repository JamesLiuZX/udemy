---
title: "Why is it warmer in summer? You've got four seconds"
titles: ["Why is it warmer in summer? You've got four seconds", "21 of 23 people at Harvard got this wrong", "It isn't the distance: summer, explained with a torch"]
promise: "Why it's warmer in summer than in winter, with a torch and a tablecloth."
lane: ai
what_this_is: "A piece of school physics, with its sources below. The torch is drawn with a beam that doesn't widen, like sunlight, and the air is left out."
format: "9:16"
verified: false
points_to: "Film 6 (learn-with-ai)"
reads: [ask, harvard]
voice: { engine: kokoro, name: af_heart, speed: 1.0 }
sources:
  S1: {what: "University of Minnesota, 2017, on the film A Private Universe (1987): 21 of 23 people at Harvard had the seasons or the Moon wrong", note: "Asked at their graduation; the page quotes the narration", url: "https://uminntilt.com/2017/03/27/prior-knowledge2/", lines: ["21 of 23 randomly selected students, faculty, and alumni of Harvard University revealed misconceptions when asked to explain either the seasons or the phases of the moon"], accessed: 2026-12-24}
  S2: {what: "US Naval Observatory: the Earth is closest to the Sun on 3 January 2027; solstices on 21 June and 22 December", url: "https://aa.usno.navy.mil/api/seasons?year=2027", accessed: 2026-12-24}
  S7: {what: "Our own sum: light that covers 4 squares with the Sun 62 degrees high covers 13.6 at 15 degrees. Noon in London, 21 June and 22 December, the air left out", where: "sine of 61.9 divided by sine of 15.1 is 3.4", accessed: 2026-12-24}
  S9: {what: "Naval Observatory: 16 hours 38 minutes of daylight in London on 21 June 2027, 7 hours 50 on 22 December (same address, that date)", url: "https://aa.usno.navy.mil/api/rstt/oneday?date=2027-06-21&coords=51.5,-0.13&tz=0", accessed: 2026-12-24}
---

## ask {lead: 0.1, tail: 0.1}
Why is it warmer in summer than in winter? You've got four seconds. Out loud.
> see: the kitchen table from above, upright. The orange rolls in from the left and stops; the question writes itself across the top, very large. The egg timer is wound to four.
> sound: the orange rolls. The timer is wound.
> source: S1

## wait {dur: 3.6}
> see: only the timer moves. The orange waits. One second before the end the orange looks as if it knew: it rocks once.
> sound: eight ticks, one ring.

## closer {lead: 0.1, tail: 0.3}
Closer to the Sun? [pause 0.35] The Earth is closest in early January.
> see: side view, dusk: the orange creeps towards the lamp, pleased with itself. On "January" it gets a woolly hat, and a calendar leaf drops: 3 January 2027.
> sound: small steps. A soft drop.
> source: S2

## torch {lead: 0.1, tail: 0.3}
It's this. Shine a torch on your tablecloth, as steeply as the Sun stands over London in June. You light up four squares. Now bring it down, as low as the Sun in December. [pause 0.7] You light up nearly fourteen.
> see: the torch from the side in the upper half, the cloth from above in the lower half, on the same axis. Four squares light up and are counted. The torch comes down, and the patch stretches square after square until it runs off the narrow frame: the camera has to pull back to show the end of it.
> sound: a click, four ticks. Then more ticks, faster.
> source: S7, S2

## thin {lead: 0.1, tail: 0.35}
Same light, spread thinner. And in June, you get more than twice as many hours of it.
> see: butter: one thick slice, then the same butter on three and a half. Then two rows of squares, one an hour: 16.6 and 7.8.
> sound: a knife on toast. Quick ticks, a long row and a short one.
> source: S7, S9

## harvard {lead: 0.15, tail: 0.15}
For a film in 1987, people at a Harvard graduation were asked that, or why the Moon changes shape. Twenty-one of twenty-three got theirs wrong. So, once more.
> see: twenty-three oranges in rows. Twenty-one roll away, and two stay. Then the first picture again, with the question already there: the film begins again.
> sound: a rumble of oranges.
> source: S1
