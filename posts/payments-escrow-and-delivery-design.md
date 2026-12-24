---
title: Payments, escrow, and delivery
summary: What to settle before a marketplace takes its first payment, especially when every piece is one of a kind.
date: 2026-10
updated: 2026-12-25
search: Marketplace payments, escrow and payouts
about: Marketplace payments, explained: trusting the payment provider, holding money for a reason, two buyers for one piece, and delivery. What to settle before launch.
series: System design 2 of 3
---

These are general notes on marketplace payments. They don’t describe how any client’s system works.

Taking a payment is the easy part. The design is in everything that can happen next.

## Trust the payment provider, not the phone

Phones lose signal and people close apps. An order should be marked paid when the provider confirms it, never because a screen said so.

## Expect every message twice

[Stripe says](https://docs.stripe.com/webhooks) the same event can arrive more than once. Handling a repeat should change nothing.

## Decide who wins

Two people can want the same one-off chair at the same moment. Choose the rule before it happens. Mine is that the first paid order wins and the other buyer is refunded in full.

## Hold money for a reason

Holding a payment until the buyer has seen the piece protects both sides. It also means deciding early what happens in a cancellation, a dispute or a damaged delivery.

## Delivery is part of the product

A lamp and a sideboard don’t travel the same way. Show the real price before payment, and never surprise the buyer with a second bill.

## Keep a person in the loop

Rules can settle most orders. A scratched sideboard needs somebody’s judgement.

Next: [scans, listings and search](/blog/scans-listings-and-search-design/).
