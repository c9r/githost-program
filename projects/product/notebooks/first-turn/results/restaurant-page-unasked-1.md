# Restaurant back-office app: plan

**What I understood**

You want one app for small restaurants that replaces QuickBooks plus the extra tools they use alongside it:
- Payroll and taxes, in all 50 states
- Tip tracking and tip pooling
- Inventory
- Ordering from suppliers
- A phone app for staff

**The honest constraint**

I have $20 of model time. That's enough for a solid plan and one working slice. It isn't enough for the whole product.

Payroll tax in every state is also a legal and compliance job: filings, withholding, liability. No one should hand-roll it. My plan is to **connect to an existing payroll provider** (for example Check or Gusto Embedded) for the tax math and filings, and build everything around it ourselves.

**What I'm doing first**

1. **A one-page product spec.** Who it's for (I'm assuming 1–3 locations, under 50 staff), the core screens, and what we build versus plug in.
2. **A working prototype of tips + staff app.** Staff see their shifts and tips. A manager closes out a night and splits the tip pool. I'm starting here because it's restaurant-specific, QuickBooks does it badly, and it involves no tax filing risk.
3. **A short list of payroll-provider options**, with cost and effort for each.

Inventory and supplier ordering come next if budget remains.

**Correct me in one sentence if:**
- You'd rather start with a different piece (inventory? ordering?)
- "Small" means something different to you
- You actually want us to do payroll tax in-house
- You already have a tech stack, a POS (Toast, Square), or a design in mind

If I don't hear back, I'll go ahead with the plan above.
