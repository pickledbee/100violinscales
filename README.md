# 100 Violin Scales: Positions 1 through 5

An intermediate scale and bowing workbook for violin by Bruce Bowers. Free to print and share.

Free website: https://pickledbee.github.io/100violinscales/ (all 100 scales with play-along audio, metronome and a practice tracker)

The PDF edition of the book is kept in the `book` folder.

## What is inside (172 pages)

- 100 two-octave and one-string scales in 1st through 5th position, plus shifting scales
- 36 bowing patterns: détaché, legato, staccato, martelé, spiccato, collé, louré, hooked bowing, slurred staccato, and every common slur pattern
- Part 7: a full-page practice edition with every scale on its own page
- Bonus: 28 arpeggios, a bowing guide, a fingerboard map, rhythm variations, a 12-week plan, a scale tracker and a practice log
- Gear Guide: strings, rosin, shoulder rests, tuners, mutes, care, bows, stands and next-step books, with Amazon links

## Rebuilding the PDF and website

The `source` folder holds the Python scripts that engrave the notation and lay out the book (ReportLab).
Run `python3 book.py out.pdf` for the PDF. For the website, run `python3 site_svg.py` and then `python3 site.py`; the site is written to the main folder of this repo, which GitHub Pages serves.

## All-instrument pages

`treble.js` draws and plays scales for 17 treble clef instruments. To rebuild those pages, run `node source/build_treble.js` and then `python3 source/previews_treble.py`. If you ever rerun `site.py`, run these two afterward.

## Amazon affiliate disclosure

As an Amazon Associate I earn from qualifying purchases. The PDF contains Amazon affiliate links. If you buy something through one of them, I may earn a small commission at no extra cost to you.

© 2026 Bruce Bowers. All rights reserved. Free to share whole and unchanged; not for sale.
