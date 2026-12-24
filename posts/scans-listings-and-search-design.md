---
title: Scans, listings, and search
summary: How I think about photo recognition, listings and search when a wrong answer costs trust.
date: 2026-10
updated: 2026-12-25
search: Photo recognition and marketplace search
about: How to design photo recognition, listings and search for a marketplace, where a wrong answer costs trust. Notes from a head of engineering.
series: System design 3 of 3
---

These are general notes on designing this kind of product. They don’t describe how any client’s system works.

## A confident guess is still a guess

An AI model can sound sure and be wrong. For rare or valuable things, that’s worse than no answer. So give it something trustworthy to check against, and let it say “I can’t tell.”

## Leave room for a person

Good pieces get bad photos, and some have never been recorded anywhere. Software should handle the ordinary cases and hand the odd ones to somebody who knows.

## Ask for less, later

Nobody enjoys a long form. Let people start with almost nothing, save as they go, and ask for the rest only when it matters.

## Search for what people meant

People half remember names, misspell makers and describe shapes. Good search forgives all of that, and shows only what they can actually have.

## Fail kindly

Slow and failed requests will happen. Say so plainly, keep the person’s work, and never charge for something that didn’t arrive.

The other two notes cover [the architecture](/blog/designing-a-marketplace/) and [the money](/blog/payments-escrow-and-delivery-design/).
