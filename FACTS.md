# Checks

**26 December 2026, before publication.** Checked by an independent agent that had no hand in the build.

- Data: 18 of 19 columns of all 12,064 rows compared with NASA's file by a separate script (217,152 values, no differences); the 19th (`detail`) matches the source's letters. All 50 century rows match NASA's own table; all 10 rows of the short list are right. The archived file is identical to NASA's live one.
- Text: about 50 numbers recomputed. One was wrong as worded ("60 in the 1700s" is the count for 1701 to 1800) and one misleading (rows where the Universal Time date differs "since 1900": the first is in 2139).
- Claims: "Nobody saw most of them" had no support.
- Terms: the quote and the credit line match NASA's page.
- Breaking the raw file (cut in half, an impossible length, swapped headers) stops the build. Believable wrong values pass, except in the seven eclipses the build checks against hand-read values (2028 and 2029 were added after this).

Changed: the three points above; the opening now leads with the next eclipse; added the partial eclipses in between, the red colour, where the Moon is overhead in 2028, what the magnitudes mean, and what the other shadow rule changes.

A second look at the changed parts by the same agent: PASS, no must-fix. Four of its five smaller wording points were taken.

`node scripts/facts.mjs` recomputes the numbers on the page.
