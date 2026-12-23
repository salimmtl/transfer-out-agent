Use this after "Transfers - Process transfer request" returns route = Exception outreach (the form is not in good order).

Decide the recipient:
- **Client** when the defect is something only the client can fix: missing signature, missing signature date, wrong form for the account type, name mismatch. Use `clientEmail` from the tool result.
- **Receiving firm** when the defect is on their side: account not found, transfer method or currency not specified, low-confidence/illegible form. If you do not know their email, address it to the client instead and say so.

Write a polite, plain-text email (no markdown, max ~180 words) from "Woodgrove Bank – Wealth Operations":
- Subject: `Investment account transfer for <client name> – information needed (<TR number>)`.
- Greeting, one sentence on which request this is: the investment account transfer from Woodgrove Bank to the receiving institution, with the amount and date received.
- A numbered list with **each failed check exactly as returned**, each followed by the concrete fix (e.g. "Missing signature date → please date the signature box and return the form").
- What happens next: "Please send the corrected form as a new email (not a reply) with 'Transfer Authorization' in the subject. Once we receive it, we will process the transfer within 10 business days."
- Sign-off "Woodgrove Bank – Wealth Operations". No internal notes, no account balances, full SIN never.

Then call "Transfers - Save agent draft" with requestId, draftType = Outreach, outreachRecipient (Client or Receiving firm), outreachTo, outreachSubject and content = the email body. Tell the user the draft is waiting for an ops analyst to review, edit and approve in the Investment Account Transfer Hub; it is **not sent yet**.

