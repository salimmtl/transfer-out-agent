# Investment Account Transfer Accelerator for Financial Services & Insurance

**AI reads the paperwork, rules decide, people approve, and every step can be proven.**

> [!CAUTION]
> **Disclaimer**
>
> This accelerator is provided **"as is"**, without warranty of any kind. It is a personal sample,
> **not an official Microsoft product**, and is not supported by Microsoft Support.
>
> **Neither Microsoft nor the author is responsible** for how this tool is used or for any impact it
> has on your environment, including but not limited to:
>
> - **Data**: records created and updated by the agent and workflows, emails sent from the configured
>   mailbox, Teams messages posted to advisors and analysts, and files created in OneDrive
> - **Copilot Credit consumption**: the **Investment Transfer-Out Agent** runs on the Copilot Studio **Microsoft Copilot
>   harness**, and the Copilot Studio **workflows** are billed per action. Every build, test, evaluation and run
>   consumes Copilot Credits, including the form-reading (vision) step for each emailed PDF
> - **Database capacity**: transfer requests store the original form PDF and the confirmation PDF as Dataverse
>   file columns
> - **AI output**: extracted values, retention briefs and fix-up emails are **drafts for a person to review**,
>   not advice, decisions or commitments
>
> Review and test it in a non-production environment before any wider use, and set a credit cap on the
> agent and workflows. There is **no guarantee of updates, bug fixes or ongoing maintenance.**

**For banks, wealth managers, investment dealers and insurers** that still process client instructions from scanned forms and email.

When a client moves an investment account **from one financial institution to another**, the *receiving institution* sends a signed **Transfer Authorization** form to the *relinquishing institution*, which must check it and release the assets. Today an operations team keys in each form, compares it with the account, chases missing information, and only sometimes tells the advisor before a large account leaves.

This accelerator shows the relinquishing institution's side of that process, run by a **Copilot Studio agent** and **workflows** with people in control:

- **AI reads.** The agent reads the scanned form and scores its confidence in each field.
- **Rules decide.** Deterministic checks, not the AI, decide whether the request is in good order and where it goes.
- **People approve.** Advisors handle large transfers, and operations analysts approve every email that goes to a client.
- **Everything is recorded.** Reviewers see the form next to the extracted values and the account on file, with a full audit trail.

It's a Power Platform demonstration accelerator: deliberately small, portable and easy to read. It uses Canadian forms and registered plans (RRSP, TFSA, RRIF…). *Woodgrove Bank, Contoso Investments, Fabrikam Wealth, Northwind Securities and Tailspin Financial are fictitious.*

![One request, three possible paths](screenshots/process-overview.png)

## What's new in 2.0

- **Evidence view**: the scanned form beside every value the AI read, its confidence and the value on file.
- **Priority queue**: assets at risk, business days left, the next action and who owns it.
- **Demo Center**: check the setup, load the demo data, run nine scenarios for real, and reset.
- **Confidence for every field**, and target dates that follow the *Target Business Days* setting.
- **Fixed**: an outreach approval on a retention request could stop the advisor's outcome from being applied.

## Watch the demo

> Recorded with version 1.0. The process is the same, but the app has changed: see the screenshots below.

[![Watch the 2½-minute demo](screenshots/demo-video-poster.png)](docs/video/transfer-out-agent-demo.mp4)

A 2½-minute walkthrough: a scanned form goes to the Transfer-Out Agent, the good-order check flags what's missing,
the fix-up email is drafted, and the request moves through the process in the Transfer Workbench.
Select the image to play it ([`docs/video/transfer-out-agent-demo.mp4`](docs/video/transfer-out-agent-demo.mp4)),
or download it from the [latest release](../../releases/latest).

---

## What it does

1. **Intake**: a receiving firm emails a scanned transfer form to the intake mailbox, or a staff member attaches
   it in a chat with the agent in Teams or Microsoft 365 Copilot. The form is read with vision into structured
   fields, each with its own confidence score.
2. **Good-order check**: a workflow, not the AI, matches the account on file and checks:
   - client name and SIN
   - signature and signature date
   - the right form for the account type (CA56 non-registered vs CA63 registered)
   - transfer method and currency
   - open orders
   - RRIF minimum payment
   - extraction confidence
3. **Routing** to one of three paths:
   - **Straight-through**: in good order and under the **$50,000** retention threshold. Completed with no
     human touch.
   - **Retention**: in good order and at or above the threshold. The agent writes a **retention brief** and the
     advisor is notified in Teams. The advisor records **Kept / Partly kept / Lost** with a reason code.
     Whatever isn't kept is completed.
   - **Exception outreach**: not in good order. The agent drafts a **fix-up email** listing exactly what's
     wrong. An ops analyst edits and **approves** it in the app, then it's sent from the mailbox.
4. **Completion**: a **confirmation PDF** is generated, stored on the request and emailed to the submitter.
5. **Audit and tracking**: every decision, approval and outcome is written to the **Transfer Audit Log**, and the
   **Transfer-Out Process** business process flow shows where each request is:

```
Received → Good Order Check → Human Review (advisor / ops analyst) → Processing → Closed
```

![Who does what](screenshots/personas.png)

### The same pattern for other financial services and insurance documents

Only investment account transfers are included. The same steps (read, check, route, approve, record) fit other paper-based processes:

| Document | What the rules would check | Who decides |
| --- | --- | --- |
| Insurance policy replacement | Policy in force, surrender charges, replacement disclosure signed | Retention or licensed advisor |
| Insurance claim form | Coverage dates, policy limits, required attachments | Claims adjuster |
| Beneficiary change | Owner signature, irrevocable beneficiary consent, shares total 100% | Policy or account services |
| New account and KYC package | ID validity, address match, risk profile complete | Compliance analyst |
| Loan or mortgage documents | Income evidence, signatures, dates within policy | Underwriter |

## What's in the box

The solution is `MSSEWoodgroveAccountTransfers`. It ships under the **Microsoft Solution Engineering** publisher
(prefix `msse`).

| Piece | Description |
| --- | --- |
| **Dataverse** | *Client Account*, *Transfer Request* (one row holds the whole case: extracted values, good order, retention, outreach and completion PDF) *Transfer Audit Log* and *Demo Scenario* (sample forms and expected results), 14 global choices, auto-numbered request IDs (`TR-####`) |
| **Business process flow** | *Transfer-Out Process*: Received → Good Order Check → Human Review → Processing → Closed. It advances automatically as the request moves |
| **Security roles** | *MSSE Transfers Ops Analyst* · *MSSE Transfers Advisor* · *MSSE Transfers Admin* |
| **Copilot Studio agent** | **Investment Transfer-Out Agent** on the **Microsoft Copilot harness**. Three skills: *process-transfer-form*, *write-retention-brief* and *write-fixup-email*. Two workflow tools, plus the Dataverse MCP server for read-only status questions such as "Which transfers are waiting for outreach approval?" |
| **Copilot Studio workflows** | *Transfers - Email intake* · *Process transfer request* · *Save agent draft* · *Apply decision* · *Complete transfer* · *Sync process stage* · *Send sample form (rehearsal)*, started from the Demo Center |
| **Model-driven app** | **Investment Account Transfer Hub** with the **Transfer Workbench** and **Demo Center** generative pages (see below), plus forms, views, charts and the *Transfers Overview* dashboard |
| **Environment variables** | *Retention Threshold* (50000) · *Target Business Days* (10) · *Minimum Extraction Confidence* (0.8) · *Intake Mailbox* · *Ops Analyst Email* |
| **Connection references** | Dataverse (workflows and agent MCP), Office 365 Outlook, Microsoft Teams, OneDrive for Business, Agents |

### The agent

- **Instructions** hold the global rules: scope, privacy (only the last three digits of a SIN are ever shown),
  and **"never decide good order or the retention threshold yourself"**.
- **Skills** hold the procedures: reading the form, writing the retention brief, and drafting the fix-up email.
- **Tools** do the work. The workflows make every rule-based decision and write to Dataverse, so the outcome is
  the same every time and fully audited.

The agent's instructions and skills are in [`agent/`](agent) for reference.

### The Transfer Workbench

![The Transfer Workbench](screenshots/workbench.png)

One page for the people in the loop:
- **Key figures**: assets at risk, assets retained, open requests, requests past their target date and emails to approve.
- **Priority queue**: each request's receiving institution, amount, business days left and next action, with filters and
  search. High priority means past the target date, due within 2 business days, or $250,000 or more under retention
  review.
- **Evidence view**: the scanned form beside the extracted values (see below).
- **Good order**: the result, with the reasons for any failed check.
- **Retention panel**: shows the brief and lets the advisor record the outcome.
- **Outreach panel**: holds the editable draft, with **Approve & send**.
- **Process stepper, completion and audit timeline**: where the request is, the confirmation PDF and every logged event.

![Evidence view: the scanned form next to the extracted values, confidence and values on file](screenshots/evidence-view.png)

The evidence view highlights mismatches, blanks and low-confidence fields, including differences the good-order rules
don't check.

### The Demo Center

![The Demo Center](screenshots/demo-center.png)

Checks the setup, loads the demo data, runs any of the nine scenarios through the real process, compares each result with
what was expected, and resets the demo. Reset deletes only the requests for the demo scenario accounts, after you confirm.

![A sample transfer authorization form](screenshots/sample-form.png)

## Repository layout

```
packages/      Managed and unmanaged solution zips + deployment settings template
solution/      Unpacked solution source (tables, app, generative pages, agent, workflows, BPF)
agent/         Investment Transfer-Out Agent instructions and skills (readable copy)
data/          Demo client accounts (CSV), if you prefer importing to using the Demo Center
demo-forms/    Scanned-look sample transfer forms: three scenarios × three sets (A, B, C)
docs/deck/     Four-slide executive overview to present before the demo (.pptx and .pdf)
docs/video/    2½-minute demo recording (.mp4)
screenshots/   Images used in this README
```

## Getting started

### Prerequisites

- A Power Platform environment with Dataverse, and the System Administrator role to import.
- **Copilot Studio** with capacity for the **Microsoft Copilot harness** and **workflows** (usage-based Copilot
  Credits).
- Connections for **Dataverse**, **Office 365 Outlook**, **Microsoft Teams**, **OneDrive for Business** and
  **Agents**.
- A mailbox to receive forms. If you use a shared mailbox, the Outlook connection's account needs **Send As**
  permission on it.
- [Power Platform CLI](https://aka.ms/pac/install) if you import from the command line.

### Import the solution

Grab the zips from the [latest release](../../releases/latest) or from `packages/`. To bind the connection
references during import, copy `packages/deploymentSettings.example.json` to `deploymentSettings.json` and fill in
your connection IDs (`pac connection list`):

```powershell
pac auth create --name target --environment https://<your-env>.crm.dynamics.com/
pac solution import --path MSSEWoodgroveAccountTransfers_managed.zip --settings-file deploymentSettings.json --activate-plugins
pac solution publish
```

Use the unmanaged package (`MSSEWoodgroveAccountTransfers.zip`) for a development environment. You can also import
through **make.powerapps.com → Solutions → Import solution**; it then prompts for the connections.

### After importing

1. **Set the environment variables.** In the solution, set **Intake Mailbox** (where forms arrive and outreach
   is sent from) and **Ops Analyst Email** (who approves fix-up emails). Adjust the threshold if you want.
2. **Turn on the workflows.** In Copilot Studio → **Workflows**, open each *Transfers - …* workflow. Check that its
   connections are valid, and turn it on if it isn't already.
3. **Publish the agent.** Open **Investment Transfer-Out Agent** in Copilot Studio. Check that its tools have
   connections, then **Publish** it and add it to **Teams and Microsoft 365 Copilot** under *Channels*.
4. **Assign roles and share.** Give *Basic User* plus the right *MSSE Transfers* role to each demo user, then
   share *Investment Account Transfer Hub* and the agent with them. Loading and resetting demo data needs
   *MSSE Transfers Admin*.
5. **Open the Demo Center** in *Investment Account Transfer Hub* and fix anything the setup check flags. Then:
   - Enter the advisor who should receive retention briefs, for example your own address, and select
     **Load accounts and scenarios**.
   - Select **Add sample forms** and choose all the PDFs in [`demo-forms/`](demo-forms) at once.
6. **Set a credit cap** for the environment in the Power Platform admin center.

### Upgrading from version 1.0

Import the 2.0 package over the existing solution: the unique names haven't changed. Then publish the agent, check that
every workflow is on, and follow step 5 to load the scenarios. The app and the agent get new display names. Requests
processed by 1.0 don't have a confidence score per field, so the evidence view shows only their lowest score. Try the
upgrade in a non-production environment first.

## Using it

**The demo:** [`docs/deck/Transfer-Out-Process-Overview.pptx`](docs/deck/Transfer-Out-Process-Overview.pptx) is a
four-slide, non-technical overview to present first. It covers the process, the three paths, the personas and what
the demo will show. The speaker notes include the demo steps.

**The quickest way:** open the **Demo Center** and select **Run** next to a scenario. It emails the form to the intake
mailbox, so the whole process runs for real and uses Copilot Credits.

**Sending a form by email:** send a **new** email to the intake mailbox. The subject must contain
`Transfer Authorization` and must not start with `RE:` or `FW:`. Attach **one PDF per form**. The sender receives
the confirmation PDF. For example:

> **Subject:** Transfer Authorization – Kenji Nakamura (Northwind Securities)
> **Attachment:** SetB-Scenario1-Nakamura-Northwind-CA56.pdf

**Through chat:** open the agent in Teams, attach a form and say *"Process this transfer form"*. You can also ask
*"Which transfers are waiting for outreach approval?"* or *"How much have we retained this month?"*

**The three scenarios.** Each set (A, B, C) uses different clients, so you can rehearse and still demo fresh
requests:

| Scenario | Set A | Set B | Set C | What you show |
|---|---|---|---|---|
| 1 Straight-through | Okafor | Nakamura | Fraser | Completed with no human touch, confirmation PDF in the inbox, audit trail, process at *Closed* |
| 2 Retention | Raman | Dubois | Oyelaran | Brief in Teams. In the Workbench, compare the form with the file in the evidence view, then record **Partly kept** with an amount and a reason. The rest is completed and the PDF emailed |
| 3 Not in good order | Beringer | Patel | Lindqvist | The agent lists exactly what's wrong and drafts the fix-up email. In the Workbench, the evidence view highlights each problem. Edit the draft and select **Approve & send** |

See [`demo-forms/README.md`](demo-forms/README.md) for each form and its expected result.

**As an advisor:** open the Teams notification or the Workbench, read the brief, call the client, then record the
outcome. **As an ops analyst:** review the draft in the Workbench, edit it if needed, and approve it.
**As a team lead:** follow the process stage of every request and the *Transfers Overview* dashboard.

## Customizing

| To change | Where |
| --- | --- |
| Retention threshold, minimum confidence, target business days, mailbox, ops analyst | Environment variables (read at run time) |
| Agent tone, retention brief or fix-up email style | The agent's instructions and skills in Copilot Studio (a readable copy is in `agent/`) |
| Good-order rules and routing | The *Transfers - Process transfer request* workflow in Copilot Studio |
| Confirmation PDF layout | The *Transfers - Complete transfer* workflow (it builds the PDF from HTML) |
| The Workbench and Demo Center pages | Edit the generative pages in the app designer (their source is in `solution/…/uxagentprojects`) |

## Notes and limitations

- **This harness charges for every turn.** The agent and the workflows consume Copilot Credits for build, test and
  every run, including the vision step that reads each emailed PDF. Cap them.
- **The agent never decides.** Good order and routing are decided by the workflow. Retention outcomes are recorded
  by the advisor, and outreach emails are sent only after an analyst approves them.
- **Chat uploads aren't stored as the form document.** In chat the agent reads the attachment and saves the
  extracted values. Only the email path stores the original PDF, so the evidence view has no scan
  to show for chat requests.
- **Confidence is the AI's own estimate**, not a measured accuracy rate. Use it to decide what a person should look at.
- **The evidence view points out more than the rules check.** The good-order rules don't compare registered plan types (for example TFSA on the form, RRSP on file) or the amount with the account's market value. The view highlights both, but the route doesn't change.
- **Amounts are treated as CAD**, whichever currency is ticked on the form.
- **Corrected forms must arrive as a new email, and open a new request.** Replies (`RE:` / `FW:`) are ignored to avoid
  loops, and the fix-up email tells the sender this. The original request stays open.
- **Target dates skip weekends but not public holidays**, and are counted in Eastern Time.
- **The confirmation PDF is generated through OneDrive** (HTML → PDF): a working copy lands in a
  `/WoodgroveTransfers` folder of the connection's OneDrive.
- **Signature checks** confirm a signature is present and dated. There is no specimen matching.
- **Simulated settlement.** "Approved for processing → Completed" stands in for the real custodian or ATON
  transfer.

Out of scope by design: time-target escalation (the queue only shows priorities), inbound transfers, and integration with
a core wealth platform. The data model leaves room for them later.

## License

[MIT](LICENSE). Provided as is: see the
[disclaimer](#investment-account-transfer-accelerator-for-financial-services--insurance) at the top of this page.
