import React, { useEffect, useMemo, useRef, useState } from "react";
import {
    Badge,
    Button,
    Field,
    Input,
    makeStyles,
    MessageBar,
    MessageBarBody,
    Spinner,
    Text,
    tokens,
} from "@fluentui/react-components";
import {
    ArrowClockwiseRegular,
    ArrowUploadRegular,
    CheckmarkCircleRegular,
    ClipboardTaskRegular,
    DatabaseArrowUpRegular,
    DeleteRegular,
    DocumentMultipleRegular,
    ErrorCircleRegular,
    PlayRegular,
    QuestionCircleRegular,
} from "@fluentui/react-icons";
import type { GeneratedComponentProps } from "./RuntimeTypes";

// ---------------------------------------------------------------- domain constants
const ACCENT = "#0f6cbd";
const V = 677310000;
const ROUTE = { straightThrough: V, retention: V + 1, exceptionOutreach: V + 2 };
const ROUTE_LABELS: Record<number, string> = {
    [ROUTE.straightThrough]: "Straight-through",
    [ROUTE.retention]: "Retention",
    [ROUTE.exceptionOutreach]: "Exception outreach",
};
const RELINQUISHING_INSTITUTION = "Woodgrove Bank";
const SEED_PREFIX = "Seed - ";
const SEND_WORKFLOW = "Transfers - Send sample form (rehearsal)";
const WORKFLOWS = [
    "Transfers - Email intake",
    "Transfers - Process transfer request",
    "Transfers - Save agent draft",
    "Transfers - Apply decision",
    "Transfers - Complete transfer",
    "Transfers - Sync process stage",
    SEND_WORKFLOW,
];
const POLL_MS = 10000;
const SEND_WARNING_MS = 90000;
const RUN_TIMEOUT_MS = 8 * 60000;

const TYPE = {
    tfsa: V,
    rrsp: V + 1,
    rrif: V + 3,
    lira: V + 4,
    resp: V + 6,
    nonRegistered: V + 7,
};

// Demo data: the same rows as scripts/seed_data.py, so the demo can be set up without Python.
interface DemoClient {
    first: string;
    last: string;
    sin3: string;
    account: string;
    type: number;
    value: number;
    since: string;
    openOrders?: boolean;
    rrifMinimumPaid?: boolean;
}
const CLIENTS: DemoClient[] = [
    { first: "Daniel", last: "Okafor", sin3: "418", account: "WG-4471203", type: TYPE.nonRegistered, value: 128450, since: "2015-03-12" },
    { first: "Priya", last: "Raman", sin3: "772", account: "WG-5582917", type: TYPE.rrsp, value: 612300, since: "2009-06-01" },
    { first: "William", last: "Beringer", sin3: "946", account: "WG-1234567", type: TYPE.tfsa, value: 88900, since: "2018-09-20" },
    { first: "Mitchell", last: "Jordan", sin3: "136", account: "WG-2468753", type: TYPE.nonRegistered, value: 241000, since: "2012-11-05", openOrders: true },
    { first: "Ellis", last: "Turner", sin3: "238", account: "WG-7890123", type: TYPE.tfsa, value: 104500, since: "2020-01-15" },
    { first: "Sofia", last: "Marchetti", sin3: "551", account: "WG-3305518", type: TYPE.rrif, value: 455200, since: "2004-04-22" },
    { first: "Hannah", last: "Lefebvre", sin3: "093", account: "WG-6617240", type: TYPE.rrsp, value: 73400, since: "2021-08-30" },
    { first: "Marcus", last: "Chen", sin3: "327", account: "WG-9020413", type: TYPE.nonRegistered, value: 1320000, since: "2007-02-14" },
    { first: "Aisha", last: "Mohammed", sin3: "684", account: "WG-1188450", type: TYPE.resp, value: 61200, since: "2016-10-03" },
    { first: "Gabriel", last: "Roy", sin3: "205", account: "WG-5039877", type: TYPE.lira, value: 198700, since: "2011-05-19" },
    { first: "Kenji", last: "Nakamura", sin3: "561", account: "WG-7310452", type: TYPE.nonRegistered, value: 96400, since: "2017-04-11" },
    { first: "Isabelle", last: "Dubois", sin3: "903", account: "WG-8124660", type: TYPE.rrif, value: 538900, since: "2006-09-28", rrifMinimumPaid: true },
    { first: "Arjun", last: "Patel", sin3: "208", account: "WG-2967015", type: TYPE.rrsp, value: 142300, since: "2019-02-07" },
    { first: "Emma", last: "Fraser", sin3: "754", account: "WG-5408129", type: TYPE.nonRegistered, value: 67800, since: "2020-06-16" },
    { first: "Tunde", last: "Oyelaran", sin3: "046", account: "WG-6731884", type: TYPE.tfsa, value: 118250, since: "2013-11-25" },
    { first: "Sara", last: "Lindqvist", sin3: "382", account: "WG-3392507", type: TYPE.rrsp, value: 204600, since: "2010-03-30" },
];
interface DemoScenario {
    name: string;
    client: string;
    account: string;
    firm: string;
    route: number;
    outcome: string;
    file: string;
}
const SCENARIOS: DemoScenario[] = [
    { name: "A1 - Straight-through", client: "Daniel Okafor", account: "WG-4471203", firm: "Contoso Investments", route: ROUTE.straightThrough, outcome: "In good order and below the threshold: completed with no human touch.", file: "Scenario1-Okafor-Contoso-CA56.pdf" },
    { name: "A2 - Retention", client: "Priya Raman", account: "WG-5582917", firm: "Fabrikam Wealth", route: ROUTE.retention, outcome: "In good order, $350,000: the advisor gets a retention brief.", file: "Scenario2-Raman-Fabrikam-CA63.pdf" },
    { name: "A3 - Not in good order", client: "William Beringer", account: "WG-1234567", firm: "Contoso Investments", route: ROUTE.exceptionOutreach, outcome: "Missing signature date and wrong form for a TFSA: a fix-up email is drafted.", file: "Scenario3-Beringer-Contoso-CA56.pdf" },
    { name: "B1 - Straight-through", client: "Kenji Nakamura", account: "WG-7310452", firm: "Northwind Securities", route: ROUTE.straightThrough, outcome: "In good order, $28,500: completed with no human touch.", file: "SetB-Scenario1-Nakamura-Northwind-CA56.pdf" },
    { name: "B2 - Retention", client: "Isabelle Dubois", account: "WG-8124660", firm: "Tailspin Financial", route: ROUTE.retention, outcome: "In good order, $275,000 RRIF: the advisor gets a retention brief.", file: "SetB-Scenario2-Dubois-Tailspin-CA63.pdf" },
    { name: "B3 - Not in good order", client: "Arjun Patel", account: "WG-2967015", firm: "Northwind Securities", route: ROUTE.exceptionOutreach, outcome: "Missing signature date and wrong form for an RRSP: a fix-up email is drafted.", file: "SetB-Scenario3-Patel-Northwind-CA56.pdf" },
    { name: "C1 - Straight-through", client: "Emma Fraser", account: "WG-5408129", firm: "Tailspin Financial", route: ROUTE.straightThrough, outcome: "In good order, $22,000: completed with no human touch.", file: "SetC-Scenario1-Fraser-Tailspin-CA56.pdf" },
    { name: "C2 - Retention", client: "Tunde Oyelaran", account: "WG-6731884", firm: "Contoso Investments", route: ROUTE.retention, outcome: "In good order, $95,000 TFSA: the advisor gets a retention brief.", file: "SetC-Scenario2-Oyelaran-Contoso-CA63.pdf" },
    { name: "C3 - Not in good order", client: "Sara Lindqvist", account: "WG-3392507", firm: "Fabrikam Wealth", route: ROUTE.exceptionOutreach, outcome: "Missing signature, date and currency: a fix-up email is drafted.", file: "SetC-Scenario3-Lindqvist-Fabrikam-CA63.pdf" },
];

const SAME_PATTERN = [
    { document: "Insurance policy replacement", check: "Policy in force, surrender charges, replacement disclosure signed", person: "Retention or licensed advisor" },
    { document: "Insurance claim form", check: "Coverage dates, policy limits, required attachments", person: "Claims adjuster" },
    { document: "Beneficiary change", check: "Owner signature, irrevocable beneficiary consent, shares total 100%", person: "Policy or account services" },
    { document: "New account and KYC package", check: "ID validity, address match, risk profile complete", person: "Compliance analyst" },
    { document: "Loan or mortgage documents", check: "Income evidence, signatures, dates within policy", person: "Underwriter" },
];

// ---------------------------------------------------------------- data
type Row = Record<string, any>;
interface DemoData {
    scenarios: Row[];
    requests: Row[];
    accountNumbers: string[];
    // undefined = couldn't be read with this user's permissions
    settings?: Record<string, string>;
    workflows?: Row[];
    connections?: Row[];
}
interface Run {
    startedAt: number;
    previousRequestId: string;
    previousSentOn: string;
}

const winAny = window as any;
const CACHE_KEY = "__ppDemoCenter_dataCache_v1";
const INFLIGHT_KEY = "__ppDemoCenter_dataInflight_v1";
// Runs outlive the page, so someone can watch the workbench and come back.
const RUNS_KEY = "__ppDemoCenter_runs_v1";
const WORKBENCH_CACHE_KEY = "__ppTransferWorkbench_dataCache_v3";

async function optional<T>(what: string, read: () => Promise<T>): Promise<T | undefined> {
    try {
        return await read();
    } catch (e) {
        console.warn(`Demo Center: ${what} not readable`, e);
        return undefined;
    }
}

async function loadSettings(dataApi: any): Promise<Record<string, string>> {
    const [defs, values] = await Promise.all([
        dataApi.queryTable("environmentvariabledefinition", {
            select: ["environmentvariabledefinitionid", "schemaname", "defaultvalue"],
            filter: "schemaname eq 'msse_IntakeMailbox' or schemaname eq 'msse_OpsAnalystEmail'",
            pageSize: 10,
        }),
        dataApi.queryTable("environmentvariablevalue", {
            select: ["value", "_environmentvariabledefinitionid_value"],
            pageSize: 500,
        }),
    ]);
    const byDefinition: Record<string, string> = {};
    (values.rows as Row[]).forEach((v) => {
        byDefinition[normId(v._environmentvariabledefinitionid_value)] = v.value || "";
    });
    const settings: Record<string, string> = {};
    (defs.rows as Row[]).forEach((d) => {
        settings[d.schemaname] = byDefinition[normId(d.environmentvariabledefinitionid)] || d.defaultvalue || "";
    });
    return settings;
}

async function loadAll(dataApi: any): Promise<DemoData> {
    const [scenarios, requests, accounts, settings, workflows, connections] = await Promise.all([
        dataApi.queryTable("msse_demoscenario", {
            select: [
                "msse_demoscenarioid",
                "msse_name",
                "msse_sortorder",
                "msse_clientname",
                "msse_accountnumber",
                "msse_receivinginstitution",
                "msse_expectedroute",
                "msse_expectedoutcome",
                "msse_samplefilename",
                "msse_sampleform_name",
                "msse_lastsenton",
            ],
            orderBy: "msse_sortorder asc",
            pageSize: 100,
        }),
        dataApi.queryTable("msse_transferrequest", {
            select: ["msse_transferrequestid", "msse_name", "msse_requestnumber", "msse_accountnumberonform", "msse_route", "msse_status", "createdon"],
            orderBy: "createdon desc",
            pageSize: 500,
        }),
        dataApi.queryTable("msse_clientaccount", { select: ["msse_accountnumber"], pageSize: 500 }),
        optional("settings", () => loadSettings(dataApi)),
        optional("workflows", async () => {
            const r = await dataApi.queryTable("workflow", {
                select: ["name", "statecode"],
                filter: "startswith(name,'Transfers - ') and type eq 1",
                pageSize: 50,
            });
            return r.rows as Row[];
        }),
        optional("connections", async () => {
            const r = await dataApi.queryTable("connectionreference", {
                select: ["connectionreferencelogicalname", "connectionreferencedisplayname", "connectionid"],
                filter: "startswith(connectionreferencelogicalname,'msse_wgtransfers')",
                pageSize: 50,
            });
            return r.rows as Row[];
        }),
    ]);
    return {
        scenarios: scenarios.rows as Row[],
        requests: requests.rows as Row[],
        accountNumbers: (accounts.rows as Row[]).map((a) => String(a.msse_accountnumber || "")),
        settings,
        workflows,
        connections,
    };
}

// The cache only fills the first paint: requests change while this page is closed, so opening it always reads again.
// Without force, the host's double mount shares one read.
function fetchShared(dataApi: any, force: boolean): Promise<DemoData> {
    if (!force && winAny[INFLIGHT_KEY]) return winAny[INFLIGHT_KEY] as Promise<DemoData>;
    const p: Promise<DemoData> = loadAll(dataApi)
        .then((d) => {
            winAny[CACHE_KEY] = d;
            return d;
        })
        .finally(() => {
            if (winAny[INFLIGHT_KEY] === p) delete winAny[INFLIGHT_KEY];
        });
    winAny[INFLIGHT_KEY] = p;
    return p;
}

// ---------------------------------------------------------------- helpers
function normId(v: unknown): string {
    const m = typeof v === "string" ? v.match(/[0-9a-fA-F]{8}(-[0-9a-fA-F]{4}){3}-[0-9a-fA-F]{12}/) : null;
    return m ? m[0].toLowerCase() : "";
}

function label(row: Row, field: string): string {
    return row[`${field}@OData.Community.Display.V1.FormattedValue`] || "";
}

function errorText(e: unknown): string {
    return e instanceof Error && e.message ? e.message : "Something went wrong.";
}

// Requests created by the demo: they use a demo scenario's account and aren't seeded history.
function demoRequests(data: DemoData): Row[] {
    const accounts = new Set(data.scenarios.map((s) => s.msse_accountnumber).filter(Boolean));
    return data.requests.filter(
        (r) => accounts.has(r.msse_accountnumberonform) && !String(r.msse_name || "").startsWith(SEED_PREFIX),
    );
}

function latestRequest(data: DemoData, scenario: Row): Row | undefined {
    return demoRequests(data).find((r) => r.msse_accountnumberonform === scenario.msse_accountnumber);
}

async function uploadSampleForm(scenarioId: string, file: File): Promise<void> {
    const base: string | undefined = winAny.Xrm?.Utility?.getGlobalContext?.()?.getClientUrl?.();
    if (!base) throw new Error("The environment address isn't available on this page.");
    const res = await fetch(`${base}/api/data/v9.2/msse_demoscenarios(${normId(scenarioId)})/msse_sampleform`, {
        method: "PATCH",
        credentials: "same-origin",
        headers: { "Content-Type": "application/octet-stream", "x-ms-file-name": encodeURIComponent(file.name) },
        body: file,
    });
    if (!res.ok) throw new Error(`${file.name} wasn't uploaded (HTTP ${res.status}).`);
}

type CheckState = "ok" | "action" | "unknown";
interface SetupCheck {
    name: string;
    state: CheckState;
    detail: string;
}

function setupChecks(data: DemoData): SetupCheck[] {
    const unreadable = "Can't be read with your permissions";
    const setting = (name: string, schema: string): SetupCheck => {
        if (!data.settings) return { name, state: "unknown", detail: unreadable };
        const value = data.settings[schema];
        return value
            ? { name, state: "ok", detail: value }
            : { name, state: "action", detail: `Set the "${name}" environment variable in the solution` };
    };
    const off = data.workflows
        ? WORKFLOWS.filter((n) => !data.workflows!.some((w) => w.name === n && Number(w.statecode) === 1))
        : [];
    const unlinked = data.connections ? data.connections.filter((c) => !c.connectionid) : [];
    const accounts = CLIENTS.filter((c) => data.accountNumbers.includes(c.account)).length;
    const forms = data.scenarios.filter((s) => s.msse_sampleform_name).length;
    return [
        setting("Intake Mailbox", "msse_IntakeMailbox"),
        setting("Ops Analyst Email", "msse_OpsAnalystEmail"),
        !data.workflows
            ? { name: "Workflows", state: "unknown", detail: unreadable }
            : off.length
              ? { name: "Workflows", state: "action", detail: `Turn on: ${off.join(", ")}` }
              : { name: "Workflows", state: "ok", detail: `All ${WORKFLOWS.length} are on` },
        !data.connections || !data.connections.length
            ? { name: "Connections", state: "unknown", detail: data.connections ? "No connection references found" : unreadable }
            : unlinked.length
              ? {
                    name: "Connections",
                    state: "action",
                    detail: `Connect: ${unlinked.map((c) => c.connectionreferencedisplayname || c.connectionreferencelogicalname).join(", ")}`,
                }
              : { name: "Connections", state: "ok", detail: `All ${data.connections.length} are connected` },
        {
            name: "Demo clients",
            state: accounts === CLIENTS.length ? "ok" : "action",
            detail: `${accounts} of ${CLIENTS.length} client accounts loaded`,
        },
        {
            name: "Sample forms",
            state: data.scenarios.length >= SCENARIOS.length && forms === data.scenarios.length ? "ok" : "action",
            detail: `${forms} of ${Math.max(SCENARIOS.length, data.scenarios.length)} scenarios have their form`,
        },
    ];
}

// ---------------------------------------------------------------- styles
const useStyles = makeStyles({
    root: {
        height: "100%",
        overflowY: "auto",
        boxSizing: "border-box",
        backgroundColor: tokens.colorNeutralBackground2,
        color: tokens.colorNeutralForeground1,
        fontFamily: tokens.fontFamilyBase,
        padding: "20px 24px 24px",
        display: "flex",
        flexDirection: "column",
        gap: "16px",
        position: "relative",
        contain: "layout",
        "& > *": { flexShrink: 0 },
    },
    header: { display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: "16px", flexWrap: "wrap" },
    title: { fontSize: "24px", lineHeight: "32px", fontWeight: 600, margin: 0 },
    muted: { color: tokens.colorNeutralForeground3 },
    card: {
        backgroundColor: tokens.colorNeutralBackground1,
        borderRadius: "8px",
        border: `1px solid ${tokens.colorNeutralStroke2}`,
        padding: "16px",
        display: "flex",
        flexDirection: "column",
        gap: "12px",
        minWidth: 0,
    },
    cardTitle: { fontSize: "16px", fontWeight: 600, display: "flex", alignItems: "center", gap: "8px", margin: 0 },
    checks: {
        display: "grid",
        gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
        gap: "12px 24px",
        listStyle: "none",
        margin: 0,
        padding: 0,
        "@media (max-width: 1000px)": { gridTemplateColumns: "repeat(2, minmax(0, 1fr))" },
        "@media (max-width: 640px)": { gridTemplateColumns: "1fr" },
    },
    check: { display: "flex", gap: "10px", minWidth: 0 },
    checkIcon: { fontSize: "20px", display: "flex", flexShrink: 0 },
    checkText: { display: "flex", flexDirection: "column", minWidth: 0, overflowWrap: "anywhere" },
    tableWrap: { overflowX: "auto" },
    table: {
        borderCollapse: "collapse",
        width: "100%",
        fontSize: "14px",
        "& th, & td": {
            textAlign: "left",
            padding: "10px 12px 10px 0",
            borderBottom: `1px solid ${tokens.colorNeutralStroke3}`,
            verticalAlign: "top",
        },
        "& thead th": { color: tokens.colorNeutralForeground3, fontWeight: 600, fontSize: "12px" },
        "& tbody th": { fontWeight: 600 },
    },
    stack: { display: "flex", flexDirection: "column", gap: "2px", alignItems: "flex-start" },
    row: { display: "flex", gap: "12px", alignItems: "flex-end", flexWrap: "wrap" },
    primary: { backgroundColor: ACCENT, ":hover": { backgroundColor: "#115ea3" } },
    columns: {
        display: "grid",
        gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
        gap: "16px",
        "@media (max-width: 900px)": { gridTemplateColumns: "1fr" },
    },
    steps: { margin: 0, paddingLeft: "20px", display: "flex", flexDirection: "column", gap: "4px", fontSize: "14px" },
});

// ---------------------------------------------------------------- sub-components
const CHECK_ICONS: Record<CheckState, { icon: React.ReactNode; color: string; text: string }> = {
    ok: { icon: <CheckmarkCircleRegular />, color: tokens.colorPaletteGreenForeground1, text: "Ready" },
    action: { icon: <ErrorCircleRegular />, color: tokens.colorPaletteRedForeground1, text: "Action needed" },
    unknown: { icon: <QuestionCircleRegular />, color: tokens.colorNeutralForeground3, text: "Unknown" },
};

function SetupCard(props: { checks: SetupCheck[] }) {
    const styles = useStyles();
    const open = props.checks.filter((c) => c.state === "action").length;
    return (
        <section className={styles.card} aria-labelledby="dc-setup">
            <h2 id="dc-setup" className={styles.cardTitle}>
                <ClipboardTaskRegular /> Setup check
                <Badge appearance="tint" color={open ? "danger" : "success"}>
                    {open ? `${open} to fix` : "Ready to run"}
                </Badge>
            </h2>
            <ul className={styles.checks}>
                {props.checks.map((c) => (
                    <li key={c.name} className={styles.check}>
                        <span className={styles.checkIcon} style={{ color: CHECK_ICONS[c.state].color }} role="img" aria-label={CHECK_ICONS[c.state].text}>
                            {CHECK_ICONS[c.state].icon}
                        </span>
                        <span className={styles.checkText}>
                            <Text weight="semibold">{c.name}</Text>
                            <Text size={200} className={styles.muted}>
                                {c.detail}
                            </Text>
                        </span>
                    </li>
                ))}
            </ul>
        </section>
    );
}

function RunStatus(props: { run?: Run; scenario: Row; request?: Row; now: number }) {
    const styles = useStyles();
    const { run, scenario, request } = props;
    if (run) {
        const sent = (scenario.msse_lastsenton || "") !== run.previousSentOn;
        const stuck = !sent && props.now - run.startedAt > SEND_WARNING_MS;
        return (
            <span className={styles.stack}>
                {stuck ? null : <Spinner size="tiny" label={sent ? "Form sent. The agent is reading it" : "Sending the form"} />}
                {stuck ? (
                    <Text size={200}>
                        The form hasn't been sent. Check that "{SEND_WORKFLOW}" is published and on.
                    </Text>
                ) : null}
            </span>
        );
    }
    if (!request) return <span className={styles.muted}>Not run yet</span>;
    const asExpected = Number(request.msse_route) === Number(scenario.msse_expectedroute);
    return (
        <span className={styles.stack}>
            <Badge appearance="tint" color={asExpected ? "success" : "danger"}>
                {asExpected ? "As expected" : `Different: ${label(request, "msse_route") || "no route"}`}
            </Badge>
            <Text size={200} className={styles.muted}>
                {request.msse_requestnumber} · {label(request, "msse_status") || "Received"}
            </Text>
        </span>
    );
}

function ScenarioCard(props: { data: DemoData; runs: Record<string, Run>; now: number; onRun: (s: Row) => void; disabled: boolean }) {
    const styles = useStyles();
    const { data } = props;
    return (
        <section className={styles.card} aria-labelledby="dc-run">
            <h2 id="dc-run" className={styles.cardTitle}>
                <PlayRegular /> Run a scenario
            </h2>
            <Text size={300} className={styles.muted}>
                Emails the scanned form to the intake mailbox, so the whole process runs for real: the agent reads it, the rules route it, and the
                result appears in the workbench in a few minutes. Each run uses Copilot Credits.
            </Text>
            {data.scenarios.length ? (
                <div className={styles.tableWrap}>
                    <table className={styles.table}>
                        <thead>
                            <tr>
                                <th scope="col">Scenario</th>
                                <th scope="col">Transfer</th>
                                <th scope="col">What should happen</th>
                                <th scope="col">Last result</th>
                                <th scope="col">
                                    <span className={styles.muted}>Run</span>
                                </th>
                            </tr>
                        </thead>
                        <tbody>
                            {data.scenarios.map((s) => {
                                const id = normId(s.msse_demoscenarioid);
                                return (
                                    <tr key={id}>
                                        <th scope="row">{s.msse_name}</th>
                                        <td>
                                            <span className={styles.stack}>
                                                <span>{s.msse_clientname}</span>
                                                <Text size={200} className={styles.muted}>
                                                    {RELINQUISHING_INSTITUTION} → {s.msse_receivinginstitution}
                                                </Text>
                                            </span>
                                        </td>
                                        <td>
                                            <span className={styles.stack}>
                                                <span>{ROUTE_LABELS[Number(s.msse_expectedroute)] || label(s, "msse_expectedroute")}</span>
                                                <Text size={200} className={styles.muted}>
                                                    {s.msse_expectedoutcome}
                                                </Text>
                                            </span>
                                        </td>
                                        <td>
                                            <RunStatus run={props.runs[id]} scenario={s} request={latestRequest(data, s)} now={props.now} />
                                        </td>
                                        <td>
                                            <Button
                                                size="small"
                                                icon={<PlayRegular />}
                                                disabled={props.disabled || !!props.runs[id] || !s.msse_sampleform_name}
                                                title={s.msse_sampleform_name ? undefined : "Add the sample form first"}
                                                aria-label={`Run ${s.msse_name}`}
                                                onClick={() => props.onRun(s)}
                                            >
                                                Run
                                            </Button>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            ) : (
                <Text>No scenarios yet. Load the demo data first.</Text>
            )}
        </section>
    );
}

function LoadDataCard(props: {
    defaultEmail: string;
    busy: boolean;
    onLoad: (advisorEmail: string) => void;
    onFiles: (files: File[]) => void;
}) {
    const styles = useStyles();
    const [email, setEmail] = useState<string | undefined>(undefined);
    const inputRef = useRef<HTMLInputElement>(null);
    const value = email ?? props.defaultEmail;
    const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
    return (
        <section className={styles.card} aria-labelledby="dc-load">
            <h2 id="dc-load" className={styles.cardTitle}>
                <DatabaseArrowUpRegular /> Load demo data
            </h2>
            <ol className={styles.steps}>
                <li>Create the {CLIENTS.length} fictional client accounts and {SCENARIOS.length} scenarios. Existing ones are kept.</li>
                <li>Add the sample PDFs from the package's demo-forms folder. Select them all at once.</li>
            </ol>
            <Field label="Advisor email" hint="Gets the retention notifications for the demo clients.">
                <Input type="email" value={value} onChange={(_, d) => setEmail(d.value)} />
            </Field>
            <div className={styles.row}>
                <Button
                    appearance="primary"
                    className={styles.primary}
                    icon={<DatabaseArrowUpRegular />}
                    disabled={props.busy || !valid}
                    onClick={() => props.onLoad(value.trim())}
                >
                    Load accounts and scenarios
                </Button>
                <Button icon={<ArrowUploadRegular />} disabled={props.busy} onClick={() => inputRef.current?.click()}>
                    Add sample forms
                </Button>
                <input
                    ref={inputRef}
                    type="file"
                    accept="application/pdf"
                    multiple
                    style={{ display: "none" }}
                    aria-label="Sample form PDFs"
                    onChange={(e) => {
                        const files = Array.from(e.target.files || []);
                        e.target.value = "";
                        if (files.length) props.onFiles(files);
                    }}
                />
            </div>
        </section>
    );
}

function ResetCard(props: { requests: Row[]; busy: boolean; onReset: () => void }) {
    const styles = useStyles();
    const [confirming, setConfirming] = useState(false);
    const count = props.requests.length;
    const noun = `demo request${count === 1 ? "" : "s"}`;
    return (
        <section className={styles.card} aria-labelledby="dc-reset">
            <h2 id="dc-reset" className={styles.cardTitle}>
                <DeleteRegular /> Reset the demo
            </h2>
            <Text size={300}>
                Deletes the transfer requests for the demo scenario accounts, with their audit log and documents. Client accounts, scenarios and the
                seeded history stay.
            </Text>
            {confirming && count ? (
                <MessageBar intent="warning" layout="multiline">
                    <MessageBarBody>
                        Permanently delete {count} {noun}, {props.requests[count - 1].msse_requestnumber} to {props.requests[0].msse_requestnumber}?
                    </MessageBarBody>
                </MessageBar>
            ) : null}
            <div className={styles.row}>
                {confirming && count ? (
                    <>
                        <Button
                            appearance="primary"
                            style={{ backgroundColor: tokens.colorPaletteRedBackground3 }}
                            disabled={props.busy}
                            onClick={() => {
                                setConfirming(false);
                                props.onReset();
                            }}
                        >
                            Delete {count} {noun}
                        </Button>
                        <Button onClick={() => setConfirming(false)}>Cancel</Button>
                    </>
                ) : (
                    <Button icon={<DeleteRegular />} disabled={props.busy || !count} onClick={() => setConfirming(true)}>
                        {count ? `Delete ${count} ${noun}` : "Nothing to delete"}
                    </Button>
                )}
            </div>
        </section>
    );
}

function PatternCard() {
    const styles = useStyles();
    return (
        <section className={styles.card} aria-labelledby="dc-pattern">
            <h2 id="dc-pattern" className={styles.cardTitle}>
                <DocumentMultipleRegular /> The same pattern for other financial services and insurance documents
            </h2>
            <Text size={300} className={styles.muted}>
                AI reads the paperwork, rules decide, people approve, and every step is recorded. This accelerator shows it for investment account
                transfers. The examples below aren't included.
            </Text>
            <div className={styles.tableWrap}>
                <table className={styles.table}>
                    <thead>
                        <tr>
                            <th scope="col">Document</th>
                            <th scope="col">What the rules would check</th>
                            <th scope="col">Who decides</th>
                        </tr>
                    </thead>
                    <tbody>
                        {SAME_PATTERN.map((p) => (
                            <tr key={p.document}>
                                <th scope="row">{p.document}</th>
                                <td>{p.check}</td>
                                <td>{p.person}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </section>
    );
}

// ---------------------------------------------------------------- page
const GeneratedComponent = (props: GeneratedComponentProps) => {
    const dataApi = props.dataApi as any;
    const dataReady = !!dataApi;
    const styles = useStyles();
    // The host passes a new dataApi every render; timers and handlers read the current one from here.
    const api = useRef<any>(dataApi);
    api.current = dataApi;

    const [{ data, loading, error }, setState] = useState<{ data: DemoData | null; loading: boolean; error: string }>(() => ({
        data: (winAny[CACHE_KEY] as DemoData | undefined) ?? null,
        loading: !winAny[CACHE_KEY],
        error: "",
    }));
    const [message, setMessage] = useState<{ intent: "success" | "error" | "warning"; text: string } | null>(null);
    const [busy, setBusy] = useState("");
    const [{ runs, now }, setRunState] = useState<{ runs: Record<string, Run>; now: number }>(() => ({
        runs: (winAny[RUNS_KEY] as Record<string, Run> | undefined) ?? {},
        now: Date.now(),
    }));
    const runsRef = useRef(runs);
    const setRuns = (next: Record<string, Run>) => {
        runsRef.current = next;
        winAny[RUNS_KEY] = next;
        setRunState({ runs: next, now: Date.now() });
    };

    const reload = async (force: boolean) => {
        try {
            const d = await fetchShared(api.current, force);
            setState({ data: d, loading: false, error: "" });
            return d;
        } catch (e) {
            console.error("Demo Center: load failed", e);
            setState((prev) => ({ ...prev, loading: false, error: "The demo data couldn't be loaded. Check your security role, then refresh." }));
            return undefined;
        }
    };

    useEffect(() => {
        if (dataReady) reload(false);
        // Readiness only: `dataApi` is a new reference on every render.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [dataReady]);

    const running = Object.keys(runs).length > 0;
    useEffect(() => {
        if (!running) return;
        let polling = false;
        const timer = setInterval(async () => {
            if (polling) return;
            polling = true;
            const d = await reload(true);
            polling = false;
            const time = Date.now();
            const next: Record<string, Run> = {};
            const timedOut: string[] = [];
            Object.keys(runsRef.current).forEach((id) => {
                const run = runsRef.current[id];
                const scenario = d?.scenarios.find((s) => normId(s.msse_demoscenarioid) === id);
                const latest = d && scenario ? normId(latestRequest(d, scenario)?.msse_transferrequestid) : run.previousRequestId;
                if (latest !== run.previousRequestId) {
                    delete winAny[WORKBENCH_CACHE_KEY];
                    return;
                }
                if (time - run.startedAt > RUN_TIMEOUT_MS) timedOut.push(scenario?.msse_name || "The scenario");
                else next[id] = run;
            });
            setRuns(next);
            if (timedOut.length) {
                setMessage({ intent: "warning", text: `${timedOut.join(", ")}: no request arrived yet. Check the workflow runs in Copilot Studio.` });
            }
        }, POLL_MS);
        return () => clearInterval(timer);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [running]);

    const checks = useMemo(() => (data ? setupChecks(data) : []), [data]);
    const resettable = useMemo(() => (data ? demoRequests(data) : []), [data]);

    const runTask = async (name: string, task: () => Promise<string>) => {
        setBusy(name);
        setMessage(null);
        try {
            const text = await task();
            setMessage({ intent: "success", text });
        } catch (e) {
            console.error(`Demo Center: ${name} failed`, e);
            setMessage({ intent: "error", text: `${name} didn't finish. ${errorText(e)}` });
        }
        await reload(true);
        setBusy("");
    };

    const runScenario = async (listed: Row) => {
        const id = normId(listed.msse_demoscenarioid);
        if (runsRef.current[id]) return;
        setMessage(null);
        setRuns({ ...runsRef.current, [id]: { startedAt: Date.now(), previousRequestId: "", previousSentOn: "" } });
        try {
            // Compare against what exists right now, not what was on screen.
            const current = await loadAll(api.current);
            const scenario = current.scenarios.find((s) => normId(s.msse_demoscenarioid) === id) ?? listed;
            setRuns({
                ...runsRef.current,
                [id]: {
                    startedAt: Date.now(),
                    previousRequestId: normId(latestRequest(current, scenario)?.msse_transferrequestid),
                    previousSentOn: scenario.msse_lastsenton || "",
                },
            });
            await api.current.updateRow("msse_demoscenario", id, { msse_runrequestedon: new Date().toISOString() });
        } catch (e) {
            console.error("Demo Center: run request failed", e);
            const next = { ...runsRef.current };
            delete next[id];
            setRuns(next);
            setMessage({ intent: "error", text: `${listed.msse_name} wasn't started. ${errorText(e)}` });
        }
    };

    const loadDemoData = (advisorEmail: string) =>
        runTask("Loading the demo data", async () => {
            // Read fresh so a second click, or another user, can't create duplicates from stale data.
            const current = await loadAll(api.current);
            let created = 0;
            for (const c of CLIENTS.filter((x) => !current.accountNumbers.includes(x.account))) {
                await api.current.createRow("msse_clientaccount", {
                    msse_name: `${c.first} ${c.last}`,
                    msse_firstname: c.first,
                    msse_lastname: c.last,
                    msse_sinlast3: c.sin3,
                    msse_accountnumber: c.account,
                    msse_accounttype: c.type,
                    msse_marketvalue: c.value,
                    msse_clientsince: c.since,
                    msse_advisorname: "Demo Advisor",
                    msse_advisoremail: advisorEmail,
                    msse_clientemail: `${c.first}.${c.last}@example.com`.toLowerCase(),
                    ...(c.openOrders ? { msse_openorders: 1 } : {}),
                    ...(c.rrifMinimumPaid ? { msse_rrifminimumpaid: 1 } : {}),
                });
                created++;
            }
            const existing = current.scenarios.map((s) => s.msse_accountnumber);
            for (let i = 0; i < SCENARIOS.length; i++) {
                const s = SCENARIOS[i];
                if (existing.includes(s.account)) continue;
                await api.current.createRow("msse_demoscenario", {
                    msse_name: s.name,
                    msse_sortorder: i + 1,
                    msse_clientname: s.client,
                    msse_accountnumber: s.account,
                    msse_receivinginstitution: s.firm,
                    msse_expectedroute: s.route,
                    msse_expectedoutcome: s.outcome,
                    msse_samplefilename: s.file,
                });
                created++;
            }
            return created ? `${created} records created.` : "Everything was already loaded.";
        });

    const addForms = (files: File[]) =>
        runTask("Adding the sample forms", async () => {
            const scenarios = data?.scenarios ?? [];
            const skipped: string[] = [];
            let added = 0;
            for (const file of files) {
                const match = scenarios.find((s) => String(s.msse_samplefilename || "").toLowerCase() === file.name.toLowerCase());
                if (!match) {
                    skipped.push(file.name);
                    continue;
                }
                await uploadSampleForm(match.msse_demoscenarioid, file);
                added++;
            }
            return `${added} form${added === 1 ? "" : "s"} added.${skipped.length ? ` Not a demo form: ${skipped.join(", ")}.` : ""}`;
        });

    const reset = () =>
        runTask("Resetting the demo", async () => {
            // Delete exactly what was confirmed: stop if requests arrived or disappeared since.
            const targets = demoRequests(await loadAll(api.current));
            const ids = (rows: Row[]) => rows.map((r) => normId(r.msse_transferrequestid)).sort().join();
            if (ids(targets) !== ids(resettable)) throw new Error("The list of demo requests changed, so nothing was deleted. Check it and try again.");
            for (const r of targets) await api.current.deleteRow("msse_transferrequest", r.msse_transferrequestid);
            delete winAny[WORKBENCH_CACHE_KEY];
            return `${targets.length} demo request${targets.length === 1 ? "" : "s"} deleted.`;
        });

    return (
        <div className={styles.root}>
            <header className={styles.header}>
                <div>
                    <h1 className={styles.title}>Demo Center</h1>
                    <Text className={styles.muted}>Set up, run and reset the investment account transfer demo</Text>
                </div>
                <Button
                    icon={loading ? <Spinner size="tiny" /> : <ArrowClockwiseRegular />}
                    disabled={loading || !!busy}
                    onClick={() => {
                        setState((prev) => ({ ...prev, loading: true }));
                        reload(true);
                    }}
                >
                    Refresh
                </Button>
            </header>

            {error ? (
                <MessageBar intent="error">
                    <MessageBarBody>{error}</MessageBarBody>
                </MessageBar>
            ) : null}
            {busy ? <Spinner size="small" label={`${busy}…`} style={{ alignSelf: "flex-start" }} /> : null}
            {message ? (
                <MessageBar intent={message.intent} layout="multiline">
                    <MessageBarBody>{message.text}</MessageBarBody>
                </MessageBar>
            ) : null}

            {data ? (
                <>
                    <SetupCard checks={checks} />
                    <ScenarioCard data={data} runs={runs} now={now} onRun={runScenario} disabled={!!busy} />
                    <div className={styles.columns}>
                        <LoadDataCard
                            defaultEmail={data.settings?.msse_OpsAnalystEmail || ""}
                            busy={!!busy}
                            onLoad={loadDemoData}
                            onFiles={addForms}
                        />
                        <ResetCard requests={resettable} busy={!!busy || running} onReset={reset} />
                    </div>
                </>
            ) : loading ? (
                <Spinner label="Loading the demo" />
            ) : null}
            <PatternCard />
        </div>
    );
};

export default GeneratedComponent;

