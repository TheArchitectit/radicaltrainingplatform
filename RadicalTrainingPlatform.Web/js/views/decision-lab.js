import { BaseView } from './BaseView.js';
import { state } from '../core/StateEngine.js';
import { toast } from '../components/Toast.js';
import { progress } from '../core/ProgressStore.js';

/**
 * Decision Lab renderer (SL-0002 / rtp-scenarios-next, REQ-SC-01..06).
 *
 * Declarative, pure-trace renderer for scenarios whose domain (cloud RBAC,
 * HA architecture, OS, security, procedures) has no native PE/PC simulator
 * surface. Like NcaLabView and TicketLabView it owns NO scoring logic: every
 * objective validator is a pure function over (state, action_trace) defined
 * beside the scenario registry.
 *
 * Zero real network calls (REQ-SC-05). Re-answering appends a new
 * `decision-selected` record and validators read the LAST record per step.
 */
function esc(value) {
    return String(value ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

export class DecisionLabView extends BaseView {
    #scenario = null;

    async render(params) {
        const scenario = (params && params.scenario) || null;
        if (!scenario || !scenario.lab) {
            return this.html(`<div class="view"><p>Scenario not found.</p></div>`);
        }
        this.#scenario = scenario;
        return this.#renderLab();
    }

    #renderLab() {
        const s = this.#scenario;
        const lab = s.lab;
        const briefBlock = lab.brief ? `
            <div class="card decision-brief">
                <div class="card-header" style="display:flex;justify-content:space-between;align-items:center;">
                    <span>${esc(lab.briefTitle || 'Scenario Brief')}</span>
                    <button class="study-button secondary" id="decision-brief-open">Open brief</button>
                </div>
                <div class="card-body" id="decision-brief-body" hidden>
                    <p>${esc(lab.brief)}</p>
                </div>
            </div>` : '';

        const steps = (lab.steps || []).map(step => `
            <div class="decision-step" data-step-wrap="${esc(step.id)}">
                <p class="decision-step-prompt">${esc(step.prompt)}</p>
                <div class="decision-options" role="radiogroup" aria-label="${esc(step.id)}">
                    ${(step.options || []).map(opt => `
                        <label class="decision-option">
                            <input type="radio" name="decision-${esc(step.id)}"
                                data-step="${esc(step.id)}" value="${esc(opt.id)}">
                            <span>${esc(opt.label)}</span>
                        </label>`).join('')}
                </div>
            </div>`).join('');

        return this.html(`
            <div class="study-page decision-page">
                <a class="study-back" href="#/pc/scenarios">‹ Back to scenarios</a>
                <h2 class="study-title">${esc(s.title)}</h2>
                <p class="study-sub">Simulated environment — every action here mutates a local simulation only. No real systems are contacted.</p>
                ${briefBlock}
                <div class="card decision-pane">
                    <div class="card-header">${esc(lab.prompt)}</div>
                    <div class="card-body">${steps}</div>
                </div>
                <div class="lesson-actions">
                    <button class="study-button" id="decision-submit">Check my answer</button>
                    <button class="study-button secondary" id="decision-reset">Reset scenario</button>
                </div>
                <div id="decision-evidence"></div>
                <p class="study-disclaimer">${esc(s.disclaimer)}</p>
            </div>`);
    }

    afterRender() {
        if (!this.#scenario) return;

        this.root.querySelector('#decision-brief-open')?.addEventListener('click', async () => {
            const body = this.root.querySelector('#decision-brief-body');
            if (body) body.hidden = false;
            await state.create('action_trace', {
                action: 'decision-brief-opened',
                scenario: this.#scenario.id,
            });
            this.#renderEvidence();
        });

        this.root.querySelectorAll('input[type="radio"][data-step]').forEach(box => {
            box.addEventListener('change', async () => {
                await state.create('action_trace', {
                    action: 'decision-selected',
                    scenario: this.#scenario.id,
                    step: box.dataset.step,
                    choice: box.value,
                });
                this.#renderEvidence();
            });
        });

        this.root.querySelector('#decision-submit')?.addEventListener('click', () => this.#submit());
        this.root.querySelector('#decision-reset')?.addEventListener('click', () => this.#resetScenario());
        this.#renderEvidence();
    }

    async #submit() {
        const s = this.#scenario;
        const trace = state.getAll('action_trace');
        const results = (s.objectives || []).map(obj => {
            try {
                const r = obj.validate(state, trace);
                return { id: obj.id, text: obj.text, passed: r?.passed === true, unmet: r?.unmetConditions || [] };
            } catch (e) {
                return { id: obj.id, text: obj.text, passed: false, unmet: [`validator failed: ${e?.message || e}`] };
            }
        });
        const open = results.filter(r => !r.passed);
        this.#renderEvidence(results);
        if (open.length === 0) {
            toast.success(`${s.title} — scenario complete!`);
            await progress.recordScenario(s.id);
        } else {
            toast.info(`Not complete yet: ${open[0].unmet[0] || 'objectives unmet'}`);
        }
    }

    async #resetScenario() {
        await state.reset();
        const el = await this.#renderLab();
        this.#swap(el);
        this.afterRender({ scenario: this.#scenario });
        toast.info('Scenario reset to seeded state.');
    }

    #renderEvidence(results) {
        const s = this.#scenario;
        const trace = state.getAll('action_trace');
        const rows = (s.objectives || []).map(obj => {
            const r = (results || []).find(x => x.id === obj.id);
            const mark = !r ? '' : (r.passed ? '✓' : '✗');
            const why = r && !r.passed && r.unmet.length ? ` — ${r.unmet.join('; ')}` : '';
            return `<li>${esc(mark)} ${esc(obj.text)}${esc(why)}</li>`;
        }).join('');
        const actions = trace
            .filter(t => t.scenario === s.id)
            .map(t => {
                if (t.action === 'decision-brief-opened') return '<li>opened scenario brief</li>';
                if (t.action === 'decision-selected') return `<li>selected ${esc(t.choice)} for ${esc(t.step)}</li>`;
                return `<li>${esc(t.action)}</li>`;
            }).join('');
        let el = this.root.querySelector('#decision-evidence');
        if (!el) {
            el = document.createElement('div');
            el.id = 'decision-evidence';
            this.root.appendChild(el);
        }
        el.innerHTML = `
            <div class="card decision-evidence">
                <div class="card-header">Evidence</div>
                <div class="card-body">
                    <h3>Objectives</h3>
                    <ul class="decision-objectives">${rows}</ul>
                    <h3>Recorded actions</h3>
                    <ul class="decision-trace">${actions || '<li>(no actions recorded yet)</li>'}</ul>
                </div>
            </div>`;
    }

    #swap(el) {
        const parent = this.root.parentElement;
        if (!parent) return;
        parent.replaceChild(el, this.root);
        this.root = el;
    }
}
