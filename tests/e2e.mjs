/**
 * NEXUS-VERSE // Test E2E: los 10 universos cargan sin errores ni peticiones fallidas.
 * Uso: npm run test:e2e  (necesita `npx playwright install chromium`)
 */
import { spawn } from 'node:child_process';
import { chromium } from 'playwright';
import { WORLDS } from '../src/world-registry.js';

const WORLD_IDS = WORLDS.map(w => w.id);

const PORT = process.env.NEXUS_TEST_PORT || '8129';
const BASE = `http://127.0.0.1:${PORT}`;

function sleep(ms) { return new Promise(resolve => setTimeout(resolve, ms)); }

async function waitForHealth(timeoutMs = 15000) {
    const start = Date.now();
    while (Date.now() - start < timeoutMs) {
        try {
            const res = await fetch(BASE + '/health');
            if (res.ok) return true;
        } catch (e) { /* servidor arrancando */ }
        await sleep(200);
    }
    return false;
}

const server = spawn('python', ['server.py'], {
    cwd: process.cwd(),
    env: { ...process.env, PORT },
    stdio: 'ignore'
});

let browser;
try {
    if (!await waitForHealth()) throw new Error('El servidor no respondió en /health');

    browser = await chromium.launch({ headless: true });
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    const errors = [];
    const failedRequests = [];
    page.on('pageerror', error => errors.push(String(error)));
    page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text()); });
    page.on('requestfailed', req => failedRequests.push(req.url() + ' :: ' + (req.failure()?.errorText || '')));
    page.on('response', res => { if (res.status() >= 400) failedRequests.push(res.url() + ' :: HTTP ' + res.status()); });

    await page.goto(BASE + '/index.html', { waitUntil: 'load' });
    await page.waitForFunction(() => window.NEXUS && window.NEXUS.status.ready, null, { timeout: 20000 });

    const results = [];
    for (const id of WORLD_IDS) {
        await page.evaluate(worldId => window.NEXUS.loadWorld(worldId), id);
        await page.waitForFunction(
            worldId => window.NEXUS.status.ready && window.NEXUS.status.activeId === worldId,
            id,
            { timeout: 25000 }
        );
        const state = await page.evaluate(() => window.NEXUS.status);
        results.push({ id, ready: state.ready, activeId: state.activeId, objects: state.objects });
        console.log(`  mundo ${id}: OK (objetos=${state.objects})`);
    }

    const systems = await page.evaluate(() => ({
        portalActive: window.NEXUS.portal.active,
        portalTarget: window.NEXUS.portal.targetId,
        mission: window.NEXUS.missions.currentId,
        replayFrames: window.NEXUS.replay.getInfo().frames,
        tutorialPanel: !!document.getElementById('nexus-tutorial'),
        grade: !!window.NEXUS.engine.postProcessing.currentGrade,
        interactableNodes: window.NEXUS.interactions.getInfo().nodes,
        missionTotal: window.NEXUS.missions.getSummary().total
    }));
    if (!systems.portalActive || systems.portalTarget !== 1 || systems.mission !== WORLD_IDS[WORLD_IDS.length - 1] ||
        systems.replayFrames < 100 || !systems.tutorialPanel || !systems.grade ||
        systems.interactableNodes < 5 || systems.missionTotal !== WORLD_IDS.length) {
        throw new Error('Sistemas adicionales no activos: ' + JSON.stringify(systems));
    }

    const diagnostics = await page.evaluate(() => window.NEXUS.engine.diagnostics?.exportReport?.());
    await page.keyboard.press('F3');
    const diagVisible = await page.evaluate(() => document.getElementById('nexus-diagnostics')?.classList.contains('visible'));

    if (errors.length) throw new Error('Errores de consola: ' + errors.join(' | '));
    if (failedRequests.length) throw new Error('Peticiones fallidas: ' + failedRequests.join(' | '));
    if (!diagnostics || !diagVisible) throw new Error('Diagnostics no disponible');

    console.log(`NEXUS E2E OK: ${results.length}/${results.length} universos, 0 errores, ${results.reduce((a, r) => a + r.objects, 0)} objetos totales`);
} finally {
    if (browser) await browser.close();
    server.kill('SIGTERM');
}
