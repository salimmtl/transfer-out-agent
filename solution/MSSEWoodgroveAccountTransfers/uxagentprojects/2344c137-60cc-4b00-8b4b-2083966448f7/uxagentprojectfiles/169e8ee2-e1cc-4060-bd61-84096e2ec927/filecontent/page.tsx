import React, { useEffect, useMemo, useState } from "react";
import {
    Badge,
    Button,
    Field,
    Input,
    makeStyles,
    mergeClasses,
    MessageBar,
    MessageBarBody,
    Select,
    Spinner,
    Text,
    Textarea,
    tokens,
} from "@fluentui/react-components";
import {
    ArrowClockwiseRegular,
    ArrowRightRegular,
    BotRegular,
    CheckmarkCircleRegular,
    CheckmarkRegular,
    ClockRegular,
    DocumentArrowDownRegular,
    DocumentRegular,
    DocumentSearchRegular,
    FlowRegular,
    HistoryRegular,
    MailRegular,
    OpenRegular,
    PersonRegular,
    SaveRegular,
    SearchRegular,
    SendRegular,
    WarningRegular,
} from "@fluentui/react-icons";
import type { GeneratedComponentProps } from "./RuntimeTypes";

// ---------------------------------------------------------------- domain constants
const ACCENT = "#0f6cbd";
const ROUTE = { straightThrough: 677310000, retention: 677310001, exceptionOutreach: 677310002 };
const STATUS = {
    received: 677310000,
    underRetention: 677310001,
    awaitingOutreach: 677310002,
    outreachSent: 677310003,
    approved: 677310004,
    completed: 677310005,
    closedRetained: 677310006,
};
const OUTREACH_STATUS = { pendingApproval: 677310000, approved: 677310001, sent: 677310002, cancelled: 677310003 };

const ROUTE_LABELS: Record<number, string> = {
    677310000: "Straight-through",
    677310001: "Retention",
    677310002: "Exception outreach",
};
const STATUS_LABELS: Record<number, string> = {
    677310000: "Received",
    677310001: "Under retention review",
    677310002: "Awaiting outreach approval",
    677310003: "Outreach sent",
    677310004: "Approved for processing",
    677310005: "Completed",
    677310006: "Closed - assets retained",
};
const GOOD_ORDER_LABELS: Record<number, string> = {
    677310000: "Pending",
    677310001: "In good order",
    677310002: "Not in good order",
};
const NIGO_LABELS: Record<number, string> = {
    677310000: "Account not found",
    677310001: "Name mismatch",
    677310002: "Missing signature",
    677310003: "Missing signature date",
    677310004: "Wrong form for account type",
    677310005: "Open orders",
    677310006: "RRIF minimum not paid",
    677310007: "Transfer method or currency not specified",
    677310008: "Low-confidence extraction",
};
const ACCOUNT_TYPE_LABELS: Record<number, string> = {
    677310000: "TFSA",
    677310001: "RRSP",
    677310002: "Spousal RRSP",
    677310003: "RRIF",
    677310004: "LIRA",
    677310005: "LIF",
    677310006: "RESP",
    677310007: "Non-registered",
};
const METHOD_LABELS: Record<number, string> = {
    677310000: "All in cash",
    677310001: "All in kind",
    677310002: "Mixed",
    677310003: "Partial",
    677310004: "Not specified",
};
const CURRENCY_LABELS: Record<number, string> = { 677310000: "CAD", 677310001: "USD", 677310002: "All", 677310003: "Not specified" };
const OUTREACH_RECIPIENT_LABELS: Record<number, string> = { 677310000: "Client", 677310001: "Receiving firm" };
const OUTREACH_STATUS_LABELS: Record<number, string> = {
    677310000: "Pending approval",
    677310001: "Approved",
    677310002: "Sent",
    677310003: "Cancelled",
};
const RETENTION_OUTCOME_OPTIONS = [
    { value: 677310000, label: "Kept" },
    { value: 677310001, label: "Partly kept" },
    { value: 677310002, label: "Lost" },
];
const RETENTION_OUTCOME = { kept: 677310000, partlyKept: 677310001, lost: 677310002 };
const RETENTION_REASON_OPTIONS = [
    { value: 677310000, label: "Fees" },
    { value: 677310001, label: "Performance" },
    { value: 677310002, label: "Advisor relationship" },
    { value: 677310003, label: "Consolidating elsewhere" },
    { value: 677310004, label: "Rate or offer" },
    { value: 677310005, label: "Service issue" },
    { value: 677310006, label: "Life event" },
    { value: 677310007, label: "Other" },
];
const ACTOR_LABELS: Record<number, string> = { 677310000: "Agent", 677310001: "Person", 677310002: "Workflow" };
const CHANNEL_LABELS: Record<number, string> = { 677310000: "Email", 677310001: "Chat" };
const FORM_TYPE_LABELS: Record<number, string> = {
    677310000: "CA56 Non-registered",
    677310001: "CA63 Registered",
    677310002: "Unknown",
};
const FORM_TYPE = { nonRegistered: 677310000, registered: 677310001 };
const NON_REGISTERED_ACCOUNT = 677310007;
const RELINQUISHING_INSTITUTION = "Woodgrove Bank";
const DEFAULT_MIN_CONFIDENCE = 0.8;
// Priority rules (shown to the user as a tooltip on the sort control).
const HIGH_VALUE = 250000;
const DUE_SOON_DAYS = 2;

// Transfer-Out Process (BPF) stages, in order (workflows/bpf-stages.json).
const PROCESS_STAGES = ["Received", "Good Order Check", "Human Review", "Processing", "Closed"];
const STAGE_BY_ID: Record<string, string> = {
    "f8da9699-16cf-5f59-b6b0-8eb6b1a572d3": "Received",
    "ef350d88-df7a-598e-99d8-41cfb3473953": "Good Order Check",
    "ddf84b7c-e7b8-5d36-8c6e-3da3fea3139f": "Human Review",
    "bc56f035-cc91-5c88-9105-14fa7525fa5f": "Processing",
    "d4fb3276-4810-5fff-8137-881cf5646b2a": "Closed",
};
const STAGE_BY_STATUS: Record<number, string> = {
    677310000: "Received",
    677310001: "Human Review",
    677310002: "Human Review",
    677310003: "Human Review",
    677310004: "Processing",
    677310005: "Closed",
    677310006: "Closed",
};

type SortKey = "priority" | "newest" | "amount";
type FilterKey = "all" | "retention" | "outreach" | "straight" | "completed";
const FILTERS: { key: FilterKey; label: string }[] = [
    { key: "all", label: "All" },
    { key: "retention", label: "Retention" },
    { key: "outreach", label: "Exception outreach" },
    { key: "straight", label: "Straight-through" },
    { key: "completed", label: "Completed" },
];

const TR_SELECT = [
    "msse_transferrequestid",
    "msse_name",
    "msse_requestnumber",
    "msse_clientnameonform",
    "msse_channel",
    "msse_transferamount",
    "msse_route",
    "msse_status",
    "msse_receivedon",
    "msse_receivinginstitution",
    "msse_receivingaccountnumber",
    "msse_accountnumberonform",
    "msse_accounttypeonform",
    "msse_transfermethod",
    "msse_currency",
    "msse_signaturepresent",
    "msse_signaturedate",
    "msse_goodorderstatus",
    "msse_nigoreasons",
    "msse_goodordernotes",
    "msse_retentionrequired",
    "msse_retentionbrief",
    "msse_retentionoutcome",
    "msse_amountretained",
    "msse_retentionreason",
    "msse_advisornotes",
    "msse_outreachrecipient",
    "msse_outreachto",
    "msse_outreachsubject",
    "msse_outreachdraft",
    "msse_outreachstatus",
    "msse_approvedby",
    "msse_outreachsenton",
    "msse_amounttransferred",
    "msse_completedon",
    "msse_completiondocument_name",
    "msse_formdocument_name",
    "msse_targetdate",
    "msse_formtype",
    "msse_sinlast3onform",
    "msse_lowestconfidence",
    "msse_extractionjson",
    "_msse_clientaccountref_value",
];
const CA_SELECT = [
    "msse_clientaccountid",
    "msse_name",
    "msse_firstname",
    "msse_lastname",
    "msse_sinlast3",
    "msse_accountnumber",
    "msse_accounttype",
    "msse_marketvalue",
    "msse_advisorname",
];
const AL_SELECT = [
    "msse_transferauditlogid",
    "msse_name",
    "msse_actortype",
    "msse_actor",
    "msse_decision",
    "msse_details",
    "msse_eventon",
    "_msse_transferrequestref_value",
];

const BPF_SELECT = ["businessprocessflowinstanceid", "_activestageid_value", "_bpf_msse_transferrequestid_value", "statecode"];

// ---------------------------------------------------------------- types + cache
type Row = Record<string, any>;
interface WorkbenchData {
    requests: Row[];
    accounts: Record<string, Row>;
    logs: Row[];
    // transfer request id -> active BPF stage name (empty when the BPF isn't readable)
    stages: Record<string, string>;
    minConfidence: number;
}

const winAny = window as any;
const CACHE_KEY = "__ppTransferWorkbench_dataCache_v3";
const INFLIGHT_KEY = "__ppTransferWorkbench_dataInflight_v3";

// The workflow and this page must judge confidence against the same setting.
async function loadMinConfidence(dataApi: any): Promise<number> {
    try {
        const defs = await dataApi.queryTable("environmentvariabledefinition", {
            select: ["environmentvariabledefinitionid", "defaultvalue"],
            filter: "schemaname eq 'msse_MinConfidence'",
            pageSize: 1,
        });
        const def = (defs.rows as Row[])[0];
        if (!def) return DEFAULT_MIN_CONFIDENCE;
        const values = await dataApi.queryTable("environmentvariablevalue", {
            select: ["value"],
            filter: `_environmentvariabledefinitionid_value eq ${normId(def.environmentvariabledefinitionid)}`,
            pageSize: 1,
        });
        return num((values.rows as Row[])[0]?.value) ?? num(def.defaultvalue) ?? DEFAULT_MIN_CONFIDENCE;
    } catch (e) {
        console.warn("Transfer Workbench: minimum confidence setting not readable, using the default", e);
        return DEFAULT_MIN_CONFIDENCE;
    }
}

async function loadAll(dataApi: any): Promise<WorkbenchData> {
    const [tr, ca, al, bpf, minConfidence] = await Promise.all([
        dataApi.queryTable("msse_transferrequest", { select: TR_SELECT, orderBy: "msse_receivedon desc", pageSize: 250 }),
        dataApi.queryTable("msse_clientaccount", { select: CA_SELECT, pageSize: 500 }),
        dataApi.queryTable("msse_transferauditlog", { select: AL_SELECT, orderBy: "msse_eventon desc", pageSize: 1000 }),
        // The BPF instance is optional: fall back to msse_status when it can't be read.
        dataApi
            .queryTable("msse_transferoutprocess", { select: BPF_SELECT, pageSize: 500 })
            .catch((e: unknown) => {
                console.warn("Transfer Workbench: BPF instances not readable, using status", e);
                return { rows: [] };
            }),
        loadMinConfidence(dataApi),
    ]);
    const accounts: Record<string, Row> = {};
    (ca.rows as Row[]).forEach((a) => {
        accounts[normId(a.msse_clientaccountid)] = a;
    });
    const stages: Record<string, string> = {};
    (bpf.rows as Row[]).forEach((b) => {
        const reqId = normId(b._bpf_msse_transferrequestid_value);
        if (!reqId) return;
        const name = STAGE_BY_ID[normId(b._activestageid_value)] ?? fv(b, "_activestageid_value");
        if (name && PROCESS_STAGES.includes(name)) stages[reqId] = name;
    });
    return { requests: tr.rows as Row[], accounts, logs: al.rows as Row[], stages, minConfidence };
}

function fetchShared(dataApi: any, force: boolean): Promise<WorkbenchData> {
    if (force) {
        delete winAny[CACHE_KEY];
    } else if (winAny[CACHE_KEY]) {
        return Promise.resolve(winAny[CACHE_KEY] as WorkbenchData);
    }
    let inflight = winAny[INFLIGHT_KEY] as Promise<WorkbenchData> | undefined;
    if (!inflight || force) {
        const p: Promise<WorkbenchData> = loadAll(dataApi)
            .then((d) => {
                winAny[CACHE_KEY] = d;
                return d;
            })
            .finally(() => {
                if (winAny[INFLIGHT_KEY] === p) delete winAny[INFLIGHT_KEY];
            });
        winAny[INFLIGHT_KEY] = p;
        inflight = p;
    }
    return inflight;
}

// ---------------------------------------------------------------- helpers
function normId(v: unknown): string {
    if (typeof v !== "string") return "";
    const m = v.match(/[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}/);
    return m ? m[0].toLowerCase() : "";
}

function fv(row: Row | undefined, field: string): string | undefined {
    if (!row) return undefined;
    const v = row[`${field}@OData.Community.Display.V1.FormattedValue`];
    return typeof v === "string" && v ? v : undefined;
}

function choiceLabel(row: Row | undefined, field: string, labels: Record<number, string>): string {
    const formatted = fv(row, field);
    if (formatted) return formatted;
    const raw = row ? row[field] : undefined;
    if (raw === null || raw === undefined || raw === "") return "";
    return labels[Number(raw)] ?? String(raw);
}

function num(v: unknown): number | undefined {
    if (v === null || v === undefined || v === "") return undefined;
    const n = typeof v === "number" ? v : Number(v);
    return Number.isFinite(n) ? n : undefined;
}

function isTrue(v: unknown): boolean {
    return v === true || v === 1 || v === "1" || v === "true" || v === "Yes";
}

function money(v: unknown, compact = false): string {
    const n = num(v);
    if (n === undefined) return "—";
    return new Intl.NumberFormat("en-CA", {
        style: "currency",
        currency: "CAD",
        maximumFractionDigits: compact ? 0 : 2,
        notation: compact && Math.abs(n) >= 100000 ? "compact" : "standard",
    }).format(n);
}

function toDate(v: unknown): Date | undefined {
    if (!v) return undefined;
    const d = v instanceof Date ? v : new Date(String(v));
    return isNaN(d.getTime()) ? undefined : d;
}

function fmtDate(v: unknown, withTime = false): string {
    const d = toDate(v);
    if (!d) return "—";
    return withTime
        ? d.toLocaleString("en-CA", { year: "numeric", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })
        : d.toLocaleDateString("en-CA", { year: "numeric", month: "short", day: "numeric" });
}

function fmtDateOnly(v: unknown): string {
    if (typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v)) {
        const [y, m, d] = v.split("-").map(Number);
        return new Date(y, m - 1, d).toLocaleDateString("en-CA", { year: "numeric", month: "short", day: "numeric" });
    }
    return fmtDate(v);
}

function nigoList(row: Row): string[] {
    const formatted = fv(row, "msse_nigoreasons");
    if (formatted) return formatted.split(";").map((s) => s.trim()).filter(Boolean);
    const raw = row.msse_nigoreasons;
    if (raw === null || raw === undefined || raw === "") return [];
    const parts = Array.isArray(raw) ? raw : String(raw).split(",");
    return parts.map((p) => NIGO_LABELS[Number(p)] ?? String(p).trim()).filter(Boolean);
}

function currentUserName(): string {
    try {
        const ctx = winAny.Xrm?.Utility?.getGlobalContext?.();
        return ctx?.userSettings?.userName || "Ops analyst";
    } catch {
        return "Ops analyst";
    }
}

function statusColor(status: number | undefined): "brand" | "success" | "warning" | "informative" | "subtle" | "danger" {
    switch (status) {
        case STATUS.completed:
            return "success";
        case STATUS.closedRetained:
            return "subtle";
        case STATUS.underRetention:
            return "brand";
        case STATUS.awaitingOutreach:
            return "warning";
        case STATUS.approved:
        case STATUS.outreachSent:
            return "informative";
        default:
            return "informative";
    }
}

function routeColor(route: number | undefined): "brand" | "success" | "warning" | "informative" {
    if (route === ROUTE.retention) return "brand";
    if (route === ROUTE.exceptionOutreach) return "warning";
    if (route === ROUTE.straightThrough) return "success";
    return "informative";
}

function goodOrderColor(v: number | undefined): "success" | "danger" | "informative" {
    if (v === 677310001) return "success";
    if (v === 677310002) return "danger";
    return "informative";
}

function isClosed(r: Row): boolean {
    const s = num(r.msse_status);
    return s === STATUS.completed || s === STATUS.closedRetained;
}

function matchesFilter(r: Row, f: FilterKey): boolean {
    const route = num(r.msse_route);
    switch (f) {
        case "retention":
            return route === ROUTE.retention;
        case "outreach":
            return route === ROUTE.exceptionOutreach;
        case "straight":
            return route === ROUTE.straightThrough;
        case "completed":
            return isClosed(r);
        default:
            return true;
    }
}

function stageFor(r: Row, stages: Record<string, string> | undefined): string {
    const fromBpf = stages ? stages[normId(r.msse_transferrequestid)] : undefined;
    if (fromBpf) return fromBpf;
    const s = num(r.msse_status);
    return (s !== undefined && STAGE_BY_STATUS[s]) || "Received";
}

function stageCaption(stage: string, r: Row): string {
    switch (stage) {
        case "Received": {
            const channel = choiceLabel(r, "msse_channel", CHANNEL_LABELS);
            const when = r.msse_receivedon ? fmtDate(r.msse_receivedon) : "";
            return [channel, when].filter(Boolean).join(" · ") || "—";
        }
        case "Good Order Check":
            return choiceLabel(r, "msse_goodorderstatus", GOOD_ORDER_LABELS) || "Pending";
        case "Human Review": {
            const route = num(r.msse_route);
            if (route === ROUTE.retention) return "Advisor – retention";
            if (route === ROUTE.exceptionOutreach) return "Ops analyst – outreach";
            return "Not needed";
        }
        case "Processing":
            return r.msse_amounttransferred != null ? money(r.msse_amounttransferred) : "—";
        case "Closed":
            if (num(r.msse_status) === STATUS.closedRetained) return "Assets retained";
            return r.msse_completedon ? fmtDate(r.msse_completedon) : "—";
        default:
            return "";
    }
}

function fileUrl(requestId: string, column: string): string | undefined {
    try {
        const base: string | undefined = winAny.Xrm?.Utility?.getGlobalContext?.()?.getClientUrl?.();
        if (!base) return undefined;
        return `${base}/api/data/v9.2/msse_transferrequests(${requestId})/${column}/$value`;
    } catch {
        return undefined;
    }
}

function openFile(requestId: string, column: string): void {
    const url = fileUrl(requestId, column);
    const nav = winAny.Xrm?.Navigation;
    if (url && nav?.openUrl) {
        nav.openUrl(url);
    } else if (nav?.navigateTo) {
        openRecord(requestId);
    }
}

function openRecord(requestId: string): void {
    winAny.Xrm?.Navigation?.navigateTo?.(
        { pageType: "entityrecord", entityName: "msse_transferrequest", entityId: requestId },
        { target: 1 },
    );
}

// ---------------------------------------------------------------- priority and next action
function dateOnly(v: unknown): Date | undefined {
    const m = typeof v === "string" ? v.match(/^(\d{4})-(\d{2})-(\d{2})/) : null;
    return m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])) : undefined;
}

// Business days from today to the target date (negative when past). Weekends are skipped, public holidays aren't.
function businessDaysLeft(target: unknown, today: Date = new Date()): number | undefined {
    const end = dateOnly(target);
    if (!end) return undefined;
    const cursor = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const step = end >= cursor ? 1 : -1;
    let days = 0;
    while (cursor.toDateString() !== end.toDateString()) {
        cursor.setDate(cursor.getDate() + step);
        const weekday = cursor.getDay();
        if (weekday !== 0 && weekday !== 6) days += step;
    }
    // A target on the weekend that has just passed is still past.
    return days === 0 && step === -1 ? -1 : days;
}

function dueText(days: number | undefined): string {
    if (days === undefined) return "No target date";
    if (days === 0) return "Due today";
    const n = Math.abs(days);
    const unit = `business day${n === 1 ? "" : "s"}`;
    return days < 0 ? `${n} ${unit} past target` : `${n} ${unit} left`;
}

function hasOutcome(r: Row): boolean {
    return num(r.msse_retentionoutcome) !== undefined;
}

interface NextAction {
    text: string;
    owner: string;
    // true when someone at Woodgrove has to act now
    needsPerson: boolean;
}

function nextAction(r: Row, account?: Row): NextAction {
    switch (num(r.msse_status)) {
        case STATUS.underRetention:
            // Normally lasts seconds. If it stays, the "Apply decision" workflow failed.
            if (hasOutcome(r)) return { text: "Outcome recorded, waiting for the workflow to apply it", owner: "Workflow", needsPerson: false };
            return {
                text: "Call the client and record the outcome",
                owner: account?.msse_advisorname ? `Advisor: ${account.msse_advisorname}` : "Advisor",
                needsPerson: true,
            };
        case STATUS.awaitingOutreach:
            if (num(r.msse_outreachstatus) === OUTREACH_STATUS.approved)
                return { text: "Email approved, waiting for the workflow to send it", owner: "Workflow", needsPerson: false };
            return { text: "Review and approve the fix-up email", owner: "Ops analyst", needsPerson: true };
        case STATUS.outreachSent:
            return {
                text: "Waiting for a corrected form",
                owner: choiceLabel(r, "msse_outreachrecipient", OUTREACH_RECIPIENT_LABELS) || "Client",
                needsPerson: false,
            };
        case STATUS.approved:
            return { text: "Transfer is being completed", owner: "Workflow", needsPerson: false };
        case STATUS.completed:
            return { text: "Transfer completed", owner: "", needsPerson: false };
        case STATUS.closedRetained:
            return { text: "Assets stayed at Woodgrove Bank", owner: "", needsPerson: false };
        default:
            return { text: "Good-order check is running", owner: "Workflow", needsPerson: false };
    }
}

// 0 = high, 1 = medium, 2 = low, 3 = closed
function priorityOf(r: Row): number {
    if (isClosed(r)) return 3;
    const days = businessDaysLeft(r.msse_targetdate);
    const status = num(r.msse_status);
    if (days !== undefined && days <= DUE_SOON_DAYS) return 0;
    if (status === STATUS.underRetention && !hasOutcome(r) && (num(r.msse_transferamount) ?? 0) >= HIGH_VALUE) return 0;
    return nextAction(r).needsPerson ? 1 : 2;
}
const PRIORITY_LABELS = ["High", "Medium", "Low", ""];

function compareBy(sort: SortKey): (a: Row, b: Row) => number {
    const received = (r: Row) => toDate(r.msse_receivedon)?.getTime() ?? 0;
    const amount = (r: Row) => num(r.msse_transferamount) ?? 0;
    if (sort === "newest") return (a, b) => received(b) - received(a);
    if (sort === "amount") return (a, b) => amount(b) - amount(a);
    return (a, b) => {
        const byPriority = priorityOf(a) - priorityOf(b);
        if (byPriority) return byPriority;
        if (isClosed(a)) return received(b) - received(a);
        // Within a priority: what a person here can act on, then the nearest target date, then the larger amount.
        const byPerson = Number(nextAction(b).needsPerson) - Number(nextAction(a).needsPerson);
        if (byPerson) return byPerson;
        const byDays = (businessDaysLeft(a.msse_targetdate) ?? 999) - (businessDaysLeft(b.msse_targetdate) ?? 999);
        return byDays || amount(b) - amount(a);
    };
}

// ---------------------------------------------------------------- evidence
type Check = "match" | "mismatch" | "missing" | "read";
interface EvidenceRow {
    label: string;
    onForm: string;
    onFile: string;
    confidence?: number;
    check: Check;
    note?: string;
}

function fieldConfidence(r: Row): Record<string, number> {
    try {
        const scores = JSON.parse(r.msse_extractionjson || "{}")?.fieldConfidence;
        const out: Record<string, number> = {};
        Object.keys(scores ?? {}).forEach((k) => {
            const n = num(scores[k]);
            if (n !== undefined) out[k] = Math.min(Math.max(n, 0), 1);
        });
        return out;
    } catch {
        return {};
    }
}

function buildEvidence(r: Row, account: Row | undefined): EvidenceRow[] {
    const conf = fieldConfidence(r);
    const nameOnForm = String(r.msse_clientnameonform || "");
    const sinOnForm = String(r.msse_sinlast3onform || "");
    const formType = num(r.msse_formtype);
    const typeOnForm = num(r.msse_accounttypeonform);
    const typeOnFile = account ? num(account.msse_accounttype) : undefined;
    const amount = num(r.msse_transferamount);
    const marketValue = account ? num(account.msse_marketvalue) : undefined;
    const method = choiceLabel(r, "msse_transfermethod", METHOD_LABELS);
    const currency = choiceLabel(r, "msse_currency", CURRENCY_LABELS);
    const signed = isTrue(r.msse_signaturepresent);
    const compare = (value: unknown, onFile: boolean, same: boolean): Check =>
        !value ? "missing" : !onFile ? "read" : same ? "match" : "mismatch";
    const has = (value: string): Check => (value && value !== "Not specified" ? "read" : "missing");
    // Same test as the workflow: the form must contain both the first and the last name on file.
    const nameMatches =
        !!account &&
        [account.msse_firstname, account.msse_lastname].every((n) => nameOnForm.toLowerCase().includes(String(n || "").toLowerCase()));
    const expectedForm =
        typeOnFile === undefined ? undefined : typeOnFile === NON_REGISTERED_ACCOUNT ? FORM_TYPE.nonRegistered : FORM_TYPE.registered;
    return [
        {
            label: "Client name",
            onForm: nameOnForm,
            onFile: account?.msse_name || "",
            confidence: conf.clientName,
            check: compare(nameOnForm, !!account, nameMatches),
        },
        {
            label: "SIN (last 3)",
            onForm: sinOnForm ? `***-***-${sinOnForm}` : "",
            onFile: account?.msse_sinlast3 ? `***-***-${account.msse_sinlast3}` : "",
            confidence: conf.sinLast3,
            check: compare(sinOnForm, !!account, sinOnForm === String(account?.msse_sinlast3 || "")),
        },
        {
            label: "Account at Woodgrove Bank",
            onForm: r.msse_accountnumberonform || "",
            onFile: account?.msse_accountnumber || "Not found",
            confidence: conf.accountNumber,
            check: !r.msse_accountnumberonform ? "missing" : account ? "match" : "mismatch",
        },
        {
            label: "Account type",
            onForm: choiceLabel(r, "msse_accounttypeonform", ACCOUNT_TYPE_LABELS),
            onFile: account ? choiceLabel(account, "msse_accounttype", ACCOUNT_TYPE_LABELS) : "",
            confidence: conf.accountType,
            check: compare(typeOnForm !== undefined, typeOnFile !== undefined, typeOnForm === typeOnFile),
        },
        {
            label: "Transfer form",
            onForm: choiceLabel(r, "msse_formtype", FORM_TYPE_LABELS),
            onFile: expectedForm === undefined ? "" : `${FORM_TYPE_LABELS[expectedForm]} needed`,
            check: compare(formType !== undefined, expectedForm !== undefined, formType === expectedForm),
        },
        {
            label: "Receiving institution",
            onForm: r.msse_receivinginstitution || "",
            onFile: "",
            confidence: conf.receivingInstitution,
            check: has(r.msse_receivinginstitution || ""),
        },
        {
            label: "Account at receiving institution",
            onForm: r.msse_receivingaccountnumber || "",
            onFile: "",
            confidence: conf.receivingAccountNumber,
            check: has(r.msse_receivingaccountnumber || ""),
        },
        { label: "Transfer method", onForm: method, onFile: "", confidence: conf.transferMethod, check: has(method) },
        { label: "Currency", onForm: currency, onFile: "", confidence: conf.currency, check: has(currency) },
        {
            label: "Amount",
            onForm: amount === undefined ? "" : money(amount),
            onFile: marketValue === undefined ? "" : `${money(marketValue)} market value`,
            confidence: conf.amount,
            check: !amount ? "missing" : marketValue === undefined ? "read" : amount <= marketValue ? "match" : "mismatch",
            note: amount && marketValue !== undefined && amount > marketValue ? "More than the account is worth" : undefined,
        },
        {
            label: "Signature",
            onForm: signed ? "Signed" : "",
            onFile: "",
            confidence: conf.signaturePresent,
            check: signed ? "read" : "missing",
        },
        {
            label: "Signature date",
            onForm: r.msse_signaturedate ? fmtDateOnly(String(r.msse_signaturedate).slice(0, 10)) : "",
            onFile: "",
            confidence: conf.signatureDate,
            check: r.msse_signaturedate ? "read" : "missing",
        },
    ];
}

function renderInline(text: string, keyBase: string): React.ReactNode[] {
    return text.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
        part.startsWith("**") && part.endsWith("**") ? (
            <strong key={`${keyBase}-${i}`}>{part.slice(2, -2)}</strong>
        ) : (
            <React.Fragment key={`${keyBase}-${i}`}>{part}</React.Fragment>
        ),
    );
}

// ---------------------------------------------------------------- styles
const useStyles = makeStyles({
    root: {
        height: "100%",
        display: "flex",
        flexDirection: "column",
        boxSizing: "border-box",
        backgroundColor: tokens.colorNeutralBackground2,
        color: tokens.colorNeutralForeground1,
        fontFamily: tokens.fontFamilyBase,
        overflow: "hidden",
        position: "relative",
        contain: "layout",
    },
    header: {
        display: "flex",
        alignItems: "flex-start",
        justifyContent: "space-between",
        gap: "16px",
        padding: "20px 24px 12px",
        flexWrap: "wrap",
    },
    title: { fontSize: "24px", lineHeight: "32px", fontWeight: 600, margin: 0 },
    subtitle: { color: tokens.colorNeutralForeground3, marginTop: "2px", display: "block" },
    kpis: {
        display: "grid",
        gridTemplateColumns: "repeat(5, minmax(0, 1fr))",
        gap: "12px",
        padding: "0 24px 16px",
        "@media (max-width: 1100px)": { gridTemplateColumns: "repeat(3, minmax(0, 1fr))" },
        "@media (max-width: 640px)": { gridTemplateColumns: "repeat(2, minmax(0, 1fr))" },
    },
    kpi: {
        backgroundColor: tokens.colorNeutralBackground1,
        borderRadius: "8px",
        padding: "12px 16px",
        border: `1px solid ${tokens.colorNeutralStroke2}`,
        minWidth: 0,
    },
    kpiLabel: { color: tokens.colorNeutralForeground3, fontSize: "12px", display: "block" },
    kpiValue: {
        fontSize: "24px",
        lineHeight: "32px",
        fontWeight: 600,
        fontVariantNumeric: "tabular-nums",
        display: "block",
        whiteSpace: "nowrap",
        overflow: "hidden",
        textOverflow: "ellipsis",
    },
    kpiAccent: { color: ACCENT },
    body: {
        flex: 1,
        minHeight: 0,
        display: "flex",
        gap: "16px",
        padding: "0 24px 24px",
        "@media (max-width: 900px)": { flexDirection: "column", overflowY: "auto" },
    },
    queue: {
        width: "400px",
        flexShrink: 0,
        display: "flex",
        flexDirection: "column",
        backgroundColor: tokens.colorNeutralBackground1,
        borderRadius: "8px",
        border: `1px solid ${tokens.colorNeutralStroke2}`,
        minHeight: 0,
        "@media (max-width: 900px)": { width: "100%", maxHeight: "420px" },
    },
    queueTools: {
        padding: "12px",
        display: "flex",
        flexDirection: "column",
        gap: "10px",
        borderBottom: `1px solid ${tokens.colorNeutralStroke2}`,
    },
    pills: { display: "flex", flexWrap: "wrap", gap: "6px" },
    pill: {
        border: `1px solid ${tokens.colorNeutralStroke1}`,
        backgroundColor: tokens.colorNeutralBackground1,
        color: tokens.colorNeutralForeground2,
        borderRadius: "999px",
        padding: "3px 10px",
        fontSize: "12px",
        cursor: "pointer",
        whiteSpace: "nowrap",
        fontFamily: tokens.fontFamilyBase,
        ":hover": { backgroundColor: tokens.colorNeutralBackground1Hover },
        ":focus-visible": { outline: `2px solid ${ACCENT}`, outlineOffset: "1px" },
    },
    pillActive: {
        backgroundColor: ACCENT,
        color: "#ffffff",
        border: `1px solid ${ACCENT}`,
        ":hover": { backgroundColor: "#115ea3" },
    },
    count: { color: tokens.colorNeutralForeground3, fontSize: "12px" },
    list: { flex: 1, overflowY: "auto", minHeight: 0 },
    item: {
        display: "flex",
        flexDirection: "column",
        gap: "4px",
        width: "100%",
        textAlign: "left",
        padding: "10px 12px",
        border: "none",
        borderBottom: `1px solid ${tokens.colorNeutralStroke3}`,
        borderLeft: "3px solid transparent",
        backgroundColor: "transparent",
        color: tokens.colorNeutralForeground1,
        cursor: "pointer",
        fontFamily: tokens.fontFamilyBase,
        boxSizing: "border-box",
        ":hover": { backgroundColor: tokens.colorNeutralBackground1Hover },
        ":focus-visible": { outline: `2px solid ${ACCENT}`, outlineOffset: "-2px" },
    },
    itemSelected: { backgroundColor: tokens.colorBrandBackground2, borderLeft: `3px solid ${ACCENT}` },
    itemRow: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: "8px", minWidth: 0 },
    itemNumber: { fontWeight: 600, fontSize: "13px", color: ACCENT, whiteSpace: "nowrap" },
    itemName: {
        fontWeight: 600,
        fontSize: "14px",
        minWidth: 0,
        overflow: "hidden",
        textOverflow: "ellipsis",
        whiteSpace: "nowrap",
    },
    itemAmount: { fontVariantNumeric: "tabular-nums", fontWeight: 600, whiteSpace: "nowrap" },
    itemMeta: { color: tokens.colorNeutralForeground3, fontSize: "12px", whiteSpace: "nowrap" },
    badges: { display: "flex", gap: "6px", flexWrap: "wrap", minWidth: 0 },
    detail: {
        flex: 1,
        minWidth: 0,
        overflowY: "auto",
        display: "flex",
        flexDirection: "column",
        gap: "12px",
        // Cards must keep their natural height inside the scrolling column.
        "& > *": { flexShrink: 0 },
    },
    card: {
        backgroundColor: tokens.colorNeutralBackground1,
        borderRadius: "8px",
        border: `1px solid ${tokens.colorNeutralStroke2}`,
        padding: "16px",
        display: "flex",
        flexDirection: "column",
        gap: "12px",
    },
    cardHeader: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: "8px", flexWrap: "wrap" },
    cardTitle: { fontSize: "16px", fontWeight: 600, display: "flex", alignItems: "center", gap: "8px", margin: 0 },
    detailTitle: { fontSize: "20px", fontWeight: 600, margin: 0 },
    grid: {
        display: "grid",
        gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
        gap: "12px 16px",
        "@media (max-width: 1200px)": { gridTemplateColumns: "repeat(2, minmax(0, 1fr))" },
    },
    kv: { display: "flex", flexDirection: "column", gap: "2px", minWidth: 0 },
    k: { color: tokens.colorNeutralForeground3, fontSize: "12px" },
    v: { fontSize: "14px", overflow: "hidden", textOverflow: "ellipsis", overflowWrap: "anywhere" },
    mismatch: { color: tokens.colorPaletteRedForeground1, fontWeight: 600 },
    brief: {
        backgroundColor: tokens.colorNeutralBackground2,
        borderRadius: "6px",
        padding: "12px 16px",
        fontSize: "14px",
        lineHeight: "20px",
        maxHeight: "320px",
        overflowY: "auto",
    },
    briefH: { fontWeight: 600, fontSize: "14px", margin: "8px 0 4px" },
    briefP: { margin: "4px 0" },
    briefUl: { margin: "4px 0", paddingLeft: "20px" },
    briefTable: {
        borderCollapse: "collapse",
        margin: "6px 0 8px",
        fontSize: "13px",
        width: "100%",
        maxWidth: "560px",
        "& th, & td": {
            textAlign: "left",
            padding: "4px 10px",
            borderBottom: `1px solid ${tokens.colorNeutralStroke2}`,
            verticalAlign: "top",
        },
        "& th": { fontWeight: 600, color: tokens.colorNeutralForeground2 },
        "& td:first-child": { color: tokens.colorNeutralForeground2, width: "40%" },
    },
    formGrid: {
        display: "grid",
        gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
        gap: "12px",
        "@media (max-width: 1000px)": { gridTemplateColumns: "1fr" },
    },
    actions: { display: "flex", gap: "8px", justifyContent: "flex-end", flexWrap: "wrap" },
    primary: {
        backgroundColor: ACCENT,
        ":hover": { backgroundColor: "#115ea3" },
    },
    timeline: { listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column" },
    tlItem: {
        display: "flex",
        gap: "12px",
        padding: "10px 0",
        borderBottom: `1px solid ${tokens.colorNeutralStroke3}`,
    },
    tlIcon: {
        width: "32px",
        height: "32px",
        borderRadius: "6px",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
        backgroundColor: tokens.colorBrandBackground2,
        color: ACCENT,
        fontSize: "16px",
    },
    tlBody: { display: "flex", flexDirection: "column", gap: "2px", minWidth: 0, flex: 1 },
    tlTop: { display: "flex", justifyContent: "space-between", gap: "8px", flexWrap: "wrap" },
    tlName: { fontWeight: 600, fontSize: "14px" },
    tlMeta: { color: tokens.colorNeutralForeground3, fontSize: "12px" },
    empty: {
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: "8px",
        padding: "32px 16px",
        color: tokens.colorNeutralForeground3,
        textAlign: "center",
    },
    center: { flex: 1, display: "flex", alignItems: "center", justifyContent: "center", padding: "48px" },
    stepper: {
        display: "flex",
        listStyle: "none",
        margin: 0,
        padding: "16px",
        backgroundColor: tokens.colorNeutralBackground1,
        borderRadius: "8px",
        border: `1px solid ${tokens.colorNeutralStroke2}`,
        overflowX: "auto",
    },
    step: {
        flex: "1 1 0",
        minWidth: "120px",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        textAlign: "center",
        position: "relative",
        gap: "4px",
    },
    stepLine: {
        position: "absolute",
        top: "13px",
        left: "calc(50% + 18px)",
        right: "calc(-50% + 18px)",
        height: "2px",
        backgroundColor: tokens.colorNeutralStroke1,
    },
    stepLineDone: { backgroundColor: ACCENT },
    stepDot: {
        width: "28px",
        height: "28px",
        borderRadius: "50%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: "13px",
        fontWeight: 600,
        boxSizing: "border-box",
        border: `2px solid ${tokens.colorNeutralStroke1}`,
        backgroundColor: tokens.colorNeutralBackground1,
        color: tokens.colorNeutralForeground3,
    },
    stepDotDone: { backgroundColor: ACCENT, border: `2px solid ${ACCENT}`, color: "#ffffff" },
    stepDotActive: {
        backgroundColor: ACCENT,
        border: `2px solid ${ACCENT}`,
        color: "#ffffff",
        boxShadow: `0 0 0 4px ${tokens.colorBrandBackground2}`,
    },
    stepName: { fontSize: "13px", fontWeight: 600, color: tokens.colorNeutralForeground3, marginTop: "4px" },
    stepNameActive: { color: ACCENT },
    stepNameDone: { color: tokens.colorNeutralForeground1 },
    stepCaption: {
        fontSize: "12px",
        color: tokens.colorNeutralForeground3,
        maxWidth: "160px",
        overflow: "hidden",
        textOverflow: "ellipsis",
        whiteSpace: "nowrap",
    },
    institutions: {
        display: "flex",
        alignItems: "center",
        gap: "12px",
        flexWrap: "wrap",
        backgroundColor: tokens.colorNeutralBackground2,
        borderRadius: "6px",
        padding: "10px 16px",
    },
    institution: { display: "flex", flexDirection: "column", minWidth: 0 },
    institutionName: { fontSize: "16px", fontWeight: 600 },
    institutionArrow: { fontSize: "20px", color: ACCENT, display: "flex" },
    institutionAmount: { marginLeft: "auto", fontSize: "20px", fontWeight: 600, fontVariantNumeric: "tabular-nums" },
    nextAction: { display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap", fontSize: "14px" },
    itemNext: {
        fontSize: "12px",
        color: tokens.colorNeutralForeground2,
        minWidth: 0,
        overflow: "hidden",
        textOverflow: "ellipsis",
        whiteSpace: "nowrap",
    },
    itemBadges: { display: "flex", gap: "6px", flexShrink: 0, "& > *": { whiteSpace: "nowrap", flexShrink: 0 } },
    overdue: { color: tokens.colorPaletteRedForeground1, fontWeight: 600 },
    sortRow: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: "8px" },
    evidence: { display: "flex", flexWrap: "wrap", gap: "16px", alignItems: "stretch" },
    evidenceDoc: {
        flex: "1 1 380px",
        minWidth: 0,
        minHeight: "560px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        overflow: "hidden",
        borderRadius: "6px",
        border: `1px solid ${tokens.colorNeutralStroke2}`,
        backgroundColor: tokens.colorNeutralBackground3,
    },
    evidenceDocEmpty: { minHeight: "200px", flex: "1 1 240px" },
    evidenceFrame: { flex: 1, width: "100%", minHeight: "560px", border: "none", display: "block" },
    evidencePages: { justifyContent: "flex-start", overflowY: "auto", height: "640px", gap: "8px", "& > *": { flexShrink: 0 } },
    evidenceImage: { width: "100%", height: "auto", display: "block" },
    evidenceData: { flex: "1.2 1 460px", minWidth: 0, overflowX: "auto" },
    evidenceTable: {
        borderCollapse: "collapse",
        width: "100%",
        fontSize: "13px",
        "& th, & td": {
            textAlign: "left",
            padding: "7px 8px",
            borderBottom: `1px solid ${tokens.colorNeutralStroke3}`,
            verticalAlign: "top",
        },
        "& thead th": { color: tokens.colorNeutralForeground3, fontWeight: 600, fontSize: "12px" },
        "& tbody th": { fontWeight: 400, color: tokens.colorNeutralForeground2 },
    },
    evidenceValue: { fontWeight: 600, overflowWrap: "anywhere" },
    evidenceFlagged: { backgroundColor: tokens.colorPaletteRedBackground1 },
    confidence: { display: "flex", alignItems: "center", gap: "6px", whiteSpace: "nowrap", fontVariantNumeric: "tabular-nums" },
    confidenceTrack: {
        width: "40px",
        height: "6px",
        borderRadius: "3px",
        backgroundColor: tokens.colorNeutralBackground5,
        overflow: "hidden",
        flexShrink: 0,
    },
    confidenceFill: { display: "block", height: "100%" },
    link: {
        color: ACCENT,
        background: "none",
        border: "none",
        padding: 0,
        cursor: "pointer",
        fontFamily: tokens.fontFamilyBase,
        fontSize: "14px",
        display: "inline-flex",
        alignItems: "center",
        gap: "4px",
        textDecoration: "underline",
    },
});

// ---------------------------------------------------------------- sub-components
function KeyValue(props: { label: string; value: React.ReactNode; highlight?: boolean }) {
    const styles = useStyles();
    return (
        <div className={styles.kv}>
            <span className={styles.k}>{props.label}</span>
            <span className={mergeClasses(styles.v, props.highlight ? styles.mismatch : undefined)}>{props.value || "—"}</span>
        </div>
    );
}

function BriefView(props: { text: string }) {
    const styles = useStyles();
    const blocks: React.ReactNode[] = [];
    let bullets: string[] = [];
    let ordered = false;
    let rows: string[][] = [];
    const cells = (line: string) =>
        line
            .replace(/^\|/, "")
            .replace(/\|$/, "")
            .split("|")
            .map((c) => c.trim());
    const flushList = (key: string) => {
        if (bullets.length) {
            const items = bullets.map((b, i) => <li key={i}>{renderInline(b, `${key}-${i}`)}</li>);
            blocks.push(
                ordered ? (
                    <ol key={key} className={styles.briefUl}>
                        {items}
                    </ol>
                ) : (
                    <ul key={key} className={styles.briefUl}>
                        {items}
                    </ul>
                ),
            );
            bullets = [];
        }
    };
    const flushTable = (key: string) => {
        if (!rows.length) return;
        const header = rows[0];
        // Empty header cells (e.g. "| | |") mean a key/value table without a visible header row.
        const hasHeader = header.some((c) => c.length > 0);
        const body = rows.slice(1);
        blocks.push(
            <table key={key} className={styles.briefTable}>
                {hasHeader ? (
                    <thead>
                        <tr>
                            {header.map((c, i) => (
                                <th key={i} scope="col">
                                    {renderInline(c, `${key}-h-${i}`)}
                                </th>
                            ))}
                        </tr>
                    </thead>
                ) : null}
                <tbody>
                    {body.map((r, ri) => (
                        <tr key={ri}>
                            {r.map((c, ci) => (
                                <td key={ci}>{renderInline(c, `${key}-${ri}-${ci}`)}</td>
                            ))}
                        </tr>
                    ))}
                </tbody>
            </table>,
        );
        rows = [];
    };
    const flush = (key: string) => {
        flushList(`l-${key}`);
        flushTable(`t-${key}`);
    };
    props.text.split(/\r?\n/).forEach((raw, i) => {
        const line = raw.trim();
        if (line.startsWith("|")) {
            flushList(`l-${i}`);
            // Skip the markdown separator row (|---|:---:|).
            if (!/^\|?[\s:|-]+\|?$/.test(line) || !line.includes("-")) rows.push(cells(line));
            return;
        }
        flushTable(`t-${i}`);
        const bullet = /^[-*•]\s+/.test(line);
        const numbered = /^\d+[.)]\s+/.test(line);
        if (bullet || numbered) {
            if (bullets.length && ordered !== numbered) flushList(`l-${i}`);
            ordered = numbered;
            bullets.push(line.replace(/^([-*•]|\d+[.)])\s+/, ""));
            return;
        }
        flushList(`l-${i}`);
        if (!line) return;
        if (/^-{3,}$/.test(line)) return;
        if (/^#{1,6}\s+/.test(line)) {
            blocks.push(
                <div key={i} className={styles.briefH} role="heading" aria-level={4}>
                    {renderInline(line.replace(/^#{1,6}\s+/, ""), `h-${i}`)}
                </div>,
            );
        } else {
            blocks.push(
                <p key={i} className={styles.briefP}>
                    {renderInline(line, `p-${i}`)}
                </p>,
            );
        }
    });
    flush("ul-end");
    return <div className={styles.brief}>{blocks}</div>;
}

function EmptyState(props: { icon: React.ReactNode; title: string; text?: string }) {
    const styles = useStyles();
    return (
        <div className={styles.empty}>
            <span style={{ fontSize: "28px" }} aria-hidden="true">
                {props.icon}
            </span>
            <Text weight="semibold">{props.title}</Text>
            {props.text ? <Text size={200}>{props.text}</Text> : null}
        </div>
    );
}

function ProcessStepper(props: { row: Row; stage: string }) {
    const styles = useStyles();
    const r = props.row;
    const activeIdx = Math.max(0, PROCESS_STAGES.indexOf(props.stage));
    const finished = props.stage === "Closed" && isClosed(r);
    return (
        <ol className={styles.stepper} aria-label="Investment account transfer process">
            {PROCESS_STAGES.map((name, i) => {
                const done = i < activeIdx || (finished && i === activeIdx);
                const active = i === activeIdx;
                const state = done && !active ? "completed" : active ? "active" : "upcoming";
                return (
                    <li
                        key={name}
                        className={styles.step}
                        aria-current={active ? "step" : undefined}
                        aria-label={`${name}: ${state}. ${stageCaption(name, r)}`}
                    >
                        {i < PROCESS_STAGES.length - 1 ? (
                            <span className={mergeClasses(styles.stepLine, i < activeIdx ? styles.stepLineDone : undefined)} aria-hidden="true" />
                        ) : null}
                        <span
                            className={mergeClasses(
                                styles.stepDot,
                                active ? styles.stepDotActive : done ? styles.stepDotDone : undefined,
                            )}
                            aria-hidden="true"
                        >
                            {done ? <CheckmarkRegular /> : i + 1}
                        </span>
                        <span
                            className={mergeClasses(
                                styles.stepName,
                                active ? styles.stepNameActive : done ? styles.stepNameDone : undefined,
                            )}
                        >
                            {name}
                        </span>
                        <span className={styles.stepCaption} title={stageCaption(name, r)}>
                            {stageCaption(name, r)}
                        </span>
                    </li>
                );
            })}
        </ol>
    );
}

function DueLabel(props: { row: Row }) {
    const styles = useStyles();
    const days = businessDaysLeft(props.row.msse_targetdate);
    const overdue = days !== undefined && days < 0;
    return (
        <span className={mergeClasses(styles.itemMeta, overdue ? styles.overdue : undefined)}>
            {dueText(days)}
        </span>
    );
}

function QueueItem(props: { row: Row; account?: Row; selected: boolean; onSelect: (id: string) => void }) {
    const styles = useStyles();
    const r = props.row;
    const route = num(r.msse_route);
    const closed = isClosed(r);
    const next = nextAction(r, props.account);
    const priority = priorityOf(r);
    return (
        <button
            type="button"
            className={mergeClasses(styles.item, props.selected ? styles.itemSelected : undefined)}
            onClick={() => props.onSelect(r.msse_transferrequestid)}
            aria-pressed={props.selected}
        >
            <span className={styles.itemRow}>
                <span className={styles.itemName} title={r.msse_clientnameonform || r.msse_name}>
                    {r.msse_clientnameonform || r.msse_name || "Unnamed client"}
                </span>
                <span className={styles.itemAmount}>{money(r.msse_transferamount)}</span>
            </span>
            <span className={styles.itemRow}>
                <span className={styles.itemNext}>
                    <span className={styles.itemNumber}>{r.msse_requestnumber || "—"}</span> to{" "}
                    {r.msse_receivinginstitution || "unknown institution"}
                </span>
                {closed ? <span className={styles.itemMeta}>{fmtDate(r.msse_completedon || r.msse_receivedon)}</span> : <DueLabel row={r} />}
            </span>
            <span className={styles.itemRow}>
                <span className={styles.itemNext}>{next.text}</span>
                <span className={styles.itemBadges}>
                    {priority === 0 ? (
                        <Badge appearance="filled" color="danger" size="small">
                            High priority
                        </Badge>
                    ) : null}
                    {route !== undefined ? (
                        <Badge appearance="tint" color={routeColor(route)} size="small">
                            {choiceLabel(r, "msse_route", ROUTE_LABELS)}
                        </Badge>
                    ) : null}
                </span>
            </span>
        </button>
    );
}

function InstitutionBanner(props: { row: Row }) {
    const styles = useStyles();
    const r = props.row;
    return (
        <div className={styles.institutions}>
            <span className={styles.institution}>
                <span className={styles.k}>Relinquishing institution</span>
                <span className={styles.institutionName}>{RELINQUISHING_INSTITUTION}</span>
            </span>
            <span className={styles.institutionArrow} aria-hidden="true">
                <ArrowRightRegular />
            </span>
            <span className={styles.institution}>
                <span className={styles.k}>Receiving institution</span>
                <span className={styles.institutionName}>{r.msse_receivinginstitution || "Not on the form"}</span>
            </span>
            <span className={styles.institutionAmount}>{money(r.msse_transferamount)}</span>
        </div>
    );
}

function SummaryCard(props: { row: Row; account?: Row }) {
    const styles = useStyles();
    const r = props.row;
    const next = nextAction(r, props.account);
    const closed = isClosed(r);
    return (
        <section className={styles.card} aria-labelledby="tw-summary">
            <div className={styles.cardHeader}>
                <div>
                    <h2 id="tw-summary" className={styles.detailTitle}>
                        {r.msse_requestnumber || "Request"} · {r.msse_clientnameonform || r.msse_name || "Unnamed client"}
                    </h2>
                    <Text size={200} className={styles.k}>
                        Investment account transfer received {fmtDate(r.msse_receivedon, true)}
                    </Text>
                </div>
                <div className={styles.badges}>
                    <Badge appearance="tint" color={routeColor(num(r.msse_route))}>
                        {choiceLabel(r, "msse_route", ROUTE_LABELS) || "No route"}
                    </Badge>
                    <Badge appearance="outline" color={statusColor(num(r.msse_status))}>
                        {choiceLabel(r, "msse_status", STATUS_LABELS) || "No status"}
                    </Badge>
                    <Button size="small" appearance="subtle" icon={<OpenRegular />} onClick={() => openRecord(r.msse_transferrequestid)}>
                        Open record
                    </Button>
                </div>
            </div>
            <InstitutionBanner row={r} />
            <div className={styles.nextAction}>
                <ClockRegular aria-hidden="true" />
                <span>
                    {closed ? null : "Next: "}
                    <strong>{next.text}</strong>
                </span>
                {next.owner ? <span className={styles.k}>{next.owner}</span> : null}
                {closed ? null : (
                    <>
                        <DueLabel row={r} />
                        <Badge appearance="tint" size="small" color={priorityOf(r) === 0 ? "danger" : "informative"}>
                            {PRIORITY_LABELS[priorityOf(r)]} priority
                        </Badge>
                    </>
                )}
            </div>
        </section>
    );
}

type ScanState = { status: "none" | "loading" | "ready" | "error"; pages?: string[]; pdf?: string };

// A scanned PDF is one JPEG per page. Showing those images directly works everywhere, including hosts without a PDF viewer.
// Returns nothing unless every page is a page-sized JPEG, so a digital PDF with a photo or logo in it isn't mistaken for a scan.
function scannedPages(bytes: ArrayBuffer): Blob[] {
    const text = new TextDecoder("latin1").decode(bytes);
    const pageCount = (text.match(/\/Type\s*\/Page(?!s)/g) || []).length;
    const pages: Blob[] = [];
    let at = text.indexOf("/DCTDecode");
    while (at !== -1) {
        const dictionary = text.slice(text.lastIndexOf(" obj", at), text.indexOf("stream", at));
        const start = text.indexOf("stream", at) + "stream".length;
        const first = start + (text.startsWith("\r\n", start) ? 2 : 1);
        const end = text.indexOf("endstream", first);
        const width = Number(/\/Width\s+(\d+)/.exec(dictionary)?.[1]);
        const height = Number(/\/Height\s+(\d+)/.exec(dictionary)?.[1]);
        const ratio = Math.max(width, height) / Math.min(width, height);
        const jpeg = new Uint8Array(bytes, first, Math.max(end - first, 0));
        if (Math.max(width, height) >= 1000 && ratio >= 1.2 && ratio <= 1.7 && jpeg[0] === 0xff && jpeg[1] === 0xd8) {
            pages.push(new Blob([jpeg], { type: "image/jpeg" }));
        }
        at = text.indexOf("/DCTDecode", Math.max(end, at + 1));
    }
    return pages.length > 0 && pages.length === pageCount ? pages : [];
}

// Version 1.0 stored some emailed PDFs as base64 text. Decode those so they still open after an upgrade.
function pdfBytes(bytes: ArrayBuffer): ArrayBuffer {
    const head = (b: ArrayBuffer) => new TextDecoder("latin1").decode(b.slice(0, 5));
    let content = bytes;
    if (head(content) === "JVBER") {
        const binary = atob(new TextDecoder("latin1").decode(content).trim());
        const decoded = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i++) decoded[i] = binary.charCodeAt(i);
        content = decoded.buffer;
    }
    if (head(content) !== "%PDF-") throw new Error("The stored file isn't a PDF");
    return content;
}

// The scan is downloaded and shown from memory: the file endpoint serves it as a generic binary, which browsers won't render inline.
function ScanViewer(props: { row: Row }) {
    const styles = useStyles();
    const requestId: string = props.row.msse_transferrequestid;
    const fileName: string = props.row.msse_formdocument_name || "";
    const [scan, setScan] = useState<ScanState>({ status: fileName ? "loading" : "none" });

    useEffect(() => {
        const source = fileName ? fileUrl(requestId, "msse_formdocument") : undefined;
        if (!source) {
            setScan({ status: fileName ? "error" : "none" });
            return;
        }
        let cancelled = false;
        const urls: string[] = [];
        const show = (blob: Blob) => {
            urls.push(URL.createObjectURL(blob));
            return urls[urls.length - 1];
        };
        const extension = (fileName.split(".").pop() || "").toLowerCase();
        const imageType = ({ png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg" } as Record<string, string>)[extension];
        setScan({ status: "loading" });
        fetch(source, { credentials: "same-origin" })
            .then((res) => {
                if (!res.ok) throw new Error(`HTTP ${res.status}`);
                return res.arrayBuffer();
            })
            .then((bytes) => {
                if (cancelled) return;
                const content = imageType ? bytes : pdfBytes(bytes);
                const images = imageType ? [new Blob([content], { type: imageType })] : scannedPages(content);
                setScan(
                    images.length
                        ? { status: "ready", pages: images.map(show) }
                        : { status: "ready", pdf: show(new Blob([content], { type: "application/pdf" })) },
                );
            })
            .catch((e) => {
                console.error("Transfer Workbench: scan not loaded", e);
                if (!cancelled) setScan({ status: "error" });
            });
        return () => {
            cancelled = true;
            urls.forEach((u) => URL.revokeObjectURL(u));
        };
    }, [requestId, fileName]);

    if (scan.pages) {
        return (
            <div className={mergeClasses(styles.evidenceDoc, styles.evidencePages)} tabIndex={0} role="group" aria-label={`Scanned form ${fileName}`}>
                {scan.pages.map((url, i) => (
                    <img key={url} className={styles.evidenceImage} src={url} alt={`Page ${i + 1} of the scanned form`} />
                ))}
            </div>
        );
    }
    if (scan.pdf) {
        return (
            <div className={styles.evidenceDoc}>
                <iframe className={styles.evidenceFrame} src={`${scan.pdf}#toolbar=0&navpanes=0&view=FitH`} title={`Transfer form ${fileName}`} />
            </div>
        );
    }
    if (scan.status === "loading") {
        return (
            <div className={styles.evidenceDoc}>
                <Spinner label="Loading the scanned form" />
            </div>
        );
    }
    return (
        <div className={mergeClasses(styles.evidenceDoc, styles.evidenceDocEmpty)}>
            {scan.status === "error" ? (
                <EmptyState icon={<WarningRegular />} title="The scan couldn't be shown here" text="Open the file instead." />
            ) : (
                <EmptyState
                    icon={<DocumentRegular />}
                    title="No scan stored"
                    text="Forms that arrive by email are kept. Forms attached in chat are read by the agent but not saved."
                />
            )}
        </div>
    );
}

function Confidence(props: { value?: number; minimum: number }) {
    const styles = useStyles();
    if (props.value === undefined) return <span className={styles.k}>—</span>;
    const low = props.value < props.minimum;
    const pct = Math.round(props.value * 100);
    return (
        <span className={mergeClasses(styles.confidence, low ? styles.overdue : undefined)}>
            <span className={styles.confidenceTrack} aria-hidden="true">
                <span
                    className={styles.confidenceFill}
                    style={{
                        width: `${pct}%`,
                        backgroundColor: low ? tokens.colorPaletteRedForeground1 : tokens.colorPaletteGreenForeground1,
                    }}
                />
            </span>
            {pct}%{low ? " low" : ""}
        </span>
    );
}

const CHECK_BADGES: Record<Check, { label: string; color: "success" | "danger" | "warning" | "informative" }> = {
    match: { label: "Matches", color: "success" },
    mismatch: { label: "Doesn't match", color: "danger" },
    missing: { label: "Missing", color: "warning" },
    read: { label: "Read", color: "informative" },
};

function EvidenceCard(props: { row: Row; account?: Row; minConfidence: number }) {
    const styles = useStyles();
    const r = props.row;
    const evidence = buildEvidence(r, props.account);
    const perField = evidence.some((e) => e.confidence !== undefined);
    const lowest = num(r.msse_lowestconfidence);
    const passedRules = num(r.msse_goodorderstatus) === 677310001;
    // The good-order rules decide the route. When they passed but a value still differs, say so instead of hiding it.
    const unexplained = passedRules ? evidence.filter((e) => e.check === "mismatch").map((e) => e.label.toLowerCase()) : [];
    return (
        <section className={styles.card} aria-labelledby="tw-evidence">
            <div className={styles.cardHeader}>
                <h3 id="tw-evidence" className={styles.cardTitle}>
                    <DocumentSearchRegular /> Evidence: what the AI read, and what's on file
                </h3>
                {r.msse_formdocument_name ? (
                    <button type="button" className={styles.link} onClick={() => openFile(r.msse_transferrequestid, "msse_formdocument")}>
                        <OpenRegular /> Open the scanned form
                    </button>
                ) : null}
            </div>
            {unexplained.length ? (
                <MessageBar intent="warning" layout="multiline">
                    <MessageBarBody>
                        This request passed the good-order rules, but a value differs from the file: {unexplained.join(", ")}. Check it before
                        the transfer completes.
                    </MessageBarBody>
                </MessageBar>
            ) : null}
            <div className={styles.evidence}>
                <ScanViewer key={r.msse_transferrequestid} row={r} />
                <div className={styles.evidenceData}>
                    <table className={styles.evidenceTable}>
                        <thead>
                            <tr>
                                <th scope="col">Field</th>
                                <th scope="col">On the form</th>
                                <th scope="col">Confidence</th>
                                <th scope="col">On file</th>
                                <th scope="col">Check</th>
                            </tr>
                        </thead>
                        <tbody>
                            {evidence.map((e) => {
                                const low = e.confidence !== undefined && e.confidence < props.minConfidence;
                                const flagged = e.check === "mismatch" || e.check === "missing" || low;
                                const badge = CHECK_BADGES[e.check];
                                return (
                                    <tr key={e.label} className={flagged ? styles.evidenceFlagged : undefined}>
                                        <th scope="row">{e.label}</th>
                                        <td className={styles.evidenceValue}>
                                            {e.onForm || "Blank"}
                                            {e.note ? <div className={styles.overdue}>{e.note}</div> : null}
                                        </td>
                                        <td>
                                            <Confidence value={e.confidence} minimum={props.minConfidence} />
                                        </td>
                                        <td>{e.onFile || <span className={styles.k}>Not compared</span>}</td>
                                        <td>
                                            <Badge appearance="tint" color={badge.color} size="small" style={{ whiteSpace: "nowrap" }}>
                                                {badge.label}
                                            </Badge>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                    <Text size={200} className={styles.k} block style={{ marginTop: "8px" }}>
                        {perField
                            ? `Fields below ${Math.round(props.minConfidence * 100)}% confidence make a request not in good order.`
                            : `Confidence per field wasn't recorded for this request.${
                                  lowest !== undefined ? ` Lowest across all fields: ${Math.round(lowest * 100)}%.` : ""
                              }`}
                    </Text>
                </div>
            </div>
        </section>
    );
}

function GoodOrderCard(props: { row: Row }) {
    const styles = useStyles();
    const r = props.row;
    const reasons = nigoList(r);
    const go = num(r.msse_goodorderstatus);
    return (
        <section className={styles.card} aria-labelledby="tw-goodorder">
            <div className={styles.cardHeader}>
                <h3 id="tw-goodorder" className={styles.cardTitle}>
                    <CheckmarkCircleRegular /> Good order
                </h3>
                <Badge appearance="filled" color={goodOrderColor(go)}>
                    {choiceLabel(r, "msse_goodorderstatus", GOOD_ORDER_LABELS) || "Pending"}
                </Badge>
            </div>
            {reasons.length ? (
                <div className={styles.badges} aria-label="Not in good order reasons">
                    {reasons.map((x) => (
                        <Badge key={x} appearance="tint" color="danger" icon={<WarningRegular />}>
                            {x}
                        </Badge>
                    ))}
                </div>
            ) : (
                <Text size={200} className={styles.k}>
                    No NIGO reasons recorded.
                </Text>
            )}
            {r.msse_goodordernotes ? <Text style={{ whiteSpace: "pre-wrap" }}>{r.msse_goodordernotes}</Text> : null}
        </section>
    );
}

function RetentionCard(props: { row: Row; onSave: (patch: Row) => Promise<void> }) {
    const styles = useStyles();
    const r = props.row;
    const [outcome, setOutcome] = useState<string>(r.msse_retentionoutcome != null ? String(r.msse_retentionoutcome) : "");
    const [amount, setAmount] = useState<string>(r.msse_amountretained != null ? String(r.msse_amountretained) : "");
    const [reason, setReason] = useState<string>(r.msse_retentionreason != null ? String(r.msse_retentionreason) : "");
    const [notes, setNotes] = useState<string>(r.msse_advisornotes || "");
    const [state, setState] = useState<{ saving: boolean; message?: string; intent?: "success" | "error" }>({ saving: false });

    // Editable only while the request is under retention review (same pattern as OutreachCard's `pending`).
    const editable = num(r.msse_status) === STATUS.underRetention;
    const partlyKept = Number(outcome) === RETENTION_OUTCOME.partlyKept;
    const transferAmount = num(r.msse_transferamount);
    const amountNum = amount.trim() === "" ? null : Number(amount);
    // Partly kept needs 0 < amount < transfer amount; for Kept/Lost the server sets the amount.
    const amountError = !partlyKept
        ? undefined
        : amountNum === null || !Number.isFinite(amountNum) || amountNum <= 0
          ? "Enter an amount greater than 0."
          : transferAmount !== undefined && amountNum >= transferAmount
            ? `Must be less than the transfer amount (${money(transferAmount)}).`
            : undefined;
    const amountInvalid = !!amountError;

    const save = async () => {
        if (!editable || amountInvalid) return;
        setState({ saving: true });
        try {
            const patch: Row = {
                msse_retentionoutcome: outcome ? Number(outcome) : null,
                msse_retentionreason: reason ? Number(reason) : null,
                msse_advisornotes: notes,
            };
            if (partlyKept) patch.msse_amountretained = amountNum;
            await props.onSave(patch);
            setState({ saving: false, message: "Retention outcome saved.", intent: "success" });
        } catch (e) {
            setState({ saving: false, message: "Couldn't save the retention outcome. Try again.", intent: "error" });
        }
    };

    return (
        <section className={styles.card} aria-labelledby="tw-retention">
            <div className={styles.cardHeader}>
                <h3 id="tw-retention" className={styles.cardTitle}>
                    <PersonRegular /> Retention review
                </h3>
                {r.msse_retentionoutcome != null ? (
                    <Badge appearance="tint" color="brand">
                        {fv(r, "msse_retentionoutcome") ||
                            RETENTION_OUTCOME_OPTIONS.find((o) => o.value === num(r.msse_retentionoutcome))?.label}
                    </Badge>
                ) : (
                    <Badge appearance="outline" color="warning">
                        Outcome not recorded
                    </Badge>
                )}
            </div>
            {r.msse_retentionbrief ? (
                <BriefView text={String(r.msse_retentionbrief)} />
            ) : (
                <EmptyState icon={<BotRegular />} title="No retention brief yet" text="The agent adds a brief when it routes a request to retention." />
            )}
            <div className={styles.formGrid}>
                <Field label="Outcome">
                    <Select value={outcome} onChange={(_, d) => setOutcome(d.value)} disabled={!editable || state.saving}>
                        <option value="">Select an outcome</option>
                        {RETENTION_OUTCOME_OPTIONS.map((o) => (
                            <option key={o.value} value={String(o.value)}>
                                {o.label}
                            </option>
                        ))}
                    </Select>
                </Field>
                <Field
                    label="Amount retained (CAD)"
                    required={editable && partlyKept}
                    validationState={editable && amountInvalid ? "error" : "none"}
                    validationMessage={editable ? amountError : undefined}
                    hint={editable && outcome && !partlyKept ? "Set automatically for Kept or Lost." : undefined}
                >
                    <Input
                        type="number"
                        min={0}
                        value={amount}
                        onChange={(_, d) => setAmount(d.value)}
                        contentBefore="$"
                        disabled={!editable || !partlyKept || state.saving}
                    />
                </Field>
                <Field label="Reason">
                    <Select value={reason} onChange={(_, d) => setReason(d.value)} disabled={!editable || state.saving}>
                        <option value="">Select a reason</option>
                        {RETENTION_REASON_OPTIONS.map((o) => (
                            <option key={o.value} value={String(o.value)}>
                                {o.label}
                            </option>
                        ))}
                    </Select>
                </Field>
            </div>
            <Field
                label="Advisor notes"
                hint={editable ? undefined : "Read-only: the retention outcome can only be changed while the request is under retention review."}
            >
                <Textarea
                    value={notes}
                    onChange={(_, d) => setNotes(d.value)}
                    resize="vertical"
                    rows={3}
                    disabled={!editable || state.saving}
                />
            </Field>
            {state.message ? (
                <MessageBar intent={state.intent === "error" ? "error" : "success"}>
                    <MessageBarBody>{state.message}</MessageBarBody>
                </MessageBar>
            ) : null}
            <div className={styles.actions}>
                <Button
                    appearance="primary"
                    className={styles.primary}
                    icon={state.saving ? <Spinner size="tiny" /> : <SaveRegular />}
                    disabled={!editable || state.saving || amountInvalid}
                    onClick={save}
                >
                    Save
                </Button>
            </div>
        </section>
    );
}

function OutreachCard(props: { row: Row; onSave: (patch: Row) => Promise<void> }) {
    const styles = useStyles();
    const r = props.row;
    const [draft, setDraft] = useState<string>(r.msse_outreachdraft || "");
    const [state, setState] = useState<{ busy: "" | "save" | "approve"; message?: string; intent?: "success" | "error" }>({
        busy: "",
    });
    const status = num(r.msse_outreachstatus);
    const pending = status === undefined || status === OUTREACH_STATUS.pendingApproval;

    const run = async (kind: "save" | "approve") => {
        setState({ busy: kind });
        try {
            const patch: Row = { msse_outreachdraft: draft };
            if (kind === "approve") {
                patch.msse_outreachstatus = OUTREACH_STATUS.approved;
                patch.msse_approvedby = currentUserName();
            }
            await props.onSave(patch);
            setState({
                busy: "",
                intent: "success",
                message: kind === "approve" ? "Approved. The workflow sends the email and logs it." : "Draft saved.",
            });
        } catch (e) {
            setState({ busy: "", intent: "error", message: "Couldn't update the outreach. Try again." });
        }
    };

    return (
        <section className={styles.card} aria-labelledby="tw-outreach">
            <div className={styles.cardHeader}>
                <h3 id="tw-outreach" className={styles.cardTitle}>
                    <MailRegular /> Exception outreach
                </h3>
                <Badge appearance="tint" color={pending ? "warning" : status === OUTREACH_STATUS.sent ? "success" : "brand"}>
                    {choiceLabel(r, "msse_outreachstatus", OUTREACH_STATUS_LABELS) || "Pending approval"}
                </Badge>
            </div>
            <div className={styles.grid}>
                <KeyValue label="Recipient" value={choiceLabel(r, "msse_outreachrecipient", OUTREACH_RECIPIENT_LABELS)} />
                <KeyValue label="To" value={r.msse_outreachto} />
                <KeyValue label="Subject" value={r.msse_outreachsubject} />
                {r.msse_approvedby ? <KeyValue label="Approved by" value={r.msse_approvedby} /> : null}
                {r.msse_outreachsenton ? <KeyValue label="Sent on" value={fmtDate(r.msse_outreachsenton, true)} /> : null}
            </div>
            <Field label="Draft" hint={pending ? "Edit the agent's draft before you approve it." : "This outreach is no longer pending approval."}>
                <Textarea
                    value={draft}
                    onChange={(_, d) => setDraft(d.value)}
                    resize="vertical"
                    rows={10}
                    disabled={!pending || state.busy !== ""}
                />
            </Field>
            {state.message ? (
                <MessageBar intent={state.intent === "error" ? "error" : "success"}>
                    <MessageBarBody>{state.message}</MessageBarBody>
                </MessageBar>
            ) : null}
            <div className={styles.actions}>
                <Button
                    icon={state.busy === "save" ? <Spinner size="tiny" /> : <SaveRegular />}
                    disabled={!pending || state.busy !== ""}
                    onClick={() => run("save")}
                >
                    Save draft
                </Button>
                <Button
                    appearance="primary"
                    className={styles.primary}
                    icon={state.busy === "approve" ? <Spinner size="tiny" /> : <SendRegular />}
                    disabled={!pending || state.busy !== "" || !draft.trim()}
                    onClick={() => run("approve")}
                >
                    Approve &amp; send
                </Button>
            </div>
        </section>
    );
}

function CompletionCard(props: { row: Row }) {
    const styles = useStyles();
    const r = props.row;
    const done = num(r.msse_status) === STATUS.completed || !!r.msse_completedon;
    return (
        <section className={styles.card} aria-labelledby="tw-completion">
            <div className={styles.cardHeader}>
                <h3 id="tw-completion" className={styles.cardTitle}>
                    <CheckmarkCircleRegular /> Completion
                </h3>
                <Badge appearance="tint" color={done ? "success" : "informative"}>
                    {done ? "Completed" : "Not completed"}
                </Badge>
            </div>
            {done || r.msse_amounttransferred != null || r.msse_completiondocument_name ? (
                <div className={styles.grid}>
                    <KeyValue label="Amount transferred" value={money(r.msse_amounttransferred)} />
                    <KeyValue label="Completed on" value={fmtDate(r.msse_completedon, true)} />
                    <KeyValue
                        label="Completion confirmation"
                        value={
                            r.msse_completiondocument_name ? (
                                <button
                                    type="button"
                                    className={styles.link}
                                    onClick={() => openFile(r.msse_transferrequestid, "msse_completiondocument")}
                                    aria-label={`Download ${r.msse_completiondocument_name}`}
                                >
                                    <DocumentArrowDownRegular /> {r.msse_completiondocument_name}
                                </button>
                            ) : (
                                "No confirmation file yet"
                            )
                        }
                    />
                </div>
            ) : (
                <Text size={200} className={styles.k}>
                    The completion workflow fills this in when the transfer is processed.
                </Text>
            )}
        </section>
    );
}

function AuditTimeline(props: { logs: Row[] }) {
    const styles = useStyles();
    return (
        <section className={styles.card} aria-labelledby="tw-audit">
            <div className={styles.cardHeader}>
                <h3 id="tw-audit" className={styles.cardTitle}>
                    <HistoryRegular /> Audit timeline
                </h3>
                <Text size={200} className={styles.k}>
                    {props.logs.length} event{props.logs.length === 1 ? "" : "s"}
                </Text>
            </div>
            {props.logs.length === 0 ? (
                <EmptyState icon={<HistoryRegular />} title="No audit events yet" />
            ) : (
                <ol className={styles.timeline}>
                    {props.logs.map((l) => {
                        const actorType = num(l.msse_actortype);
                        const icon =
                            actorType === 677310000 ? <BotRegular /> : actorType === 677310002 ? <FlowRegular /> : <PersonRegular />;
                        return (
                            <li key={l.msse_transferauditlogid} className={styles.tlItem}>
                                <span className={styles.tlIcon} aria-hidden="true">
                                    {icon}
                                </span>
                                <div className={styles.tlBody}>
                                    <div className={styles.tlTop}>
                                        <span className={styles.tlName}>{l.msse_name || "Event"}</span>
                                        <span className={styles.tlMeta}>{fmtDate(l.msse_eventon, true)}</span>
                                    </div>
                                    <span className={styles.tlMeta}>
                                        {choiceLabel(l, "msse_actortype", ACTOR_LABELS) || "Actor"}
                                        {l.msse_actor ? ` · ${l.msse_actor}` : ""}
                                    </span>
                                    {l.msse_decision ? <Text size={300}>{l.msse_decision}</Text> : null}
                                </div>
                            </li>
                        );
                    })}
                </ol>
            )}
        </section>
    );
}

// ---------------------------------------------------------------- page
const GeneratedComponent = (props: GeneratedComponentProps) => {
    const { dataApi } = props;
    const dataReady = !!dataApi;
    const styles = useStyles();

    const [{ data, loading, error }, setData] = useState<{ data: WorkbenchData | null; loading: boolean; error: string | null }>(
        () => {
            const cached = winAny[CACHE_KEY] as WorkbenchData | undefined;
            return { data: cached ?? null, loading: !cached, error: null };
        },
    );
    const [filter, setFilter] = useState<FilterKey>("all");
    const [sort, setSort] = useState<SortKey>("priority");
    const [search, setSearch] = useState("");
    const [selectedId, setSelectedId] = useState<string | null>(null);
    const [reloadKey, setReloadKey] = useState(0);

    useEffect(() => {
        if (!dataReady) return;
        let cancelled = false;
        const force = reloadKey > 0;
        if (!force && winAny[CACHE_KEY]) {
            const cached = winAny[CACHE_KEY] as WorkbenchData;
            if (data !== cached || loading) setData({ data: cached, loading: false, error: null });
            return;
        }
        if (force) setData((prev) => ({ ...prev, loading: true, error: null }));
        fetchShared(dataApi, force)
            .then((d) => {
                if (!cancelled) setData({ data: d, loading: false, error: null });
            })
            .catch((e) => {
                console.error("Transfer Workbench: load failed", e);
                if (!cancelled) setData((prev) => ({ ...prev, loading: false, error: "Unable to load transfer requests. Try refresh." }));
            });
        return () => {
            cancelled = true;
        };
        // Readiness + reload key only — never `dataApi` (new reference each render).
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [dataReady, reloadKey]);

    const requests = data?.requests ?? [];

    const kpis = useMemo(() => {
        let open = 0;
        let atRisk = 0;
        let pastTarget = 0;
        let toApprove = 0;
        let retained = 0;
        requests.forEach((r) => {
            const status = num(r.msse_status);
            if (!isClosed(r)) {
                open++;
                if ((businessDaysLeft(r.msse_targetdate) ?? 0) < 0) pastTarget++;
            }
            if (status === STATUS.underRetention && !hasOutcome(r)) atRisk += num(r.msse_transferamount) ?? 0;
            if (num(r.msse_outreachstatus) === OUTREACH_STATUS.pendingApproval) toApprove++;
            retained += num(r.msse_amountretained) ?? 0;
        });
        return { open, atRisk, pastTarget, toApprove, retained };
    }, [requests]);

    const filtered = useMemo(() => {
        const q = search.trim().toLowerCase();
        const visible = requests.filter((r) => {
            if (!matchesFilter(r, filter)) return false;
            if (!q) return true;
            return [r.msse_requestnumber, r.msse_clientnameonform, r.msse_name, r.msse_receivinginstitution, r.msse_accountnumberonform]
                .filter(Boolean)
                .some((s: string) => String(s).toLowerCase().includes(q));
        });
        return visible.sort(compareBy(sort));
    }, [requests, filter, search, sort]);

    const selected = useMemo(() => {
        const inList = filtered.find((r) => r.msse_transferrequestid === selectedId);
        return inList ?? filtered[0] ?? null;
    }, [filtered, selectedId]);

    // Keep the request on screen when saving changes its place in the queue.
    const autoSelectedId = selectedId ? null : (selected?.msse_transferrequestid ?? null);
    useEffect(() => {
        if (autoSelectedId) setSelectedId(autoSelectedId);
    }, [autoSelectedId]);

    const selectedLogs = useMemo(() => {
        if (!selected || !data) return [];
        const id = normId(selected.msse_transferrequestid);
        return data.logs
            .filter((l) => normId(l._msse_transferrequestref_value) === id)
            .sort((a, b) => (toDate(b.msse_eventon)?.getTime() ?? 0) - (toDate(a.msse_eventon)?.getTime() ?? 0));
    }, [selected, data]);

    const account = selected && data ? data.accounts[normId(selected._msse_clientaccountref_value)] : undefined;

    const saveRequest = async (patch: Row) => {
        if (!selected || !data) return;
        const id = selected.msse_transferrequestid as string;
        await (dataApi as any).updateRow("msse_transferrequest", id, patch);
        const updatedRow: Row = { ...selected, ...patch };
        Object.keys(patch).forEach((k) => {
            delete updatedRow[`${k}@OData.Community.Display.V1.FormattedValue`];
        });
        const next: WorkbenchData = {
            ...data,
            requests: data.requests.map((r) => (r.msse_transferrequestid === id ? updatedRow : r)),
        };
        winAny[CACHE_KEY] = next;
        setData({ data: next, loading: false, error: null });
    };

    return (
        <div className={styles.root}>
            <header className={styles.header}>
                <div>
                    <h1 className={styles.title}>Investment account transfers</h1>
                    <Text className={styles.subtitle}>
                        Requests to move client investments from Woodgrove Bank to another financial institution
                    </Text>
                </div>
                <Button
                    icon={loading ? <Spinner size="tiny" /> : <ArrowClockwiseRegular />}
                    onClick={() => setReloadKey((k) => k + 1)}
                    disabled={loading}
                    aria-label="Refresh transfer requests"
                >
                    Refresh
                </Button>
            </header>

            <div className={styles.kpis} role="list" aria-label="Key figures">
                {[
                    { label: "Assets at risk", value: money(kpis.atRisk, true), hint: "Under retention review: the client hasn't decided yet", accent: true },
                    { label: "Assets retained", value: money(kpis.retained, true), hint: "Kept at Woodgrove Bank after a retention review" },
                    { label: "Open requests", value: String(kpis.open), hint: "Not completed or closed" },
                    { label: "Past target date", value: String(kpis.pastTarget), hint: "Open requests past their target date" },
                    { label: "Emails to approve", value: String(kpis.toApprove), hint: "Fix-up emails waiting for an ops analyst" },
                ].map((k) => (
                    <div key={k.label} className={styles.kpi} role="listitem" title={k.hint}>
                        <span className={styles.kpiLabel}>{k.label}</span>
                        <span className={mergeClasses(styles.kpiValue, k.accent ? styles.kpiAccent : undefined)}>
                            {loading && !data ? "…" : k.value}
                        </span>
                    </div>
                ))}
            </div>

            {error ? (
                <div style={{ padding: "0 24px 12px" }}>
                    <MessageBar intent="error">
                        <MessageBarBody>{error}</MessageBarBody>
                    </MessageBar>
                </div>
            ) : null}

            <div className={styles.body}>
                <aside className={styles.queue} aria-label="Transfer request queue">
                    <div className={styles.queueTools}>
                        <Input
                            contentBefore={<SearchRegular />}
                            placeholder="Search number, client, institution"
                            value={search}
                            onChange={(_, d) => setSearch(d.value)}
                            aria-label="Search transfer requests"
                        />
                        <div className={styles.pills} role="group" aria-label="Filter by route">
                            {FILTERS.map((f) => (
                                <button
                                    key={f.key}
                                    type="button"
                                    className={mergeClasses(styles.pill, filter === f.key ? styles.pillActive : undefined)}
                                    aria-pressed={filter === f.key}
                                    onClick={() => setFilter(f.key)}
                                >
                                    {f.label}
                                </button>
                            ))}
                        </div>
                        <div className={styles.sortRow}>
                            <span className={styles.count} aria-live="polite">
                                {filtered.length} of {requests.length} requests
                            </span>
                            <Select
                                size="small"
                                value={sort}
                                onChange={(_, d) => setSort(d.value as SortKey)}
                                aria-label="Sort requests"
                                title={`High priority: past target, due within ${DUE_SOON_DAYS} business days, or ${money(HIGH_VALUE, true)} or more under retention review`}
                            >
                                <option value="priority">Priority first</option>
                                <option value="newest">Newest first</option>
                                <option value="amount">Largest amount first</option>
                            </Select>
                        </div>
                    </div>
                    <div className={styles.list}>
                        {loading && !data ? (
                            <div className={styles.center}>
                                <Spinner label="Loading requests" />
                            </div>
                        ) : filtered.length === 0 ? (
                            <EmptyState
                                icon={<SearchRegular />}
                                title={requests.length ? "No matching requests" : "No transfer requests yet"}
                                text={requests.length ? "Change the filter or search." : "New requests appear here when the intake agent receives a form."}
                            />
                        ) : (
                            filtered.map((r) => (
                                <QueueItem
                                    key={r.msse_transferrequestid}
                                    row={r}
                                    account={data?.accounts[normId(r._msse_clientaccountref_value)]}
                                    selected={selected?.msse_transferrequestid === r.msse_transferrequestid}
                                    onSelect={setSelectedId}
                                />
                            ))
                        )}
                    </div>
                </aside>

                <main className={styles.detail} aria-label="Selected transfer request">
                    {loading && !data ? (
                        <div className={styles.card}>
                            <Spinner label="Loading" />
                        </div>
                    ) : !selected ? (
                        <div className={styles.card}>
                            <EmptyState icon={<DocumentRegular />} title="Select a transfer request" text="Pick a request from the queue to see its details." />
                        </div>
                    ) : (
                        <>
                            <SummaryCard row={selected} account={account} />
                            <ProcessStepper row={selected} stage={stageFor(selected, data?.stages)} />
                            <GoodOrderCard row={selected} />
                            <EvidenceCard row={selected} account={account} minConfidence={data?.minConfidence ?? DEFAULT_MIN_CONFIDENCE} />
                            {isTrue(selected.msse_retentionrequired) ? (
                                <RetentionCard key={`ret-${selected.msse_transferrequestid}`} row={selected} onSave={saveRequest} />
                            ) : null}
                            {num(selected.msse_route) === ROUTE.exceptionOutreach ? (
                                <OutreachCard key={`out-${selected.msse_transferrequestid}`} row={selected} onSave={saveRequest} />
                            ) : null}
                            <CompletionCard row={selected} />
                            <AuditTimeline logs={selectedLogs} />
                        </>
                    )}
                </main>
            </div>
        </div>
    );
};

export default GeneratedComponent;

