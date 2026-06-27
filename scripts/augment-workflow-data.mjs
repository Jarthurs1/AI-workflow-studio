import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { applyPublishedSkillStatuses } from '../data/publishedSkillNames.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dataPath = path.join(__dirname, '..', 'data', 'workflow-data.json');

function skill({
  id,
  name,
  description,
  businessPurpose,
  department,
  category,
  task,
  inputs,
  expectedOutputs,
  prompt,
  owner,
  version = '1.0',
  estimatedTimeSavedMinutes,
  complexity,
  status = 'review',
  tags,
  updatedAt,
}) {
  return {
    id,
    name,
    description,
    businessPurpose,
    purpose: businessPurpose,
    department,
    category,
    task,
    inputs,
    expectedOutputs,
    outputFormat: expectedOutputs,
    prompt,
    owner,
    version,
    estimatedTimeSavedMinutes,
    complexity,
    status,
    tags,
    updatedAt,
  };
}

const additionalSkills = [
  skill({
    id: 'market-sizing-analyzer',
    name: 'Market Sizing Analyzer',
    description: 'Sizes addressable market with TAM, SAM, and SOM for investment decisions.',
    businessPurpose: 'Ground product bets in defensible market sizing for strategy reviews.',
    department: 'Product Strategy',
    category: 'Market Analysis',
    task: 'Market Sizing',
    inputs: ['Product Category', 'Geography', 'Customer Segments', 'Pricing Assumptions'],
    expectedOutputs: 'TAM/SAM/SOM model, assumptions, sensitivity notes, strategic implications.',
    prompt: 'Produce an enterprise-grade market sizing analysis with explicit assumptions and sensitivity ranges.',
    owner: 'Product Strategy Office',
    estimatedTimeSavedMinutes: 85,
    complexity: 'high',
    tags: ['strategy', 'market-sizing', 'finance'],
    updatedAt: '2026-06-14T10:00:00.000Z',
  }),
  skill({
    id: 'product-vision-author',
    name: 'Product Vision Author',
    description: 'Drafts a compelling multi-year product vision aligned to enterprise strategy.',
    businessPurpose: 'Align product orgs and executives on long-range direction.',
    department: 'Product Strategy',
    category: 'Business Planning',
    task: 'Product Vision',
    inputs: ['Product Line', 'Strategic Pillars', 'Customer Jobs', 'Horizon'],
    expectedOutputs: 'Vision narrative, customer outcomes, strategic bets, anti-goals.',
    prompt: 'Author a product vision statement suitable for executive alignment and team cascade.',
    owner: 'Chief Product Officer Office',
    estimatedTimeSavedMinutes: 70,
    complexity: 'medium',
    tags: ['vision', 'strategy'],
    updatedAt: '2026-06-05T09:00:00.000Z',
  }),
  skill({
    id: 'user-persona-creator',
    name: 'User Persona Creator',
    description: 'Builds evidence-backed personas from research and segment data.',
    businessPurpose: 'Standardize persona quality across product discovery teams.',
    department: 'Discovery',
    category: 'Customer Research',
    task: 'User Persona Creation',
    inputs: ['Segment Name', 'Research Insights', 'Jobs To Be Done', 'Pain Points'],
    expectedOutputs: 'Persona profile, goals, frustrations, buying triggers, design implications.',
    prompt: 'Create an enterprise product persona with actionable implications for roadmap and GTM.',
    owner: 'Product Discovery',
    estimatedTimeSavedMinutes: 55,
    complexity: 'medium',
    tags: ['persona', 'discovery'],
    updatedAt: '2026-05-30T14:00:00.000Z',
  }),
  skill({
    id: 'opportunity-assessment',
    name: 'Opportunity Assessment',
    description: 'Evaluates product opportunities with value, feasibility, and risk framing.',
    businessPurpose: 'Prioritize discovery bets before roadmap commitment.',
    department: 'Discovery',
    category: 'Validation',
    task: 'Opportunity Assessment',
    inputs: ['Opportunity Name', 'Customer Evidence', 'Market Signal', 'Effort Estimate'],
    expectedOutputs: 'Opportunity scorecard, recommendation, validation plan, kill criteria.',
    prompt: 'Assess a product opportunity for a portfolio review with clear go/no-go criteria.',
    owner: 'Product Discovery',
    estimatedTimeSavedMinutes: 65,
    complexity: 'medium',
    tags: ['discovery', 'validation'],
    updatedAt: '2026-06-11T11:00:00.000Z',
  }),
  skill({
    id: 'feature-validation-brief',
    name: 'Feature Validation Brief',
    description: 'Structures validation plans for features before engineering commitment.',
    businessPurpose: 'Reduce waste by validating demand and usability early.',
    department: 'Discovery',
    category: 'Validation',
    task: 'Feature Validation',
    inputs: ['Feature Concept', 'Hypothesis', 'Success Metrics', 'Constraints'],
    expectedOutputs: 'Validation plan, experiment design, success criteria, decision timeline.',
    prompt: 'Design a feature validation brief with measurable experiments and decision gates.',
    owner: 'Product Discovery',
    estimatedTimeSavedMinutes: 50,
    complexity: 'medium',
    tags: ['validation', 'experiments'],
    updatedAt: '2026-06-09T16:00:00.000Z',
  }),
  skill({
    id: 'feature-ranking-assistant',
    name: 'Feature Ranking Assistant',
    description: 'Ranks features using weighted criteria and strategic alignment.',
    businessPurpose: 'Accelerate backlog ranking workshops for product councils.',
    department: 'Roadmap Management',
    category: 'Prioritization',
    task: 'Feature Ranking',
    inputs: ['Feature List', 'Ranking Criteria', 'Strategic Themes', 'Capacity'],
    expectedOutputs: 'Ranked backlog, scoring rationale, trade-off notes.',
    prompt: 'Rank features for a product council using weighted criteria and strategic alignment.',
    owner: 'Roadmap Operations',
    estimatedTimeSavedMinutes: 45,
    complexity: 'medium',
    tags: ['prioritization', 'roadmap'],
    updatedAt: '2026-06-07T10:00:00.000Z',
  }),
  skill({
    id: 'dependency-tracking-assistant',
    name: 'Dependency Tracking Assistant',
    description: 'Tracks cross-team dependencies with owners, dates, and escalation paths.',
    businessPurpose: 'Prevent delivery slips from unmanaged dependencies.',
    department: 'Delivery',
    category: 'Execution',
    task: 'Dependency Tracking',
    inputs: ['Program Name', 'Known Dependencies', 'Teams Involved', 'Target Dates'],
    expectedOutputs: 'Dependency register, critical path, escalation recommendations.',
    prompt: 'Build a dependency tracking summary for agile program delivery with escalation guidance.',
    owner: 'Technical Program Management',
    estimatedTimeSavedMinutes: 60,
    complexity: 'medium',
    tags: ['dependencies', 'delivery'],
    updatedAt: '2026-06-13T09:00:00.000Z',
  }),
  skill({
    id: 'stakeholder-map-builder',
    name: 'Stakeholder Map Builder',
    description: 'Maps stakeholders by influence, interest, and engagement strategy.',
    businessPurpose: 'Improve alignment for complex enterprise product initiatives.',
    department: 'Stakeholder Management',
    category: 'Alignment',
    task: 'Stakeholder Map',
    inputs: ['Initiative Name', 'Stakeholder List', 'Org Context', 'Decision Rights'],
    expectedOutputs: 'Stakeholder map, influence matrix, engagement plan.',
    prompt: 'Create a stakeholder map for a major product initiative with engagement recommendations.',
    owner: 'Program Management Office',
    estimatedTimeSavedMinutes: 50,
    complexity: 'low',
    tags: ['stakeholders', 'alignment'],
    updatedAt: '2026-06-04T13:00:00.000Z',
  }),
  skill({
    id: 'go-live-checklist-generator',
    name: 'Go Live Checklist Generator',
    description: 'Produces enterprise go-live checklists across product, ops, and support.',
    businessPurpose: 'Standardize launch readiness for high-impact releases.',
    department: 'Release Management',
    category: 'Release Planning',
    task: 'Go Live Checklist',
    inputs: ['Release Name', 'Scope', 'Environments', 'Support Model'],
    expectedOutputs: 'Go-live checklist, owners, verification steps, comms triggers.',
    prompt: 'Generate a go-live checklist for an enterprise product release with clear owners.',
    owner: 'Release Management',
    estimatedTimeSavedMinutes: 70,
    complexity: 'medium',
    tags: ['release', 'launch'],
    updatedAt: '2026-06-16T08:00:00.000Z',
  }),
  skill({
    id: 'rollback-plan-generator',
    name: 'Rollback Plan Generator',
    description: 'Drafts rollback procedures and decision criteria for production releases.',
    businessPurpose: 'Reduce incident duration during failed deployments.',
    department: 'Release Management',
    category: 'Release Planning',
    task: 'Rollback Plan',
    inputs: ['Release Name', 'Deployment Model', 'Critical Services', 'Rollback Constraints'],
    expectedOutputs: 'Rollback plan, decision criteria, communication steps, validation checks.',
    prompt: 'Create a rollback plan suitable for enterprise production releases.',
    owner: 'Release Management',
    estimatedTimeSavedMinutes: 75,
    complexity: 'high',
    tags: ['release', 'risk'],
    updatedAt: '2026-06-15T10:00:00.000Z',
  }),
  skill({
    id: 'hypercare-plan-generator',
    name: 'Hypercare Plan Generator',
    description: 'Defines hypercare coverage, escalation, and success metrics post-launch.',
    businessPurpose: 'Stabilize launches with structured post-go-live support.',
    department: 'Release Management',
    category: 'Launch',
    task: 'Hypercare Plan',
    inputs: ['Release Name', 'Launch Date', 'Support Teams', 'Critical Journeys'],
    expectedOutputs: 'Hypercare schedule, escalation matrix, monitoring plan, exit criteria.',
    prompt: 'Design a hypercare plan for a major enterprise product launch.',
    owner: 'Release Management',
    estimatedTimeSavedMinutes: 65,
    complexity: 'medium',
    tags: ['launch', 'hypercare'],
    updatedAt: '2026-06-17T11:00:00.000Z',
  }),
  skill({
    id: 'post-launch-review',
    name: 'Post Launch Review',
    description: 'Facilitates structured post-launch reviews with outcomes and actions.',
    businessPurpose: 'Capture launch learnings for continuous product operations improvement.',
    department: 'Release Management',
    category: 'Launch',
    task: 'Post Launch Review',
    inputs: ['Release Name', 'Launch Metrics', 'Incidents', 'Stakeholder Feedback'],
    expectedOutputs: 'Review summary, what went well, gaps, action items, process updates.',
    prompt: 'Facilitate a post-launch review with actionable improvements for future releases.',
    owner: 'Release Management',
    estimatedTimeSavedMinutes: 55,
    complexity: 'medium',
    tags: ['launch', 'retrospective'],
    updatedAt: '2026-06-19T09:00:00.000Z',
  }),
  skill({
    id: 'dependency-dashboard-builder',
    name: 'Dependency Dashboard Builder',
    description: 'Summarizes program dependencies for leadership visibility.',
    businessPurpose: 'Give executives a clear view of cross-program dependency risk.',
    department: 'Program Management',
    category: 'Cross Functional Delivery',
    task: 'Dependency Dashboard',
    inputs: ['Program Portfolio', 'Dependency Data', 'Milestone Dates', 'Risk Threshold'],
    expectedOutputs: 'Dashboard narrative, RAG status, top risks, mitigation actions.',
    prompt: 'Build a dependency dashboard summary for a program governance forum.',
    owner: 'Technical Program Management',
    estimatedTimeSavedMinutes: 80,
    complexity: 'high',
    tags: ['dependencies', 'program'],
    updatedAt: '2026-06-21T15:00:00.000Z',
  }),
  skill({
    id: 'resource-planning-assistant',
    name: 'Resource Planning Assistant',
    description: 'Aligns capacity, skills, and timeline for program delivery.',
    businessPurpose: 'Improve resource allocation across product and engineering teams.',
    department: 'Program Management',
    category: 'Cross Functional Delivery',
    task: 'Resource Planning',
    inputs: ['Program Scope', 'Team Roster', 'Capacity', 'Milestones'],
    expectedOutputs: 'Resource plan, capacity gaps, hiring/contractor needs, timeline risks.',
    prompt: 'Create a resource plan for a cross-functional product program.',
    owner: 'Program Management Office',
    estimatedTimeSavedMinutes: 90,
    complexity: 'high',
    tags: ['resources', 'planning'],
    updatedAt: '2026-06-18T10:00:00.000Z',
  }),
  skill({
    id: 'financial-tracking-summary',
    name: 'Financial Tracking Summary',
    description: 'Summarizes program spend, forecast, and variance for governance.',
    businessPurpose: 'Give program sponsors clear financial visibility.',
    department: 'Program Management',
    category: 'Governance',
    task: 'Financial Tracking',
    inputs: ['Program Name', 'Budget', 'Actuals', 'Forecast', 'Variance Drivers'],
    expectedOutputs: 'Financial summary, variance narrative, forecast outlook, decisions needed.',
    prompt: 'Summarize program financial performance for a governance review.',
    owner: 'Program Finance Partner',
    estimatedTimeSavedMinutes: 70,
    complexity: 'high',
    tags: ['finance', 'governance'],
    updatedAt: '2026-06-22T08:00:00.000Z',
  }),
  skill({
    id: 'risk-register-generator',
    name: 'Risk Register Generator',
    description: 'Maintains a structured PMO risk register with mitigations.',
    businessPurpose: 'Standardize enterprise risk tracking across product portfolios.',
    department: 'PMO & Governance',
    category: 'Controls',
    task: 'Risk Register',
    inputs: ['Portfolio Name', 'Known Risks', 'Impact Scale', 'Mitigation Owners'],
    expectedOutputs: 'Risk register, heat map summary, mitigation plans, escalation triggers.',
    prompt: 'Generate a PMO risk register suitable for portfolio governance.',
    owner: 'PMO',
    estimatedTimeSavedMinutes: 60,
    complexity: 'medium',
    tags: ['risk', 'pmo'],
    updatedAt: '2026-06-10T12:00:00.000Z',
  }),
  skill({
    id: 'issue-register-generator',
    name: 'Issue Register Generator',
    description: 'Tracks active issues with owners, status, and resolution paths.',
    businessPurpose: 'Improve issue resolution velocity across product programs.',
    department: 'PMO & Governance',
    category: 'Controls',
    task: 'Issue Register',
    inputs: ['Program Name', 'Open Issues', 'Severity Scale', 'Resolution Owners'],
    expectedOutputs: 'Issue register, priority queue, resolution plans, escalation notes.',
    prompt: 'Create an issue register for enterprise product program governance.',
    owner: 'PMO',
    estimatedTimeSavedMinutes: 45,
    complexity: 'low',
    tags: ['issues', 'pmo'],
    updatedAt: '2026-06-08T14:00:00.000Z',
  }),
  skill({
    id: 'executive-dashboard-narrative',
    name: 'Executive Dashboard Narrative',
    description: 'Turns product KPIs into executive dashboard commentary.',
    businessPurpose: 'Accelerate leadership reviews with consistent narrative framing.',
    department: 'Executive Reporting',
    category: 'Leadership Reporting',
    task: 'Executive Dashboard',
    inputs: ['Reporting Period', 'KPI Data', 'Strategic Initiatives', 'Anomalies'],
    expectedOutputs: 'Dashboard narrative, KPI callouts, risks, recommended actions.',
    prompt: 'Write executive dashboard commentary for a product operating review.',
    owner: 'Chief of Staff, Product',
    estimatedTimeSavedMinutes: 55,
    complexity: 'medium',
    tags: ['executive', 'dashboard'],
    updatedAt: '2026-06-25T07:00:00.000Z',
  }),
  skill({
    id: 'feature-adoption-analyzer',
    name: 'Feature Adoption Analyzer',
    description: 'Analyzes feature adoption trends and drivers for product decisions.',
    businessPurpose: 'Connect usage data to roadmap and GTM decisions.',
    department: 'Customer Insights',
    category: 'Analytics',
    task: 'Feature Adoption',
    inputs: ['Feature Name', 'Adoption Metrics', 'Cohort Data', 'Release Context'],
    expectedOutputs: 'Adoption summary, segment breakdown, hypotheses, recommended actions.',
    prompt: 'Analyze feature adoption for a product leadership review with actionable insights.',
    owner: 'Customer Insights',
    estimatedTimeSavedMinutes: 60,
    complexity: 'medium',
    tags: ['analytics', 'adoption'],
    updatedAt: '2026-06-23T13:00:00.000Z',
  }),
  skill({
    id: 'capacity-planning-assistant',
    name: 'Capacity Planning Assistant',
    description: 'Plans portfolio capacity against demand and strategic priorities.',
    businessPurpose: 'Balance investment capacity across product portfolio initiatives.',
    department: 'Portfolio Management',
    category: 'Investment Planning',
    task: 'Capacity Planning',
    inputs: ['Planning Horizon', 'Team Capacity', 'Demand Pipeline', 'Strategic Priorities'],
    expectedOutputs: 'Capacity model, allocation scenarios, constraints, recommendations.',
    prompt: 'Build a portfolio capacity plan for an investment planning cycle.',
    owner: 'Portfolio Management Office',
    estimatedTimeSavedMinutes: 85,
    complexity: 'high',
    tags: ['portfolio', 'capacity'],
    updatedAt: '2026-06-26T08:00:00.000Z',
  }),
  skill({
    id: 'program-health-review-assistant',
    name: 'Program Health Review Assistant',
    description: 'Produces program health assessments for governance forums.',
    businessPurpose: 'Standardize program health reviews across the portfolio.',
    department: 'Program Management',
    category: 'Governance',
    task: 'Program Health Review',
    inputs: ['Program Name', 'Milestone Status', 'RAID Summary', 'Stakeholder Sentiment'],
    expectedOutputs: 'Health assessment, RAG rationale, recovery actions, exec talking points.',
    prompt: 'Assess program health for a governance review with clear recovery recommendations.',
    owner: 'Program Management Office',
    estimatedTimeSavedMinutes: 65,
    complexity: 'high',
    tags: ['program', 'health', 'governance'],
    updatedAt: '2026-06-22T14:00:00.000Z',
  }),
  skill({
    id: 'milestone-tracking-assistant',
    name: 'Milestone Tracking Assistant',
    description: 'Tracks program milestones, slippage, and recovery actions.',
    businessPurpose: 'Give program sponsors visibility into milestone health.',
    department: 'Program Management',
    category: 'Governance',
    task: 'Milestone Tracking',
    inputs: ['Program Name', 'Milestone List', 'Current Status', 'Recovery Options'],
    expectedOutputs: 'Milestone tracker, RAG status, slippage analysis, recovery plan.',
    prompt: 'Produce a milestone tracking summary for a program governance review.',
    owner: 'Technical Program Management',
    estimatedTimeSavedMinutes: 50,
    complexity: 'medium',
    tags: ['milestones', 'program'],
    updatedAt: '2026-06-20T10:00:00.000Z',
  }),
  skill({
    name: 'SOP Creation Assistant',
    description: 'Authors standard operating procedures for product operations workflows.',
    businessPurpose: 'Scale consistent process documentation across product ops teams.',
    department: 'Product Operations',
    category: 'Process Improvement',
    task: 'SOP Creation',
    inputs: ['Process Name', 'Current Steps', 'Roles', 'Compliance Requirements'],
    expectedOutputs: 'SOP document, RACI, control points, exception handling.',
    prompt: 'Author an enterprise SOP for a product operations workflow.',
    owner: 'Product Operations',
    estimatedTimeSavedMinutes: 75,
    complexity: 'medium',
    tags: ['sop', 'process'],
    updatedAt: '2026-06-06T10:00:00.000Z',
  }),
];

const additionalRuns = [
  {
    id: 'run-013',
    skillId: 'sop-creation-assistant',
    skillName: 'SOP Creation Assistant',
    department: 'Product Operations',
    user: 'Karen Walsh, Director Product Ops',
    ranAt: '2026-06-19T14:30:00.000Z',
    outputSummary: 'Authored SOP for quarterly business review preparation across global product lines.',
    estimatedTimeSavedMinutes: 75,
    inputs: {},
    output: {},
  },
  {
    id: 'run-014',
    skillId: 'milestone-tracking-assistant',
    skillName: 'Milestone Tracking Assistant',
    department: 'Program Management',
    user: 'Omar Hassan, Senior TPM',
    ranAt: '2026-06-18T11:00:00.000Z',
    outputSummary: 'Milestone status pack for customer data platform Phase 2 delivery.',
    estimatedTimeSavedMinutes: 50,
    inputs: {},
    output: {},
  },
  {
    id: 'run-015',
    skillId: 'executive-status-report',
    skillName: 'Executive Status Report',
    department: 'Stakeholder Management',
    user: 'Victoria Hayes, Group PM',
    ranAt: '2026-06-17T09:30:00.000Z',
    outputSummary: 'Generated Executive Status Report for enterprise AI platform portfolio.',
    estimatedTimeSavedMinutes: 55,
    inputs: {},
    output: {},
  },
];

async function main() {
  const raw = await readFile(dataPath, 'utf8');
  const data = JSON.parse(raw);
  const existingIds = new Set(data.skills.map((item) => item.id));

  for (const item of additionalSkills) {
    if (!existingIds.has(item.id)) {
      data.skills.push(item);
    }
  }

  const cloudSkill = data.skills.find((item) => item.id === 'cloud-migration-assessment');
  if (cloudSkill) {
    cloudSkill.task = 'Tool Evaluation';
    cloudSkill.category = 'Process Improvement';
  }

  const architectureSkill = data.skills.find((item) => item.id === 'architecture-review-summary');
  const riskSkill = data.skills.find((item) => item.id === 'risk-assessment');

  if (riskSkill) {
    riskSkill.department = 'Delivery';
    riskSkill.category = 'Execution';
    riskSkill.task = 'Risk Review';
  }

  const governance = data.departments
    .find((dept) => dept.id === 'program-management')
    ?.categories.find((cat) => cat.id === 'governance');
  if (governance && !governance.tasks.some((task) => task.id === 'architecture-review')) {
    governance.tasks.push({ id: 'architecture-review', name: 'Architecture Review' });
  }
  if (architectureSkill) {
    architectureSkill.task = 'Architecture Review';
    architectureSkill.category = 'Governance';
    architectureSkill.department = 'Program Management';
  }

  const existingRunIds = new Set(data.skillRuns.map((item) => item.id));
  for (const run of additionalRuns) {
    if (!existingRunIds.has(run.id)) {
      data.skillRuns.push(run);
    }
  }

  applyPublishedSkillStatuses(data.skills);

  await writeFile(dataPath, `${JSON.stringify(data, null, 2)}\n`, 'utf8');

  const covered = new Set(data.skills.map((s) => `${s.department}::${s.category}::${s.task}`));
  let tasks = 0;
  let uncovered = 0;
  for (const dept of data.departments) {
    for (const cat of dept.categories) {
      for (const task of cat.tasks) {
        tasks += 1;
        if (!covered.has(`${dept.name}::${cat.name}::${task.name}`)) {
          uncovered += 1;
        }
      }
    }
  }

  console.log(`Skills: ${data.skills.length}, Tasks: ${tasks}, Uncovered: ${uncovered}`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
