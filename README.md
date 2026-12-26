The next total eclipse of the Moon is on 31 December 2028, nearly three years after the last one, on 3 March 2026. For just over an hour the whole Moon will be in Earth's dark shadow, where it usually glows red: a "blood moon". This is the list of every lunar eclipse in five thousand years, past and future: 12,064 of them, from 2000 BCE to 3000 CE, each with its date, its type and how long totality lasts. The dates are NASA's calculations, not a record of what people saw.

## What stands out

- **The wait has partial eclipses in it.** On 28 August 2026 the shadow covered 93% of the Moon's width. Two smaller partial eclipses follow on 12 January and 6 July 2028. The total one on 31 December 2028 can be seen from Europe, Africa, Asia, Australia and the Pacific, but not from most of the Americas; at its middle the Moon is overhead in southern China.
- **The long one is in June 2029.** On 26 June 2029 the Moon spends 102 minutes fully inside Earth's dark shadow. This one is for the Americas (the night of 25 to 26 June), Europe, Africa and the Middle East. No later one this century is longer; the next to beat it, by seconds, is on 28 May 2105.
- **Nothing up to the year 3000 beats July 2000.** Totality on 16 July 2000 lasted 106.4 minutes, and no eclipse from then to the year 3000 lasts longer. The longest in the whole list, on 31 May 318, was 106.6 minutes; the shortest, on 17 October 1529, was under two.
- **Total eclipses come in waves.** There were 60 from 1701 to 1800 and there are 85 from 2001 to 2100. Over the 50 centuries the count runs from 57 to 89.
- **When they are common, they are shorter.** In every century with 80 or more total eclipses, totality averages under 73 minutes. In every century with 62 or fewer, it averages over 86.
- **Fewer than three in ten eclipses are total.** 29% are total, 35% partial and 36% penumbral, a faint shading that is easy to miss. Every year has at least two lunar eclipses; 33 of the 5,000 years have five, next in 2132.

## Data

**`total-eclipses-2025-2033.csv`**: the ten total eclipses from 2025 to 2033, with the date (`eclipse` in words, `date`), `time_ut` and the length of totality in minutes, as listed (`totality_minutes`) and rounded (`totality_minutes_rounded`).

**`eclipses-by-century.csv`**: 50 rows, one for each century (`century`, `start_year`), with the number of total, partial, penumbral and all eclipses, and the longest and average totality in minutes. Centuries run from 1 to 100, 101 to 200 and so on, as in NASA's own tables.

**`all-lunar-eclipses.csv`**: one row for each eclipse.

| Column | Meaning |
|---|---|
| `date`, `year` | Date of the middle of the eclipse. Years are counted with a year 0, so 0 is 1 BCE and -1999 is 2000 BCE |
| `year_name` | The year in words: "2000 BCE", "2028 CE" |
| `type` | Total (the whole Moon enters the dark inner shadow), Partial (part of it does) or Penumbral (only the faint outer shadow) |
| `totality_minutes` | Minutes the whole Moon is in the inner shadow; empty unless total |
| `partial_minutes` | Minutes any of the Moon is in the inner shadow, totality included; empty if penumbral |
| `penumbral_minutes` | Minutes from first to last touch of the outer shadow: the whole eclipse |
| `date_ut`, `time_ut` | The middle of the eclipse in Universal Time (close to GMT), which we worked out from the next two columns |
| `time_td`, `delta_t_seconds` | The time as NASA lists it, in the even clock astronomers use, and how many seconds that clock is ahead of Universal Time |
| `umbral_magnitude`, `penumbral_magnitude` | How deep the Moon goes into the inner and the outer shadow, in Moon widths: 0.5 is half covered, 1 or more is fully inside, below 0 is a miss |
| `gamma` | Closest distance of the Moon's centre from the middle of the shadow, in Earth radii; negative to the south |
| `detail` | NASA's note, if any: central total eclipse, whole Moon in the outer shadow, or first or last of a Saros series |
| `saros_series` | Family of similar eclipses about 18 years and 11 days apart |
| `zenith_latitude`, `zenith_longitude` | Where the Moon is straight overhead, in degrees; south and west are negative |
| `catalog_number` | NASA's number, 1 to 12064 |

Two columns of the original are left out: the count of lunar months since January 2000, and a code for the solar eclipses just before and after.

## Caveats

- **The date can be a day off the one people saw.** NASA dates each eclipse by its steady astronomical clock. In 2000 BCE that clock is almost 13 hours ahead of Universal Time, so `date_ut` differs from `date` in 1,691 rows, though in none between 1900 and 2100. Your local date can differ again: the eclipse of 31 December 2028 falls on New Year's Day in Japan and Australia.
- **Old and far-off times are estimates.** Earth's rotation changes in ways nobody can predict exactly. NASA puts the likely error at about an hour in 2000 BCE and half an hour in 3000 CE. This shifts the time of day and the places that can see an eclipse, not how long totality lasts.
- **Old dates use the old calendar.** Dates up to 4 October 1582 are in the Julian calendar, later ones in the Gregorian. Many programs cannot read years before 1 as dates, so those columns are text.
- **Borderline types depend on the method.** Earth's shadow has a blurred edge, and NASA uses one of two common rules for its size (Danjon's). By the other, a few very shallow eclipses change type (3 March 1988 is penumbral here and partial there), and some of the faintest are eclipses there but not listed here.
- **An eclipse in the list may not be visible where you are.** It can be seen only where the Moon is up at the time. NASA's [table for 2021 to 2030](https://eclipse.gsfc.nasa.gov/LEdecade/LEdecade2021.html) says where each of the next ones can be seen.

## Source and licence

Fred Espenak and Jean Meeus, [Five Millennium Catalog of Lunar Eclipses: -1999 to +3000](https://eclipse.gsfc.nasa.gov/LEcat5/LEcatalog.html), NASA/TP-2009-214173, from the [text version](https://eclipse.gsfc.nasa.gov/5MCLE/5MKLEcatalog.txt). NASA explains the columns in its [key to the catalog](https://eclipse.gsfc.nasa.gov/LEcat5/LEcatkey.html), the [uncertainty in the times](https://eclipse.gsfc.nasa.gov/LEcat5/uncertainty.html), the [size of the shadow](https://eclipse.gsfc.nasa.gov/LEcat5/shadow.html) and the [colour of an eclipse](https://eclipse.gsfc.nasa.gov/LEcat5/appearance.html).

The terms, on the same page as the key: "Permission is freely granted to reproduce this data when accompanied by an acknowledgment". If you reuse the data, include it:

> Eclipse Predictions by Fred Espenak and Jean Meeus (NASA's GSFC)

## Upkeep

This is a frozen snapshot, copied on 26 December 2026. The catalog is a finished publication: it already runs to the year 3000, and NASA's file has not changed since 2013.
