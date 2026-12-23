# Demo forms — Transfer Authorization (fictional test data)

Three scanned-looking, image-only PDFs (Letter, 2 pages, ~150 dpi, no text layer) sent by a
**receiving** firm to **Woodgrove Bank**, the **relinquishing** institution. All names, institutions,
addresses, SINs and phone numbers are fictional (555 numbers, `.example` domains).


[`previews/`](previews/).

| Form | Receiving firm / form | Client | Key values | Scenario | Expected outcome |
|---|---|---|---|---|---|
| [`Scenario1-Okafor-Contoso-CA56.pdf`](Scenario1-Okafor-Contoso-CA56.pdf) | Contoso Investments — CA56 Non-Registered | OKAFOR, Daniel — SIN 527-310-418 | Woodgrove acct **WG-4471203** → Contoso acct 8812045 (advisor Hannah Jarvis); **All in Cash**, Cdn $ only, **$40,000**; signed "D. Okafor", dated **2026-12-07** | **1 — Straight-through, received by email** | In good order. Below the $50K retention threshold, so no retention step: the request is logged, validated and processed automatically. |
| [`Scenario2-Raman-Fabrikam-CA63.pdf`](Scenario2-Raman-Fabrikam-CA63.pdf) | Fabrikam Wealth — CA63 Registered | RAMAN, Priya — SIN 612-984-772 | Registered type **RSP**; Woodgrove acct **WG-5582917** → Fabrikam acct 3307719 (advisor Marc Tremblay); **All in Kind**, Cdn $ only, **$350,000**; signed "Priya Raman", dated **2026-12-04** | **2 — Retention, uploaded in chat** | In good order, but **$350K ≥ $50K threshold**, so it's routed to a retention advisor before the transfer is released. |
| [`Scenario3-Beringer-Contoso-CA56.pdf`](Scenario3-Beringer-Contoso-CA56.pdf) | Contoso Investments — CA56 Non-Registered | BERINGER, William — SIN 549-223-946 | Woodgrove acct **WG-1234567** (a **TFSA** in the demo data) → Contoso acct 7918268 (advisor Anthony Ivanov); All in Cash, Cdn $ only, $40,000; signed "W Beringer", **Date box empty** | **3 — Not in good order** | Rejected / returned to the receiving firm with two reasons: (a) the **non-registered CA56 form was used for a registered (TFSA) account**, which needs the CA63 registered form; (b) the **signature date is missing**. |

Notes

- Scenario 3's TFSA mismatch only shows up when the form is checked against Woodgrove's account
  record for `WG-1234567` (the form itself doesn't say TFSA). Seed that account as a TFSA in the demo data.
- Filled values use a handwriting font in blue ink; signatures use a script font. Pages carry a
  slight rotation, paper tint, noise, speckle and a faint scanner streak.

## Fresh rehearsal sets (B and C)

Same three scenarios with net-new clients, so you can run the demo again without cleaning up. The Demo Center page loads their Woodgrove client accounts (or import `data/ClientAccounts.csv`).

| Set | Scenario | File | Woodgrove account on file | Expected outcome |
|---|---|---|---|---|
| B | 1 Straight-through | `SetB-Scenario1-Nakamura-Northwind-CA56.pdf` | WG-7310452, Non-registered | In good order, $28,500 < $50K → completed, confirmation PDF emailed |
| B | 2 Retention | `SetB-Scenario2-Dubois-Tailspin-CA63.pdf` | WG-8124660, RRIF (minimum paid) | In good order, $275,000 ≥ $50K → retention brief to advisor |
| B | 3 Not in good order | `SetB-Scenario3-Patel-Northwind-CA56.pdf` | WG-2967015, **RRSP** | Missing signature date + wrong form (CA56 for a registered account) → fix-up email to client |
| C | 1 Straight-through | `SetC-Scenario1-Fraser-Tailspin-CA56.pdf` | WG-5408129, Non-registered | In good order, $22,000 → completed, PDF emailed |
| C | 2 Retention | `SetC-Scenario2-Oyelaran-Contoso-CA63.pdf` | WG-6731884, TFSA | In good order, $95,000 ≥ $50K → retention brief |
| C | 3 Not in good order | `SetC-Scenario3-Lindqvist-Fabrikam-CA63.pdf` | WG-3392507, RRSP | Missing signature + missing date + currency not specified → fix-up email to client |

