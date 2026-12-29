/**
 * SL-0002 / rtp-scenarios-next — Cloud DecisionLabView scenario fixtures
 * (REQ-SC-01..06).
 *
 * Drives the real validators over the real StateEngine seed:
 *   1. Fresh-seed negativity (REQ-SC-02): every objective fails before actions.
 *   2. Brief-required negativity: correct answers without opening the brief fail.
 *   3. Wrong-choice negativity (REQ-SC-04): localised failure naming the choice.
 *   4. Last-record-wins semantics: wrong -> right passes; right -> wrong fails.
 *   5. Walkthrough positivity (REQ-SC-03): both scenarios reach 100%.
 *   6. Reset restores clean state (REQ-SC-06).
 *   7. REQ-SC-05 simulated-environment label rendered by DecisionLabView.
 *   8. Registry wiring: renderer === 'decision-lab' and expected exam IDs.
 */
import { installDom, makeRunner, assert, assertEqual } from './helpers.mjs';

installDom();
const runner = makeRunner();

const { state } = await import('../../../RadicalTrainingPlatform.Web/js/core/StateEngine.js');
const { SCENARIOS } = await import('../../../RadicalTrainingPlatform.Web/js/views/scenarios.js');
const { DecisionLabView } = await import('../../../RadicalTrainingPlatform.Web/js/views/decision-lab.js');
const { evalScenario, runWalkthrough, traceAdd } = await import('./lib/scenario-walkthroughs.mjs');

const CLOUD_IDS = ['az104-rbac-01', 'aws-saa-ha-01'];
const scenario = (id) => SCENARIOS.find(s => s.id === id);

function evalOne(id, objId) {
    const s = scenario(id);
    const obj = s.objectives.find(o => o.id === objId);
    assert(obj, `${id} has objective ${objId}`);
    const r = obj.validate(state, state.getAll('action_trace'));
    return { passed: r?.passed === true, unmet: r?.unmetConditions || [] };
}

await state.init();

await runner.test('fresh seed: both cloud scenarios fail every objective (REQ-SC-02)', async () => {
    await state.reset();
    for (const id of CLOUD_IDS) {
        const results = evalScenario(scenario(id));
        assertEqual(results.length, 4, `${id} declares 4 objectives`);
        for (const r of results) {
            assert(!r.passed, `${id}/${r.id} must fail from fresh seed`);
            assert(r.unmet.length >= 1, `${id}/${r.id} must explain why it is unmet`);
        }
    }
});

await runner.test('az104-rbac-01: correct choices without opening brief fail', async () => {
    await state.reset();
    await traceAdd({ action: 'decision-selected', scenario: 'az104-rbac-01', step: 'role', choice: 'contributor' });
    await traceAdd({ action: 'decision-selected', scenario: 'az104-rbac-01', step: 'scope', choice: 'resource-group' });
    await traceAdd({ action: 'decision-selected', scenario: 'az104-rbac-01', step: 'identity', choice: 'managed-identity' });
    for (const objId of ['obj-1', 'obj-2', 'obj-3', 'obj-4']) {
        assert(!evalOne('az104-rbac-01', objId).passed, `${objId} must fail when brief is unread`);
    }
});

await runner.test('az104-rbac-01: Owner role fails obj-2 only and names owner', async () => {
    await state.reset();
    await traceAdd({ action: 'decision-brief-opened', scenario: 'az104-rbac-01' });
    await traceAdd({ action: 'decision-selected', scenario: 'az104-rbac-01', step: 'role', choice: 'owner' });
    await traceAdd({ action: 'decision-selected', scenario: 'az104-rbac-01', step: 'scope', choice: 'resource-group' });
    await traceAdd({ action: 'decision-selected', scenario: 'az104-rbac-01', step: 'identity', choice: 'managed-identity' });
    const role = evalOne('az104-rbac-01', 'obj-2');
    assert(!role.passed, 'Owner must fail least-privilege check');
    assert(role.unmet.some(m => m.includes('owner')), `failure names owner: ${role.unmet[0]}`);
    assert(evalOne('az104-rbac-01', 'obj-1').passed, 'obj-1 stays satisfied');
    assert(evalOne('az104-rbac-01', 'obj-3').passed, 'obj-3 stays satisfied');
    assert(evalOne('az104-rbac-01', 'obj-4').passed, 'obj-4 stays satisfied');
});

await runner.test('aws-saa-ha-01: read-replica-only fails obj-3 only and names choice', async () => {
    await state.reset();
    await traceAdd({ action: 'decision-brief-opened', scenario: 'aws-saa-ha-01' });
    await traceAdd({ action: 'decision-selected', scenario: 'aws-saa-ha-01', step: 'compute', choice: 'asg-multi-az' });
    await traceAdd({ action: 'decision-selected', scenario: 'aws-saa-ha-01', step: 'database', choice: 'rds-read-replica-only' });
    await traceAdd({ action: 'decision-selected', scenario: 'aws-saa-ha-01', step: 'decoupling', choice: 'sqs-queue' });
    const db = evalOne('aws-saa-ha-01', 'obj-3');
    assert(!db.passed, 'read replica only must fail automatic AZ failover');
    assert(db.unmet.some(m => m.includes('rds-read-replica-only')), `failure names choice: ${db.unmet[0]}`);
    assert(evalOne('aws-saa-ha-01', 'obj-2').passed, 'obj-2 stays satisfied');
    assert(evalOne('aws-saa-ha-01', 'obj-4').passed, 'obj-4 stays satisfied');
});

await runner.test('last-record-wins in both directions', async () => {
    await state.reset();
    await traceAdd({ action: 'decision-brief-opened', scenario: 'aws-saa-ha-01' });
    await traceAdd({ action: 'decision-selected', scenario: 'aws-saa-ha-01', step: 'compute', choice: 'single-az-large' });
    await traceAdd({ action: 'decision-selected', scenario: 'aws-saa-ha-01', step: 'compute', choice: 'asg-multi-az' });
    assert(evalOne('aws-saa-ha-01', 'obj-2').passed, 'wrong -> right passes');
    await traceAdd({ action: 'decision-selected', scenario: 'aws-saa-ha-01', step: 'compute', choice: 'manual-snapshot' });
    assert(!evalOne('aws-saa-ha-01', 'obj-2').passed, 'right -> wrong fails');
});

await runner.test('both cloud walkthroughs reach 100% (REQ-SC-03)', async () => {
    for (const id of CLOUD_IDS) {
        await state.reset();
        await runWalkthrough(scenario(id));
        const open = evalScenario(scenario(id)).filter(r => !r.passed);
        assertEqual(open.length, 0, `${id} unmet: ${open.map(r => `${r.id}: ${r.unmet.join('; ')}`).join(' | ')}`);
    }
});

await runner.test('reset clears action trace and restores failing state (REQ-SC-06)', async () => {
    await state.reset();
    await runWalkthrough(scenario('az104-rbac-01'));
    await state.reset();
    assertEqual(state.getAll('action_trace').length, 0, 'trace cleared after reset');
    for (const r of evalScenario(scenario('az104-rbac-01'))) {
        assert(!r.passed, `az104-rbac-01/${r.id} must fail again after reset`);
    }
});

await runner.test('DecisionLabView renders the REQ-SC-05 simulated-environment label', async () => {
    await state.reset();
    for (const id of CLOUD_IDS) {
        const el = await new DecisionLabView().render({ scenario: scenario(id) });
        assert(el.textContent.includes('Simulated environment'), `${id} renders simulated-environment label`);
        assert(el.textContent.includes('No real systems are contacted'), `${id} states no real systems contacted`);
    }
});

await runner.test('cloud scenarios are registered with decision-lab renderer', async () => {
    assertEqual(scenario('az104-rbac-01').exam, 'AZ-104');
    assertEqual(scenario('aws-saa-ha-01').exam, 'AWS-SAA');
    for (const id of CLOUD_IDS) {
        const s = scenario(id);
        assertEqual(s.renderer, 'decision-lab', `${id} uses decision-lab`);
        assert(s.lab && Array.isArray(s.lab.steps) && s.lab.steps.length === 3, `${id} has 3 decision steps`);
    }
});

process.exit(runner.done('cloud-scenarios'));
