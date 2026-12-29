/**
 * Cloud architecture and governance decision scenarios (SL-0002 / rtp-scenarios-next).
 *
 * First vertical slice covering the two exams that previously had zero
 * scenarios (AZ-104, AWS-SAA). Runs in DecisionLabView; validators are pure
 * over (state, action_trace) and read the LAST decision per step.
 */
import { DISCLAIMER, met, unmet } from './scenarios-shared.js';

function lastDecisionFor(trace, scenarioId, stepId) {
    const recs = (trace || []).filter(t =>
        t.action === 'decision-selected'
        && t.scenario === scenarioId
        && t.step === stepId);
    return recs.length ? recs[recs.length - 1].choice : null;
}

function briefOpened(trace, scenarioId) {
    return (trace || []).some(t =>
        t.action === 'decision-brief-opened' && t.scenario === scenarioId);
}

function decisionObjective(scenarioId, stepId, expected, wrongMsg, missingMsg, requireBrief = false) {
    return (s, t) => {
        if (requireBrief && !briefOpened(t, scenarioId)) {
            return unmet('scenario brief has not been opened — inspect the requirements before answering');
        }
        const got = lastDecisionFor(t, scenarioId, stepId);
        if (got === expected) return met();
        return unmet(got ? wrongMsg(got) : missingMsg);
    };
}

export const AZ104_RBAC_LAB = {
    briefTitle: 'Access Request — Payments Team',
    brief: 'The payments engineering team needs to deploy and manage multiple services inside resource group '
        + 'rg-payments-prod only. They must NOT grant access to other users or modify resources outside '
        + 'rg-payments-prod. Their CI pipeline deploys automatically without storing a long-lived user password.',
    prompt: 'Review the brief, then select the least-privilege role, scope, and deployment identity.',
    steps: [
        {
            id: 'role',
            prompt: 'Which built-in role meets the access requirement with least privilege?',
            options: [
                { id: 'owner', label: 'Owner' },
                { id: 'contributor', label: 'Contributor' },
                { id: 'reader', label: 'Reader' },
                { id: 'user-access-admin', label: 'User Access Administrator' },
            ],
        },
        {
            id: 'scope',
            prompt: 'At which narrowest scope should that role assignment be applied?',
            options: [
                { id: 'management-group', label: 'Management group' },
                { id: 'subscription', label: 'Subscription' },
                { id: 'resource-group', label: 'Resource group (rg-payments-prod)' },
                { id: 'tenant-root', label: 'Tenant root group' },
            ],
        },
        {
            id: 'identity',
            prompt: 'Which identity should the automated CI pipeline use?',
            options: [
                { id: 'managed-identity', label: 'Managed identity with scoped RBAC' },
                { id: 'shared-admin-account', label: 'Shared team admin account with static password' },
                { id: 'personal-account', label: 'Lead engineer personal account' },
            ],
        },
    ],
};

export const AWS_SAA_HA_LAB = {
    briefTitle: 'Workload Brief — Customer Order Portal',
    brief: 'A customer order portal has stateless web servers, a relational database requiring automatic '
        + 'failover across Availability Zones with no public IP exposure, and asynchronous order processing '
        + 'that must survive traffic spikes without dropping requests.',
    prompt: 'Review the brief, then choose the compute, database, and decoupling design.',
    steps: [
        {
            id: 'compute',
            prompt: 'Which compute layout provides high availability for the stateless web tier?',
            options: [
                { id: 'single-az-large', label: 'Single large EC2 instance in one Availability Zone' },
                { id: 'asg-multi-az', label: 'Auto Scaling group spanning multiple Availability Zones behind a load balancer' },
                { id: 'manual-snapshot', label: 'One EC2 instance restored manually from daily snapshots' },
            ],
        },
        {
            id: 'database',
            prompt: 'Which database deployment provides automatic AZ failover without public exposure?',
            options: [
                { id: 'rds-public-single', label: 'Single-AZ RDS instance in a public subnet' },
                { id: 'rds-read-replica-only', label: 'Single-AZ RDS instance with one asynchronous read replica' },
                { id: 'rds-multi-az-private', label: 'Multi-AZ RDS DB instance in private subnets' },
            ],
        },
        {
            id: 'decoupling',
            prompt: 'Which pattern buffers bursty order processing between web and worker tiers?',
            options: [
                { id: 'direct-sync-loop', label: 'Synchronous direct HTTP calls from web to a single worker' },
                { id: 'sqs-queue', label: 'Managed message queue (SQS) decoupling web and worker tiers' },
                { id: 'shared-local-disk', label: 'Temp files written to one web server local disk' },
            ],
        },
    ],
};

export const CLOUD_SCENARIOS = [
    {
        id: 'az104-rbac-01',
        exam: 'AZ-104',
        title: 'Least-Privilege RBAC and Scope',
        fixtureSeed: 104202612,
        difficulty: 'Beginner',
        time: '10 min',
        description: 'Inspect an access request and pick the least-privilege Azure RBAC role, scope, and pipeline identity.',
        renderer: 'decision-lab',
        lab: AZ104_RBAC_LAB,
        objectives: [
            {
                id: 'obj-1',
                text: 'Open the access request brief before deciding',
                validate: (s, t) => briefOpened(t, 'az104-rbac-01')
                    ? met()
                    : unmet('the access request brief has not been opened'),
            },
            {
                id: 'obj-2',
                text: 'Assign the Contributor role (not Owner or Reader)',
                validate: decisionObjective(
                    'az104-rbac-01', 'role', 'contributor',
                    got => `role ${got} does not match least-privilege management without RBAC grant rights`,
                    'no role has been selected',
                    true,
                ),
            },
            {
                id: 'obj-3',
                text: 'Scope the assignment to rg-payments-prod only',
                validate: decisionObjective(
                    'az104-rbac-01', 'scope', 'resource-group',
                    got => `scope ${got} is broader than the single resource group requested`,
                    'no scope has been selected',
                    true,
                ),
            },
            {
                id: 'obj-4',
                text: 'Use a managed identity for automated CI deployments',
                validate: decisionObjective(
                    'az104-rbac-01', 'identity', 'managed-identity',
                    got => `identity ${got} relies on a static or human credential instead of a managed identity`,
                    'no deployment identity has been selected',
                    true,
                ),
            },
        ],
        hints: [
            'Contributor manages resources without assigning roles to others.',
            'Assign at the narrowest scope that covers all target resources — here rg-payments-prod.',
        ],
        disclaimer: DISCLAIMER,
    },
    {
        id: 'aws-saa-ha-01',
        exam: 'AWS-SAA',
        title: 'Multi-AZ High Availability Design',
        fixtureSeed: 503202612,
        difficulty: 'Beginner',
        time: '10 min',
        description: 'Review workload requirements and choose resilient compute, private Multi-AZ database, and async decoupling.',
        renderer: 'decision-lab',
        lab: AWS_SAA_HA_LAB,
        objectives: [
            {
                id: 'obj-1',
                text: 'Open the workload brief before designing',
                validate: (s, t) => briefOpened(t, 'aws-saa-ha-01')
                    ? met()
                    : unmet('the workload brief has not been opened'),
            },
            {
                id: 'obj-2',
                text: 'Place stateless web servers in a multi-AZ Auto Scaling group',
                validate: decisionObjective(
                    'aws-saa-ha-01', 'compute', 'asg-multi-az',
                    got => `compute option ${got} leaves a single-AZ failure point`,
                    'no compute layout has been selected',
                    true,
                ),
            },
            {
                id: 'obj-3',
                text: 'Use a Multi-AZ RDS instance in private subnets',
                validate: decisionObjective(
                    'aws-saa-ha-01', 'database', 'rds-multi-az-private',
                    got => `database option ${got} does not provide private automatic AZ failover`,
                    'no database topology has been selected',
                    true,
                ),
            },
            {
                id: 'obj-4',
                text: 'Decouple bursty order processing with SQS',
                validate: decisionObjective(
                    'aws-saa-ha-01', 'decoupling', 'sqs-queue',
                    got => `decoupling option ${got} does not buffer asynchronous traffic spikes`,
                    'no decoupling pattern has been selected',
                    true,
                ),
            },
        ],
        hints: [
            'Read replicas scale reads; Multi-AZ standby handles automatic failover.',
            'Queue-based decoupling absorbs bursts between stateless web and worker tiers.',
        ],
        disclaimer: DISCLAIMER,
    },
];
