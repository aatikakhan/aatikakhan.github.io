---
title: Designing a marketplace as a one-person engineering team
summary: Treasure Fox sells mid-century furniture. This is the system underneath it: the architecture, the data, how a request moves, and the choices I made because I’m the only engineer.
date: 2026-10
series: System design 1 of 3
---

[Treasure Fox](https://treasurefox.ai) is a marketplace for mid-century modern furniture, MCM for short. Think 1940s to 1970s: Eames chairs, teak sideboards, that kind of thing. These three notes are about how it’s built, and about what I did when something could go wrong.

## Why it exists

Most people don’t go looking for this furniture. They inherit it, or they find it at an auction or a yard sale and can’t tell if it’s MCM at all. Every listing site then asks the same thing first: what is it? So we started with the camera. You take a photo, and the app tells you what the piece is, roughly when it was made, and what it might sell for.

Last summer we shipped the beta: identify a piece, talk to other collectors, learn the stories. Buy, sell, and ship were still ahead of us. They are not anymore. Then sellers with stores showed up with forty photos, not one, so we built bulk upload for them.

[James](https://www.linkedin.com/in/jamesadame/) set the vision as founder and creative director. [Ryan Copeland](https://www.linkedin.com/in/ryanearlcopeland/), our lead designer, turned that vision into a product people can move through. [Ali](https://www.linkedin.com/in/suleman-ali-saif/) built the Vision AI that recognizes the furniture. I built the systems underneath it.

## What the system has to do

These constraints shaped every choice that follows:

- One engineer builds, deploys, and is on call, so every part has to be easy to run and easy to debug.
- Money has to be right. A sale, a refund, and a payout must each happen once.
- Scans are slow and cost real money, because each one calls vision models.
- Furniture is big. Shipping runs through parcel, freight, and white-glove carriers that each behave differently.
- Every piece is one of a kind, so a listing can only sell once.
- Being right matters more than being fast, so the design favors correctness over raw throughput.

## Architecture at a glance

[[architecture]]

The backend is a modular monolith. One FastAPI application holds a router for each area: users, listings, orders, payments, shipping, messages, scans, and the assistant. Services under the routers hold the business rules, like escrow and subscriptions. PostgreSQL is the source of truth. The Flutter app is the main client.

I chose a monolith on purpose. One deploy and one database transaction cover an order, its listing, and its payment state together. Splitting those into services would add network failures to flows that need to succeed or fail as one piece.

## Data

PostgreSQL holds everything we can’t afford to lose, split along the lines of the business: people, listings, orders, messages, and the reference library. A cache only holds things we can rebuild.

Photos sit in private storage and are served through signed links made at read time, so a leaked link stops working.

An order keeps two separate fields: its shipping progress, and where its money is. Keeping them apart means a shipping problem can’t quietly change where the money is.

## How a request is handled

1. The request is checked before any work starts. The expensive routes have limits, so one user can’t slow down everyone else.
2. The server confirms who is asking and what they’re allowed to do. A public page treats a bad login as a visitor.
3. Each request gets one database transaction. It saves everything when the route succeeds and nothing when it doesn’t.
4. Anything slow or optional, like a notification, runs after the response or in the background.

## What runs where

Work goes in the request only when the user is waiting for the answer. Everything else moves out.

| Work | Where it runs | Why |
| --- | --- | --- |
| Reads, offers, creating a checkout | In the request | The user is waiting and the work is short. |
| Photo scan | In the request, with a time limit | The app needs the answer. Model calls and photo uploads run at the same time. |
| Payment follow-up | After the response | Stripe wants a fast answer. |
| Bulk upload scans | In the background, with progress saved | A shop’s whole catalogue can’t hold one request open. |
| Seller payouts and checkout cleanup | On a schedule, with a backup | Money shouldn’t wait for a person, and it should never move twice. |
| Push notifications | In the background | A slow call that can fail without hurting the order. |

## Security

I keep the details private, but the principles are simple:

- Card details never touch our servers. Payment happens on Stripe’s own pages.
- Every message from a payment or delivery partner is verified before it’s trusted.
- Messages are encrypted at rest, and photos are private by default.
- People can only read what belongs to them, and blocked users disappear from search and the feed.

## Operations

- Every change goes to staging first, then production, through an automated deploy that checks the service came back healthy.
- Each checkout can be followed from start to end with one search, which makes a payment question quick to answer.
- For money, Stripe is the truth. If the app and Stripe disagree, I trust Stripe and fix the app.

The next note follows the money: [payments, offers, and delivery](/blog/payments-escrow-and-delivery-design/). The one after follows the photo: [scans, listings, and search](/blog/scans-listings-and-search-design/).
