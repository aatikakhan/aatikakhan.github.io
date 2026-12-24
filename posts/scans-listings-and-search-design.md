---
title: Scans, listings, and search
summary: How a photo becomes a verified listing, how forty listings upload at once, how people find a piece, and what happens when something fails.
date: 2026-10
series: System design 3 of 3
---

This note follows the other side of the product: the photo, the listing, and the search. It ends with what happens when each part of the system fails. The money side is in [payments, offers, and delivery](/blog/payments-escrow-and-delivery-design/).

## The scan pipeline

A scan is the most expensive request in the system, so it’s built to fail cheaply. You take a few photos, and they go through these steps:

1. Check the bytes are a real image, not just a file name that says so.
2. Check the user has scans left.
3. Run the model pipeline and upload the photos at the same time, so the user doesn’t wait for both in a row.
4. In the pipeline, read the object with vision models, look up verified records by similarity, and fall back to the model’s own reading if nothing is close.
5. Optional extras, like a market lookup, are skipped when they’re slow.
6. Run a validator over the result before it’s returned.
7. Save the scan to history and count it. If any earlier step fails, the user isn’t charged.

The result is a title, a likely maker, a year, a category, a size when the photos show enough to measure, a price range, a confidence score, and one flag: MCM, not MCM, or can’t tell. If the answer is not MCM, we stop there and don’t make up a year or a price.

## How the scan checks itself

A model on its own can sound sure and be wrong, so the scan also looks the piece up in a reference library of designers, makers, and models. [Ali](https://www.linkedin.com/in/suleman-ali-saif/) built the Vision AI, and I built the lookup that sits under it.

Each record in the library is described the way a photo would describe it: category, materials, construction, finish, and distinctive features. We turn that description into a vector and store it in PostgreSQL with pgvector. When you scan something, we do the same with your photo and ask for the closest records. Names, years, and countries are stored with each record but kept out of the vector, because a photo never says “Denmark.” Only records a person has verified can be used, and new records start unverified.

Every successful scan goes into your scan history with its photos, result, and the confidence. You can give it a thumbs up or down, and you can delete it. Only you can read your scans.

## Listings, and when the scan says no

Every listing starts as a draft, which you can save with almost nothing in it. Putting it on sale takes more: proof of what the piece is, from a scan or a person, and everything needed to ship it and pay you. The app tells you what’s missing, and the server checks all of it too, so no screen can skip a step.

A real piece can fail a scan because the photos were bad, or because nobody has recorded it yet. So a seller can ask for a manual verification on any draft, with the maker, period, material, a short story, and proof photos like a label or a stamp. Each listing can have one open request. If it’s accepted, the listing is verified. If it’s rejected, the seller gets a note and can send a new one.

After a listing is live, a buyer can still report it as not MCM. The listing stays up while we review it, and we either keep it, with a note, or remove it, which sends it back to a draft with the reason. That report is separate from a problem report on a paid order.

## Finding a piece

Search only looks at listings that are for sale. As you type, it suggests people, makers, titles, and categories. A match in the title counts for more than one in the category, because that’s usually what people meant. People you’ve blocked never show up.

A saved search becomes a watch. When a new listing matches your term, you get one notification, and tapping it reopens the search. A seller is never notified about their own pieces.

## The assistant

The assistant answers questions about style, about listings, and about using the app, and it sticks to furniture, design, and the marketplace. The server gathers what’s relevant to the question, including matching listings, and passes only that to the model. The model never talks to the database directly.

## Keeping the AI bill in check

Every scan and every assistant reply costs real money, so each account has an allowance. It’s checked before the work starts and only counted after it succeeds. People who need more can buy it. The payment side is in [payments, offers, and delivery](/blog/payments-escrow-and-delivery-design/).

## The hard cases

Each case has the problem, what I built, and the trade-off I accepted.

### AI scans are slow, cost money, and are sometimes wrong

#### The problem

A scan can take a minute or more, every one costs model calls, and a confident wrong answer would put a fake listing in a marketplace that sells on trust.

#### What I did

The pipeline above checks the image, runs the models and the uploads in parallel, and checks the answer against a library of verified records. A piece that isn’t MCM stops there. Slow extras are skipped, a validator checks the result, and the user is only charged after success.

#### The trade-off

A real piece can be turned away because its photos were bad. That’s why a seller can ask a person to verify it instead.

### A seller uploads forty listings at once

#### The problem

Forty scans can’t run inside one request, and running them all at once would hit model rate limits and starve everyone else.

#### What I did

Bulk upload takes a folder of photos or a spreadsheet and creates one draft per row. The scans run a few at a time in the background. Each draft has its own status, so the app shows progress and the seller can cancel. The job stops at drafts, and each one still has to pass the normal checks to go live.

#### The trade-off

Running a few at a time makes a big upload slower. It also means one large shop can’t slow the app down for everyone else.

### Hot pages are read far more than they change

#### The problem

The homepage feed, a profile, and a seller page are read constantly, and each one joins several tables.

#### What I did

Redis sits in front of them and keeps each page for a short time. When something changes, the old copy is cleared at once. If Redis is down, the pages read from PostgreSQL.

#### The trade-off

A page can be slightly out of date for a moment. The short lifetime keeps that small, and whether a piece is still for sale is always checked again at checkout.

## What fails, and what happens

This is the table I’d want in front of me at 2 a.m.

| If this fails | The user sees | How it recovers |
| --- | --- | --- |
| The cache is down | Slightly slower pages. | Pages read from the database instead. No money state is lost. |
| The database is unreachable | Errors, for as long as it lasts. | Stripe keeps retrying, so a paid order catches up when the database is back. |
| Stripe is slow or down | Checkout can’t start. Money already held stays held. | Payouts try again on their own. |
| Stripe sends an event twice | Nothing. | The event is already claimed, so the second copy is ignored. |
| An AI model is slow or down | The scan fails, and it’s free. | Optional steps are skipped. The user scans again. |
| A carrier call fails | Fewer shipping options for a while. | The seller can retry, and a retry is safe. |
| A push notification fails | A late notification. | It’s already stored, so it shows up the next time the app opens. |
| A bad deploy | Nothing, if staging caught it. | Staging goes first, and production checks itself after every release. |

## What would make me change it

Simple is a choice, and I decide up front what would end it. Growth in traffic would mean more servers. Bigger shops would mean moving background work onto its own machines. Heavier reading would mean a second copy of the database. Until one of those arrives, each would only be more to run.
