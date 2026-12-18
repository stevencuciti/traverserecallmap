# Recall Map for Traverse

A Chrome extension that reads **all** your Traverse flashcard schedules and review
history and shows them as an orbit "memory map" (four styles: Planets, Neon,
Blueprint, Riso print), with forgetting curves fitted to your own reviews.

## Install (Chrome, Edge or Brave)

1. Unzip this folder somewhere permanent.
2. Go to `chrome://extensions` and switch on **Developer mode** (top right).
3. Click **Load unpacked** and choose the unzipped `recall-map-traverse` folder.

## Use

1. Open **traverse.link** and log in as normal.
2. Click the **Memory map** button at the bottom left of the page.
3. Click **Sync all my cards**. Progress is shown in the panel; a few thousand
   cards take well under a minute.
4. The dashboard opens automatically. You can also open it any time from the
   extension's toolbar icon. To refresh, sync again.

If sync says your session has expired, reload the Traverse page and try again.

## What it reads, and what it keeps

When you click **Sync**, the extension makes read-only requests to Traverse's
database (Google Firestore, the same service the Traverse app uses) with the
login session already in your browser. It never writes or changes anything.

It reads:
- your card schedules (interval, ease, repetitions, lapses, due date, queue),
- your daily review log (which card, when, and the answer button pressed),
- level names from your course progress,
- each card's title, hanzi, keyword and pinyin (optional, for hover labels).

It keeps only those fields, in this extension's local storage on your computer.
It does not keep your name, email or any other profile details. Your login token
is read in memory for the sync only; it is never saved and never sent anywhere
except Traverse's own database. The dashboard makes no network requests.

Use **Delete synced data** on the dashboard (or remove the extension) to erase
everything it stored.

## Notes and limits

- This uses Traverse's internal data layout, which isn't a public API. If
  Traverse changes it, sync may stop working. Automated access may not be
  permitted by Traverse's terms of service; that is your call.
- Card text belongs to the course publisher (e.g. Mandarin Blueprint); keep
  exports for personal use.
- The memory model is a simplified exponential forgetting model with
  FSRS-style stability updates, fitted by gradient descent. Treat its numbers
  (recall estimates, "reviews to learn") as estimates, not verified figures.
- The model is fitted only on cards whose full history is in your review log.

Built with assistance from Claude (Anthropic).
