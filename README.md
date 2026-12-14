# Woodgrove Account Transfers – Transfer-Out Agent with Retention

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
> - **Copilot Credit consumption**: the **Transfer-Out Agent** runs on the Copilot Studio **Microsoft Copilot
>   harness**, and the Copilot Studio **workflows** are billed per action. Every build, test, evaluation and run
>   consumes Copilot Credits, including the form-reading (vision) step for each emailed PDF
> - **Database capacity**: transfer requests store the original form PDF and the confirmation PDF as Dataverse
>   file columns
> - **AI output**: extracted values, retention briefs and fix-up emails are **drafts for a person to review**,
>   not advice, decisions or commitments
>
> Review and test it in a non-production environment before any wider use, and set a credit cap on the
> agent and workflows. There is **no guarantee of updates, bug fixes or ongoing maintenance.**

A Power Platform accelerator for the **account transfer-out** process at a wealth management firm. Another firm
sends a signed **Transfer Authorization** form asking the bank to release a client's account. A Copilot Studio
agent reads the scanned form, deterministic workflows check it against the account on file and apply a retention
threshold, and people stay in the loop where it matters: the **advisor** for large transfers and the **ops analyst**
for forms that aren't in good order. Completed transfers produce a confirmation PDF that is emailed to whoever
submitted the request, and every step is audited.

It is built as a demonstration accelerator for sharing with customers, so the architecture is deliberately small,
portable and easy to read. *Woodgrove Bank, Contoso Investments, Fabrikam Wealth, Northwind Securities and
Tailspin Financial are fictitious.*

![One request, three possible paths](screenshots/process-overview.png)

## Watch the demo

[![Watch the 2½-minute demo](screenshots/demo-video-poster.png)](docs/video/transfer-out-agent-demo.mp4)

A 2½-minute walkthrough: a scanned form goes to the Transfer-Out Agent, the good-order check flags what's missing,
the fix-up email is drafted, and the request moves through the process in the Transfer Workbench.
Select the image to play it ([`docs/video/transfer-out-agent-demo.mp4`](docs/video/transfer-out-agent-demo.mp4)),
or download it from the [latest release](../../releases/latest).

---

## What it does

1. **Intake**: a receiving firm emails a scanned transfer form to the intake mailbox, or a staff member attaches
   it in a chat with the agent in Teams or Microsoft 365 Copilot. The form is read with vision into structured
   fields, each with a confidence score.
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

## What's in the box

The solution is `MSSEWoodgroveAccountTransfers`. It ships under the **Microsoft Solution Engineering** publisher
(prefix `msse`).

| Piece | Description |
| --- | --- |
| **Dataverse** | *Client Account*, *Transfer Request* (one row holds the whole case: extracted values, good order, retention, outreach and completion PDF) and *Transfer Audit Log*, 14 global choices, auto-numbered request IDs (`TR-####`) |
| **Business process flow** | *Transfer-Out Process*: Received → Good Order Check → Human Review → Processing → Closed. It advances automatically as the request moves |
| **Security roles** | *MSSE Transfers Ops Analyst* · *MSSE Transfers Advisor* · *MSSE Transfers Admin* |
| **Copilot Studio agent** | **Transfer-Out Agent** on the **Microsoft Copilot harness**. Three skills: *process-transfer-form*, *write-retention-brief* and *write-fixup-email*. Two workflow tools, plus the Dataverse MCP server for read-only status questions such as "Which transfers are waiting for outreach approval?" |
| **Copilot Studio workflows** | *Transfers - Email intake* · *Process transfer request* · *Save agent draft* · *Apply decision* · *Complete transfer* · *Sync process stage* · *Send sample form (rehearsal)* |
| **Model-driven app** | **Woodgrove Transfers Hub** with the **Transfer Workbench** generative page (see below), plus forms, views, charts and the *Transfers Overview* dashboard |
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

A single generative page for the people in the loop:
- **Queue**: filters and search, with each request's route, status and process stage.
- **Process stepper**: shows where the selected request is.
- **Form vs. file**: values read from the form next to the values on file.
- **Good order**: the result, with the reasons for any failed check.
- **Retention panel**: shows the brief and lets the advisor record the outcome.
- **Outreach panel**: holds the editable draft, with **Approve & send**.
- **Completion**: a link to the confirmation PDF.
- **Audit timeline**: every logged event for the request.

![A sample transfer authorization form](screenshots/sample-form.png)

## Repository layout

```
packages/      Managed and unmanaged solution zips + deployment settings template
solution/      Unpacked solution source (tables, apps, generative page, agent, workflows, BPF)
agent/         Transfer-Out Agent instructions and skills (readable copy)
data/          Client accounts to import for the demo (CSV)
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
2. **Load the demo client accounts.** In *Woodgrove Transfers Hub*, open **Client Accounts**, choose
   **Import from CSV**, and select [`data/ClientAccounts.csv`](data/ClientAccounts.csv). First replace
   `advisor@yourtenant.example` with the advisor who should receive retention briefs, for example your own address.
3. **Turn on the workflows.** In Copilot Studio → **Workflows**, open each *Transfers - …* workflow. Check that its
   connections are valid, and turn it on if it isn't already.
4. **Publish the agent.** Open **Transfer-Out Agent** in Copilot Studio. Check that its tools have connections,
   then **Publish** it and add it to **Teams and Microsoft 365 Copilot** under *Channels*.
5. **Assign roles and share.** Give *Basic User* plus the right *MSSE Transfers* role to each demo user, then
   share *Woodgrove Transfers Hub* and the agent with them.
6. **Set a credit cap** for the environment in the Power Platform admin center.

## Using it

**The demo:** [`docs/deck/Transfer-Out-Process-Overview.pptx`](docs/deck/Transfer-Out-Process-Overview.pptx) is a
four-slide, non-technical overview to present first. It covers the process, the three paths, the personas and what
the demo will show. The speaker notes include the demo steps.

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
| 2 Retention | Raman | Dubois | Oyelaran | Brief in Teams. In the Workbench, record **Partly kept** with an amount and a reason. The rest is completed and the PDF emailed |
| 3 Not in good order | Beringer | Patel | Lindqvist | The agent lists exactly what's wrong and drafts the fix-up email. In the Workbench, edit it and select **Approve & send** |

See [`demo-forms/README.md`](demo-forms/README.md) for each form and its expected result.

**As an advisor:** open the Teams notification or the Workbench, read the brief, call the client, then record the
outcome. **As an ops analyst:** review the draft in the Workbench, edit it if needed, and approve it.
**As a team lead:** follow the process stage of every request and the *Transfers Overview* dashboard.

## Customizing

| To change | Where |
| --- | --- |
| Retention threshold, minimum confidence, mailbox, ops analyst | Environment variables (read at run time) |
| Agent tone, retention brief or fix-up email style | The agent's instructions and skills in Copilot Studio (a readable copy is in `agent/`) |
| Good-order rules and routing | The *Transfers - Process transfer request* workflow in Copilot Studio |
| Confirmation PDF layout | The *Transfers - Complete transfer* workflow (it builds the PDF from HTML) |
| The Workbench page | Edit the generative page in the app designer (its source is in `solution/…/uxagentprojects`) |

## Notes and limitations

- **This harness charges for every turn.** The agent and the workflows consume Copilot Credits for build, test and
  every run, including the vision step that reads each emailed PDF. Cap them.
- **The agent never decides.** Good order and routing are decided by the workflow. Retention outcomes are recorded
  by the advisor, and outreach emails are sent only after an analyst approves them.
- **Chat uploads aren't stored as the form document.** In chat the agent reads the attachment and saves the
  extracted values. Only the email path stores the original PDF on the record.
- **Corrected forms must arrive as a new email.** Replies (`RE:` / `FW:`) are ignored to avoid loops, and the
  fix-up email tells the sender this.
- **The confirmation PDF is generated through OneDrive** (HTML → PDF): a working copy lands in a
  `/WoodgroveTransfers` folder of the connection's OneDrive.
- **Signature checks** confirm a signature is present and dated. There is no specimen matching.
- **Simulated settlement.** "Approved for processing → Completed" stands in for the real custodian or ATON
  transfer.

Out of scope by design: time-target escalation (target dates are recorded), inbound transfers, and integration with
a core wealth platform. The data model leaves room for them later.

## License

[MIT](LICENSE). Provided as is: see the
[disclaimer](#woodgrove-account-transfers--transfer-out-agent-with-retention) at the top of this page.
