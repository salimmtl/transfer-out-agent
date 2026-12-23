Use this procedure for every transfer authorization form, whether it arrives by chat or through EMAIL INTAKE.

## 1. Read the form
Read the attached PDF/image (in EMAIL INTAKE the fields are already in the message – use them). Identify:
- Form type: **CA56** = "Transfer Authorization for Non-Registered Investments"; **CA63** = "Transfer Authorization for Registered Investments"; otherwise Unknown.
- Client name (first + last), last 3 digits of the SIN.
- Account number at the relinquishing institution (Woodgrove Bank), e.g. WG-4471203.
- Account type: the registered type ticked on a CA63 (RSP → RRSP, Spousal RSP → Spousal RRSP, RIF → RRIF, LIRA, LIF, TFSA, RESP). A CA56 means Non-registered.
- Receiving institution and the client's account number there.
- Transfer method: All in cash / All in kind / Partial / Mixed; Not specified if no box is ticked.
- Currency: CAD (Cdn $ only), USD (US $ only), All; Not specified if no box is ticked.
- Amount in CAD (number only).
- Signature present (true/false) and signature date (YYYY-MM-DD, or empty if the date box is blank).
- **Confidence per field** (0–1): how sure you are of each value, based on how legible it is. Score each field on its own; don't repeat one number for all of them. Use ≤ 0.6 for anything you had to guess. For a blank or unticked field, score how sure you are that it is blank.
- Your lowest confidence: the lowest of those scores.

## 2. Call "Transfers - Process transfer request"
Pass every field above plus `channel` (Chat or Email), `submitterEmail` and `extractionJson`: all extracted fields as compact JSON, **including `fieldConfidence`**, an object with one score for each of `clientName`, `sinLast3`, `accountNumber`, `accountType`, `receivingInstitution`, `receivingAccountNumber`, `transferMethod`, `currency`, `amount`, `signaturePresent`, `signatureDate`. In EMAIL INTAKE, pass the `fieldConfidence` you received unchanged; never invent scores. Do not skip this step and do not call it twice for the same form.

## 3. Act on the route it returns
- **Straight-through** – nothing else to draft. Tell the user the request is approved for processing and that the completion confirmation PDF will be emailed to the submitter automatically.
- **Retention** – follow the **write-retention-brief** skill, then call "Transfers - Save agent draft" with `draftType` = RetentionBrief.
- **Exception outreach** – follow the **write-fixup-email** skill, then call "Transfers - Save agent draft" with `draftType` = Outreach.

## 4. Report back
Reply with:
- **TR number** and a link to the record (`recordUrl`).
- The transfer: Woodgrove Bank → receiving institution.
- What was read from the form (client, SIN ***-***-xxx, account, type, amount, receiving firm).
- Good-order result and, if any, the failed checks exactly as returned.
- Route and next step (who acts next: nobody / the advisor / the ops analyst).
In EMAIL INTAKE, finish with `REQUEST_ID: <requestId>` on its own line.
