import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import path from 'node:path';
import {
  analyzeMessage,
  BackendUnavailableError,
  checkApiHealth,
  fetchModelInfo,
} from '../src/services/detectionService.js';

const TEST_PORT = 8019;
const LIVE_URL = `http://127.0.0.1:${TEST_PORT}`;

async function waitForServer(url, timeoutMs = 15000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(`${url}/api/health`);
      if (res.ok) return;
    } catch {
      // retry until ready
    }
    await new Promise((r) => setTimeout(r, 300));
  }
  throw new Error('Timed out waiting for FastAPI test server');
}

test('detectionService validates input and fails explicitly when backend is unavailable', async () => {
  await assert.rejects(() => analyzeMessage('   '), /Please enter a message/);
  await assert.rejects(() => analyzeMessage('a'.repeat(2005)), /2000-character/);

  globalThis.__TELUGUSHIELD_API_URL__ = 'http://127.0.0.1:8999';
  await assert.rejects(
    () => analyzeMessage('Mee bank account block avuthundi'),
    (err) => err instanceof BackendUnavailableError && err.isBackendUnavailable === true,
  );
});

test('detectionService integrates end-to-end with live FastAPI ML backend', async () => {
  const pyExe = path.resolve('ml-backend/.venv/Scripts/python.exe');
  const server = spawn(
    pyExe,
    ['-m', 'uvicorn', 'app:app', '--app-dir', 'ml-backend', '--host', '127.0.0.1', '--port', String(TEST_PORT)],
    { stdio: 'ignore' },
  );

  try {
    await waitForServer(LIVE_URL);
    globalThis.__TELUGUSHIELD_API_URL__ = LIVE_URL;

    const health = await checkApiHealth();
    assert.equal(health.status, 'ok');
    assert.equal(health.model_loaded, true);

    const info = await fetchModelInfo();
    assert.match(info.model_name, /TF-IDF/);

    const cases = [
      {
        msg: 'Mee bank account block avuthundi. KYC update cheyyandi. OTP share cheyyandi.',
        expectedLang: 'Roman Telugu',
        allowed: ['SCAM'],
      },
      {
        msg: 'మీకు ₹50,000 బహుమతి వచ్చింది. వెంటనే ఈ లింక్ క్లిక్ చేయండి.',
        expectedLang: 'Telugu',
        allowed: ['SCAM'],
      },
      {
        msg: 'Congratulations! మీకు free gift వచ్చింది. Claim cheyyadaniki link click cheyyandi.',
        expectedLang: 'Mixed',
        allowed: ['SCAM', 'SUSPICIOUS'],
      },
      {
        msg: 'Good morning! Have a nice day.',
        expectedLang: 'English',
        allowed: ['SAFE'],
      },
      {
        msg: 'zxqv 99812?',
        expectedLang: 'English',
        allowed: ['UNCERTAIN'],
      },
    ];

    for (const c of cases) {
      const result = await analyzeMessage(c.msg);
      assert.equal(result.isPrediction, true);
      assert.equal(result.detectedLanguage, c.expectedLang);
      assert.ok(c.allowed.includes(result.classification), `Got ${result.classification} for ${c.msg}`);
      assert.equal(typeof result.processingTimeMs, 'number');
      assert.ok(result.explanation.length > 10);
    }
  } finally {
    delete globalThis.__TELUGUSHIELD_API_URL__;
    server.kill();
  }
});
