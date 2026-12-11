import { supportRemediationDiagram } from "./diagrams/support-remediation";
import { supportTriageDiagram } from "./diagrams/support-triage";
import type { DiagramDefinition } from "./diagrams/types";

/** A headline number. When `from` is set, the tile reads "<from> to <value>". */
export type SupportMetric = {
  from?: string;
  value: string;
  caption: string;
};

/** One stage of the support loop. `icon` picks a line icon in the component. */
export type SupportStep = {
  title: string;
  text: string;
  icon: "detect" | "triage" | "resolve" | "prevent";
};

export type SupportCase = {
  /** Used for anchors and React keys. */
  id: string;
  title: string;
  company: string;
  problem: string;
  /** Shown behind the card's "Read more" toggle. */
  actions: string;
  result: string;
  tags: string[];
  /** Optional small diagram shown with "What I did". */
  diagram?: DiagramDefinition;
};

export type ToolGroup = {
  label: string;
  tools: string[];
};

export const support = {
  label: "AWS Production Support, L1/L2",
  intro:
    "Production support engineer with hands-on experience keeping customer-facing systems on AWS reliable, from monitoring and alerting to root cause analysis and automated remediation.",

  metrics: [
    { from: "4 h", value: "under 45 min", caption: "Downtime cut at ParkEngage, across 15+ parking sites" },
    {
      from: "25 min",
      value: "under 3",
      caption: "Diagnosis time for 85% of alerts, with Python and Splunk triage automation",
    },
    { value: "30%", caption: "Incidents resolved automatically through controlled remediation on Kubernetes" },
    { value: "10+", caption: "Product improvements delivered with engineering and 12+ enterprise clients" },
  ] satisfies SupportMetric[],

  steps: [
    { title: "Detect", text: "CloudWatch alarms, heartbeat monitoring, Grafana and Splunk dashboards", icon: "detect" },
    { title: "Triage", text: "Automated log analysis, traces, runbooks", icon: "triage" },
    { title: "Resolve", text: "L1/L2 fixes, escalation through ServiceNow and Jira", icon: "resolve" },
    { title: "Prevent", text: "RCAs, runbook updates, alarm tuning, automation", icon: "prevent" },
  ] satisfies SupportStep[],

  cases: [
    {
      id: "gate-failures",
      title: "Rush-hour gate failures",
      company: "ParkEngage",
      problem: "Exit gates at one site started failing during Friday peak traffic.",
      actions:
        "A CloudWatch alarm paged on-call; Grafana isolated it to one site; traces and logs showed the database connection pool was exhausted. Applied the runbook fix, then escalated the underlying connection leak to engineering and added an alarm on active DB connections.",
      result: "Service restored in about 12 minutes; issue prevented from recurring across clients.",
      tags: ["CloudWatch", "Grafana", "OpenTelemetry", "RDS", "ServiceNow", "Jira"],
    },
    {
      id: "incident-triage",
      title: "Automated incident triage",
      company: "ParkEngage",
      problem: "Each alert took about 25 minutes of manual log digging.",
      actions:
        "Built a Python script that runs when an alert fires, pulls recent errors through the Splunk API, matches them against known issue patterns, and writes the likely cause and runbook link on the ServiceNow ticket.",
      result: "Diagnosis under 3 minutes for 85% of alerts.",
      tags: ["Python", "Splunk", "ServiceNow"],
      diagram: supportTriageDiagram,
    },
    {
      id: "self-healing",
      title: "Self-healing remediation",
      company: "ParkEngage",
      problem: "Many incidents were repeat issues with a known fix.",
      actions:
        "Built a remediation service (Docker, Kubernetes) that applies playbook fixes like rolling restarts, verifies recovery, and hands off to a person if needed. Used Terraform to provision alarms, SNS and least-privilege IAM, plus drift checks that restore deleted alarms.",
      result: "30% of operational incidents resolved without manual work.",
      tags: ["Docker", "Kubernetes", "Terraform", "CloudWatch", "SNS"],
      diagram: supportRemediationDiagram,
    },
    {
      id: "batch-recovery",
      title: "Batch pipeline recovery",
      company: "Accrete AI",
      problem: "Nightly Airflow pipelines processing 3M+ records occasionally failed.",
      actions:
        "Investigated with Airflow logs, Linux commands, CloudWatch and SQL; fixed issues like schema changes and out-of-memory failures and reran from the failed step.",
      result: "Pipelines recovered before business hours with no bad data reaching production.",
      tags: ["Airflow", "Python", "AWS EC2", "S3", "SQL", "Linux"],
    },
  ] satisfies SupportCase[],

  tools: [
    { label: "AWS", tools: ["EC2", "S3", "CloudWatch", "EKS", "SNS", "IAM"] },
    { label: "Monitoring and logs", tools: ["Splunk", "Grafana", "Prometheus", "OpenTelemetry"] },
    { label: "Incident management", tools: ["ServiceNow", "Jira"] },
    {
      label: "Automation and DevOps",
      tools: ["Python", "SQL", "Linux", "Terraform", "Docker", "Kubernetes", "GitLab", "Jenkins", "Airflow"],
    },
  ] satisfies ToolGroup[],
};
