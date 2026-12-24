---
title: Designing a marketplace that stays simple
summary: What I’ve learned about keeping a complex product simple enough to run well.
date: 2026-10
updated: 2026-12-25
search: Marketplace architecture, kept simple
about: How to design a marketplace that stays simple: what to build first, what to leave out, and how to keep a complex product easy to run. By a founding engineer.
series: System design 1 of 3
---

I’m the founding engineer and head of engineering at [Treasure Fox](https://treasurefox.ai), a marketplace for mid-century furniture. [James](https://www.linkedin.com/in/jamesadame/) set the vision, [Ryan Copeland](https://www.linkedin.com/in/ryanearlcopeland/) led design, and [Ali](https://www.linkedin.com/in/suleman-ali-saif/) built the vision AI. This is how I think about the work, not a description of the system itself.

## Start with what can’t go wrong

Before choosing any tools, I write down what must never happen. In a marketplace that’s usually money moving twice, or one piece selling twice. Those few lines decide more of the design than any framework does.

## Fewer parts

Every extra part is something to deploy, watch and fix at night. A small team should begin with one well-organised application, and split it only when there’s a reason you can point to.

[[architecture]]

## Do only what someone is waiting for

If a person is waiting for the answer, do it now and do it fast. Everything else can happen quietly afterwards.

## Decide early what would change your mind

Simple is a choice, not a lack of ambition. I note in advance what would end it, such as more traffic, bigger customers or a new market. Until then, extra machinery is only more to run.

## Work closely with design

The best technical decisions I’ve made came from asking a designer what the moment should feel like, then building backwards from that.

Next: [payments and delivery](/blog/payments-escrow-and-delivery-design/), then [scans and search](/blog/scans-listings-and-search-design/).
