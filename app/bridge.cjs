// MCP server (stdio, one JSON message per line) that Perplexity Portable Computer starts.
// It passes turns between the local model and server.cjs. Only protocol messages may go to stdout.
'use strict';
const http = require('http'), readline = require('readline');
const { port } = require('./port.cjs');     // read for every request, so a new number works without changing the MCP settings
const calls = new Map();
const out = m => process.stdout.write(JSON.stringify({ jsonrpc: '2.0', ...m }) + '\n');

// http.request has no time limit of its own, so a long wait is only cut by the app.
function post(url, body, onReq) {
  return new Promise((resolve, reject) => {
    const data = Buffer.from(JSON.stringify(body || {}));
    const r = http.request({ host: '127.0.0.1', port: port(), path: url, method: 'POST', agent: false,
      headers: { 'Content-Type': 'application/json', 'Content-Length': data.length } }, res => {
      let t = ''; res.setEncoding('utf8');
      res.on('data', d => t += d);
      res.on('end', () => { try { resolve(JSON.parse(t)); } catch (e) { reject(e); } });
      res.on('error', reject);
    });
    r.on('error', reject);
    if (onReq) onReq(r);
    r.end(data);
  });
}

const PANEL = ['odysseus', 'penelope', 'telemachus', 'athena', 'circe', 'calypso', 'polyphemus', 'scylla'];
const names = d => ({ type: 'array', items: { type: 'string', enum: PANEL }, description: d });
const TOOLS = [
  { name: 'wait_for_turn',
    description: 'Waits until the show needs lines, then returns the turn. This can take many minutes; that is normal. If it ends or times out without a turn, call it again and do not ask for help. Use it to begin, or whenever you are told to.',
    inputSchema: { type: 'object', properties: {}, additionalProperties: false },
    annotations: { title: 'Wait for a turn', readOnlyHint: true, openWorldHint: false } },
  { name: 'send_lines',
    description: 'Performs the lines you wrote on the call. Then it waits and returns the next turn, which can take many minutes. Answer that turn with send_lines again.',
    inputSchema: { type: 'object', additionalProperties: false, required: ['turn', 'lines', 'likes', 'dislikes', 'offended'],
      properties: {
        turn: { type: 'integer', description: 'The turn number' },
        lines: { type: 'array', description: 'The spoken lines, in order', items: { type: 'object', additionalProperties: false, required: ['who', 'to', 'text', 'pose', 'interrupts'],
          properties: {
            who: { type: 'string', enum: [...PANEL, 'homer'] },
            to: { type: 'string', enum: [...PANEL, 'homer', 'guest', 'everyone'], description: 'Who this line is spoken to: the person that "you" means in it. guest is the human on the call' },
            about: { type: 'string', description: 'Always fill this in before text. Everybody this line judges, and what it says of each, in a few words. Example: "Hector: brave; Paris: useless". It is not spoken' },
            text: { type: 'string', description: 'Only the words spoken aloud' },
            pose: { type: 'string', enum: ['talk', 'point', 'wonder', 'signature'], description: 'talk: normal. point: accusing or lecturing. wonder: doubtful. signature: the big moment, at most one per turn' },
            interrupts: { type: 'boolean', description: 'true if this line cuts off the one before it' } } } },
        likes: names('Who now likes the guest MORE because of what the guest just said'),
        dislikes: names('Who now likes the guest LESS because of what the guest just said'),
        offended: names('Panelists who were insulted in this turn, by anyone') } },
    annotations: { title: 'Perform the lines', readOnlyHint: false, destructiveHint: false, openWorldHint: false } },
];

async function call(id, params) {
  const args = params.arguments || {}, state = { cancelled: false, req: null };
  calls.set(id, state);
  let text, isError = false, ticker;
  const token = params._meta && params._meta.progressToken;
  if (token !== undefined) {
    let n = 0;
    ticker = setInterval(() => out({ method: 'notifications/progress', params: { progressToken: token, progress: ++n, message: 'Waiting for the next turn' } }), 10000);
  }
  try {
    let head = '';
    if (params.name === 'send_lines') {
      const r = await post('/api/lines', args);
      if (!r.ok) head = r.error + '\n\n';
    } else if (params.name !== 'wait_for_turn') throw Error('unknown');
    const r = state.cancelled ? {} : await post('/api/wait', { fresh: params.name === 'wait_for_turn' }, q => { state.req = q; if (state.cancelled) q.destroy(); });
    text = head + (r.kind === 'turn' ? r.text
      : r.kind === 'replaced' ? 'Another chat has taken over the show. Stop here and end your turn.'
      : 'On hold. Call wait_for_turn again. Write nothing.');
  } catch (e) {
    isError = true;
    text = e.message === 'unknown' ? 'Unknown tool.'
      : e.code === 'ECONNREFUSED' ? 'Ithaca Calling is not running. Tell the user to run "Start Ithaca Calling.bat", then stop.'
      : 'The wait was interrupted. Call wait_for_turn again.';
  }
  clearInterval(ticker);
  calls.delete(id);
  if (!state.cancelled) out({ id, result: { content: [{ type: 'text', text }], isError } });
}

function handle(m) {
  const p = m.params || {};
  if (m.method === 'initialize') {
    out({ id: m.id, result: { protocolVersion: p.protocolVersion || '2025-06-18', capabilities: { tools: {} }, serverInfo: { name: 'ithaca-calling', version: '1.0.0' } } });
    post('/api/hello').catch(() => {});
  } else if (m.method === 'tools/list') out({ id: m.id, result: { tools: TOOLS } });
  else if (m.method === 'tools/call') call(m.id, p);
  else if (m.method === 'ping') out({ id: m.id, result: {} });
  else if (m.method === 'notifications/cancelled') {
    const c = calls.get(p.requestId);
    if (c) { c.cancelled = true; if (c.req) c.req.destroy(); }
  } else if (m.id !== undefined && m.method) out({ id: m.id, error: { code: -32601, message: 'Method not found' } });
}
const rl = readline.createInterface({ input: process.stdin });
rl.on('line', l => {
  if (!l.trim()) return;
  let m; try { m = JSON.parse(l); } catch { return out({ id: null, error: { code: -32700, message: 'Parse error' } }); }
  handle(m);
});
rl.on('close', () => process.exit(0));

