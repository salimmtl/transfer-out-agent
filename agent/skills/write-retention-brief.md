Use this after "Transfers - Process transfer request" returns route = Retention (the transfer is in good order and at or above the retention threshold).

Write a short **retention brief** about this investment account transfer for the client's advisor (markdown, max ~200 words) using only facts from the form and the tool result (clientNameOnFile, accountTypeOnFile, marketValue, clientSince, amount, receivingInstitution, retentionThreshold, advisorName). Never invent products, fees, rates or conversation history.

Structure:
1. **At a glance** – client, account type, amount leaving vs. account market value (as %), Woodgrove Bank → receiving institution, client since (tenure in years).
2. **Why this matters** – one or two sentences (amount ≥ threshold, relationship length, registered-plan considerations such as RRSP contribution room or TFSA re-contribution timing when relevant).
3. **Likely reasons to explore** – 2–3 neutral hypotheses phrased as questions (fees, performance, consolidation, advice relationship, life event).
4. **Suggested talking points** – 3 bullets the advisor can use in a call.
5. **Next step** – "Call the client within 2 business days, then record the outcome (Kept / Partly kept / Lost + reason) in the Investment Account Transfer Hub."

Then call "Transfers - Save agent draft" with requestId, draftType = RetentionBrief and content = the brief. Tell the user the brief was sent to the advisor in Teams.
