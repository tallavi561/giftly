// Hook for cloud sessions (UserPromptSubmit and Stop, in .claude/settings.json). Tells the board, without a model, whether the
// session works or rests and what it asks the owner. Each session keeps one comment on one issue up to date.
// Usage: node status/report.mjs <owner/repository> <issue> [--state-only]   (--state-only: for a public repository,
// where the name of the session and its question must not appear)
// It never fails or holds up a session: any problem only means that the board is not updated.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const [REPO, ISSUE] = process.argv.slice(2), stateOnly = process.argv.includes('--state-only');
const session = process.env.CLAUDE_CODE_REMOTE_SESSION_ID?.replace(/^cse_/, 'session_') ?? '';
const test = process.argv.includes('--print'); // shows what would be written, writes nothing

const gh = (args, input) => JSON.parse(execFileSync('gh', ['api', ...args], { input, encoding: 'utf8', timeout: 8000, stdio: ['pipe', 'pipe', 'ignore'] }));
const short = (text, max) => typeof text === 'string' && text.trim() ? text.trim().replace(/\s+/g, ' ').slice(0, max) : undefined;

/** The end of the session's own record: its title, and the wrap-up of the last turn if it made one. */
function lastTurn(file) {
  const size = fs.statSync(file).size, from = Math.max(0, size - 3_000_000), buffer = Buffer.alloc(size - from), fd = fs.openSync(file);
  fs.readSync(fd, buffer, 0, buffer.length, from); fs.closeSync(fd);
  let title, wrap, text;
  for (const line of buffer.toString('utf8').split('\n')) {
    let row; try { row = JSON.parse(line); } catch { continue; } // the first line is usually cut
    if (row.type === 'custom-title') title = row.customTitle;
    if (row.isSidechain) continue;
    const content = row.message?.content, blocks = Array.isArray(content) ? content : [];
    if (row.type === 'user' && !row.isMeta && (typeof content === 'string' || blocks.some(b => b.type === 'text'))) wrap = text = undefined;
    if (row.type === 'assistant') for (const b of blocks) {
      if (b.type === 'text') text = b.text;
      if (b.type === 'tool_use' && /(^|_)(WrapUp|wrap_up)$/.test(b.name)) wrap = b.input;
    }
  }
  return { title, wrap, text };
}

try {
  if (!test && (process.env.CLAUDE_CODE_REMOTE !== 'true' || !/^session_\w+$/.test(session))) process.exit(0);
  const hook = JSON.parse(fs.readFileSync(0, 'utf8') || '{}');
  const { title, wrap, text } = hook.transcript_path ? lastTurn(hook.transcript_path) : {};
  const now = { id: session, title: short(title, 120), at: new Date().toISOString() };
  if (hook.hook_event_name === 'UserPromptSubmit') now.state = 'working';
  else {
    // Without a wrap-up, a message that ends with a question is what the session waits for.
    const ask = wrap ? wrap.ask : (hook.last_assistant_message ?? text ?? '').trim().split('\n').pop().match(/[^.!?]*\?\W*$/)?.[0];
    now.ask = short(ask, 200);
    now.context = now.ask && short(wrap?.recap, 400);
    now.state = now.ask ? 'needs_input' : 'idle';
  }
  if (stateOnly) delete now.title, delete now.ask, delete now.context;
  const body = '```json\n' + JSON.stringify(now) + '\n```';
  if (test) { console.log(body); process.exit(0); }

  const known = path.join(os.tmpdir(), `board-${session}`);
  let comment = fs.existsSync(known) ? fs.readFileSync(known, 'utf8') : '';
  if (!comment) for (let page = 1; page < 20 && !comment; page++) {
    const list = gh([`repos/${REPO}/issues/${ISSUE}/comments?per_page=100&page=${page}`]);
    comment = String(list.find(c => c.user.login === REPO.split('/')[0] && c.body.includes(`"id":"${session}"`))?.id ?? '');
    if (list.length < 100) break;
  }
  const send = (method, url) => gh(['-X', method, url, '--input', '-'], JSON.stringify({ body }));
  const saved = comment ? send('PATCH', `repos/${REPO}/issues/comments/${comment}`) : send('POST', `repos/${REPO}/issues/${ISSUE}/comments`);
  fs.writeFileSync(known, String(saved.id));
} catch { /* the board only misses an update */ }
process.exit(0);
