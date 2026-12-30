# How it works

## The big picture

Think of a restaurant. The **pantry** holds ingredients (lessons), the **order book** holds what this family did (ticks), the **kitchen** combines the two, and the **waiter** brings plates to the table. Each has one job.

| Part | File | Job |
|---|---|---|
| Pantry | `js/data.js`, `js/plan.js` | Ready-made stories, books, songs, verses and 107 maths lessons. Never changes while you use the app |
| Order book | `js/store.js` | What this family chose and ticked, kept in the browser as `homeschool.v1` |
| Kitchen | `js/core.js` | Every rule and every number: what is due, what counts, percentages |
| Plates | `js/day.js`, `week.js`, `dash.js`, `progress.js`, `settings.js` | One screen each: the markup, and a `vals()` that fills it |
| Waiter | `js/render.js` | Puts markup plus values on the page, changing only what differs |
| Front of house | `js/app.js` | Holds the state, picks phone or iPad layout, saves, watches the clock |

## What happens when you tap a tick

1. The button calls `toggle(id)` in `core.js`.
2. That calls `set({ ticks })` in `app.js`, which saves to the device straight away and asks for one redraw.
3. `draw()` runs `core()` again on the new state, the open tab's `vals()` builds the values, and `render.js` updates the page.

No screen keeps its own copy of a number, so Day, Week, Dashboard and Progress cannot disagree.

## The template language

Markup is plain HTML with three additions: `{{ holes }}`, `<sc-for list="{{ x }}" as="y">` and `<sc-if value="{{ x }}">`. Values always go in as text, never as HTML, so a name like `<b>` shows as typed and cannot run anything.

## The calendar

`todayIn(start)` turns the device's date into week 1 to 13 and day 0 to 6. Before the term the day is -1; after it, week 13 day 7. The app checks every minute and moves to the new day by itself.

A lesson's name is `week-subject-day`, such as `3-numbers-2`. Ticks are kept by that name, not by date, so changing the start date moves the whole plan and its ticks together.

## What a ticked lesson remembers

A tick is like a receipt: it shows what was bought, even if the shop later changes its shelves. When a week's story, book, verse or maths lesson changes, `keep()` first writes down what the ticked lessons were, in `kept` (`3-bible-0.story` = `noah`). `itemOf()` reads that before it looks at the week's choice. Unticking throws the receipt away.

## What counts in a percentage

- Lessons before today, plus anything ticked. Today's lessons join once ticked, so a morning never starts behind.
- A bigger week chosen part way through adds lessons from that day on. `since` holds the day.

## A new term

After week 13, `nextTerm()` starts a fresh record. His lists, verses, habits and maths go with him, and the finished term is put away whole in `past`, which every saved copy carries. The ready-made stories and books are the same 13 weeks again.

## Maths

`samFrom` is the lesson for week 1. Week 2 is the one after it, and so on for 12 weeks; week 13 is rest. If the lessons run out, the last one repeats and another can be chosen. Lessons before `samFrom` count as done.

## Saving, and what can go wrong

- Each device has its own record. Two phones do **not** sync. "Save a copy" and "Open a copy" move everything across and replace what is there.
- Notes, `kept`, `since` and `past` were added on 30 December 2026. An older record opens without them.
- Anything read back passes `clean()`, which drops damaged parts instead of crashing.
- A record that cannot be read is set aside as `homeschool.v1.unreadable`, and the app says so.
- If the device refuses to save, a black bar says so.
- Clearing the browser's website data deletes the record. Keep a copy.

## Offline and new versions

`sw.js` keeps a copy of the app's files. Each version is saved whole and served whole. A new version downloads in the background and swaps in the next time the app is opened or come back to. **Before every push run `node tests/stamp.mjs`**, or devices never see the change (the tests check it). A new file also goes in `FILES`.

## Privacy

This repository and its page are public. No name, tick or note belongs in it. `tests/fixture.js` is a made-up family.

## Tests

- `tests/unit.mjs`: rules, saving, calendar, and every screen built for before, during and after the term.
- `tests/browser.py`: taps through the app in Chromium and WebKit (Safari's engine) with the clock fixed; also offline, midnight, a full device and ten window sizes.
