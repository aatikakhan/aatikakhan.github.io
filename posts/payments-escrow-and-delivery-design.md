---
title: Payments, escrow, and delivery
summary: How an offer becomes an order, where the money sits, how a seller gets paid exactly once, and how I handled the cases that go wrong.
date: 2026-10
series: System design 2 of 3
---

This note follows an order, from the first offer to the seller’s payout. Every piece is one of a kind and ships as freight or parcel, so the hard part isn’t taking a payment. The hard part is every way the payment can go wrong. The architecture is in [note 1](/blog/designing-a-marketplace-as-one-engineer/).

## Offers and messages

A seller chooses whether a listing takes offers and can set a minimum. An offer below the minimum is declined at once. Otherwise it appears as a card in the buyer’s chat with the seller, and the same card updates as the seller accepts or declines. The number of tries is limited, which keeps the haggling short and serious.

Accepting doesn’t charge anyone. It turns into a one-time price for that buyer, and the buyer pays at checkout with shipping, fees, and tax added. After payment the offer is marked purchased.

Messages arrive live, but they’re saved first. If the live push is missed, nothing is lost, and the next fetch returns the message.

## One payment, start to finish

This is the path of one order, as the system sees it. The order matters, because any step can fail halfway.

1. The buyer taps buy. The API checks the piece is still for sale and that nobody has paid for it, saves a pending order with the shipping choice, the quote, and the fee, and opens Stripe’s checkout.
2. The buyer pays on Stripe’s page, so card details never touch our servers.
3. Stripe calls our webhook. We verify the signature, log the event, mark the order paid with the money held, mark the piece sold, clear the cart, and tell the seller.

The webhook marks an order paid, not the buyer’s phone. The app can close or lose signal right after payment, and the order still has to end up in the right state. The pending order is the record we can always find again.

The money is held until the buyer has had time to look the piece over. Sales tax is worked out at checkout and stays out of the seller’s payout.

## Four ways a piece can travel

The seller picks which options a listing allows, and the buyer sees them at checkout.

Parcel is for smaller pieces, with live carrier rates.

Freight is for bigger pieces. Sellers turn it on per listing. The price depends on the package size and weight, and it covers dock-to-dock or liftgate delivery, since a house with no dock isn’t a warehouse.

White-glove is for pieces that need care. The crew carry the piece in, unpack it, and place it.

Pickup means the buyer collects it themselves, so there’s no carrier cost.

## The hard cases

Each case has the problem, what I built, and the trade-off I accepted.

### Two buyers pay for the same one-of-a-kind piece

#### The problem

A listing can only sell once, but two people can open checkout at the same time and both pay.

#### What I did

The server checks for a paid order before checkout and again when the payment lands, because both buyers can get that far. The first paid order wins. The second payment is refunded in full, automatically, and the buyer is told.

#### The trade-off

I don’t lock a listing while someone is in checkout, so a buyer can pay and then be refunded. A lock would stop that, but an abandoned checkout could then block a real sale. For a one-of-one item I picked no lock and a fast refund.

### Stripe sends the same webhook twice

#### The problem

Stripe delivers events at least once, so duplicates are normal. Handling one twice could charge, refund, or pay someone twice.

#### What I did

Each event is verified, then claimed once by its ID. A second copy finds the claim and does nothing. A failed event can run again. Side effects are kept apart from the payment record, so a failure in one can’t undo the other.

#### The trade-off

Every event is kept, so the log grows for good. In return, I can always show what happened to a payment and in what order.

### A seller has to be paid once, and only after the buyer had a look

#### The problem

The money should move after delivery and inspection, never twice, and never to the wrong state.

#### What I did

After delivery the buyer gets a few days to look the piece over. Then a scheduled job releases every payout that’s due, with a guard so it never runs twice at once. Each transfer carries a key built from the order, so a retry can’t pay twice. If a transfer fails, the seller sees it and can try again.

#### The trade-off

Holding the money is more work than splitting it at checkout. I chose it because a cancel or a dispute would otherwise mean taking money back from a seller.

### A buyer starts checkout and walks away

#### The problem

Abandoned checkouts shouldn’t pile up or block anything.

#### What I did

Starting checkout saves a pending order and leaves the listing open to others. The pending order is cancelled when the payment session expires, with a scheduled cleanup behind it.

#### The trade-off

Pending orders can sit around for a while. They’re harmless, and they keep the cleanup rule simple.

### A card dispute or a damaged piece after payment

#### The problem

The seller shouldn’t be paid while a problem is open, and the buyer needs a way to raise one.

#### What I did

During the inspection window a buyer can report not as described, damaged, or missing parts. That marks the order disputed and pauses the payout. A card dispute from Stripe does the same and notifies both sides.

#### The trade-off

A person reviews every report. It’s slower than a rule, but a scratched sideboard needs human judgment.

### Shipping a sofa through carriers that behave differently

#### The problem

Parcel, freight, and white-glove have different prices, cancel rules, and failure cases, and the price can’t change after the buyer pays.

#### What I did

The order stores the shipping mode and the quote the buyer saw at checkout. A label is bought only when the seller ships, so a cancel doesn’t leave one to void. Each way of shipping has its own cancel rule, and a refund waits until the carrier confirms. If a delivery fails, the payment is held until the piece is back with the seller. The buyer never gets a second invoice.

#### The trade-off

Separate rules for each carrier mean more code than one shared rule. One shared rule would have been wrong for all of them.

### A subscription has to match what Stripe says

#### The problem

Stripe owns billing, but the app has to know your plan on every request without calling Stripe each time.

#### What I did

Stripe bills and renews. Its events update a local copy of the plan, and each one clears the cached version. A cancel keeps the plan until the end of the paid period. Subscriptions and marketplace sales stay in separate ledgers, so a refund on one can’t touch the other.

#### The trade-off

The local copy can lag by however long a webhook takes to arrive. Clearing the cache on every event keeps that gap short.

## Reviews

Only the buyer of a paid order can write a review, one per item. It has stars and a note, plus optional extras such as tags, scores for the piece, the shipping, and the service, and photos. The seller can reply in public. No paid order means no review, so a star always means the piece changed hands.
