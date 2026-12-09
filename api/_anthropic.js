// Shared helper for calling the Anthropic Messages API from Vercel functions.
// Files whose names start with "_" are not exposed as routes by Vercel.
//
// Environment variables (set them in Vercel › Project › Settings › Environment Variables):
//   ANTHROPIC_API_KEY        required
//   ANTHROPIC_MODEL          optional, model for draft analysis (default claude-sonnet-5-5)
//   ANTHROPIC_CHECK_MODEL    optional, model for checking practice answers (default claude-haiku-5-5)

'use strict';

var API_URL = 'https://api.anthropic.com/v1/messages';
// Draft analysis needs careful judgement (exact quotes, no rewriting, no
// invented problems), so it uses Sonnet. Checking a short practice answer is
// a simpler task, so it uses the faster, cheaper Haiku.
var MODELS = {
  analyse: function () { return process.env.ANTHROPIC_MODEL || 'claude-sonnet-5-5'; },
  check: function () { return process.env.ANTHROPIC_CHECK_MODEL || 'claude-haiku-5-5'; }
};

function readBody(req) {
  if (req.body && typeof req.body === 'object') return Promise.resolve(req.body);
  if (typeof req.body === 'string') {
    try { return Promise.resolve(JSON.parse(req.body)); } catch (e) { return Promise.resolve(null); }
  }
  return new Promise(function (resolve) {
    var data = '';
    req.on('data', function (c) { data += c; if (data.length > 200000) req.destroy(); });
    req.on('end', function () { try { resolve(JSON.parse(data)); } catch (e) { resolve(null); } });
    req.on('error', function () { resolve(null); });
  });
}

function send(res, status, obj) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(obj));
}

// Calls Claude and forces it to answer through one tool, so the reply is
// always structured JSON matching `schema`.
async function callTool(opts) {
  var key = process.env.ANTHROPIC_API_KEY;
  if (!key) {
    var e = new Error('ANTHROPIC_API_KEY is not set');
    e.code = 'not_configured';
    throw e;
  }
  var resp = await fetch(API_URL, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-api-key': key,
      'anthropic-version': '2023-06-01'
    },
    body: JSON.stringify({
      model: (MODELS[opts.task] || MODELS.analyse)(),
      max_tokens: opts.maxTokens || 8000,
      // Some models don't allow a forced tool_choice, so the tool is offered
      // with "auto" and the instructions require it. parseReply() below also
      // accepts plain JSON text as a fallback.
      system: opts.system + '\n\nAlways give your answer by calling the ' + opts.toolName + ' tool exactly once. Do not reply in prose.',
      tools: [{ name: opts.toolName, description: opts.toolDescription, input_schema: opts.schema }],
      tool_choice: { type: 'auto' },
      messages: [{ role: 'user', content: opts.user }]
    })
  });
  if (!resp.ok) {
    var text = await resp.text().catch(function () { return ''; });
    var err = new Error('Anthropic API error ' + resp.status + ': ' + text.slice(0, 300));
    err.code = 'upstream';
    err.status = resp.status;
    throw err;
  }
  var json = await resp.json();
  var input = parseReply(json, opts.toolName);
  if (!input) {
    var e2 = new Error('No structured answer returned (stop_reason: ' + json.stop_reason + ')');
    e2.code = 'upstream';
    throw e2;
  }
  return input;
}

// Prefers the tool call; otherwise looks for a JSON object in the text.
function parseReply(json, toolName) {
  var content = json.content || [];
  var block = content.find(function (b) { return b.type === 'tool_use' && b.name === toolName; });
  if (block && block.input && typeof block.input === 'object') return block.input;
  var text = content.filter(function (b) { return b.type === 'text'; }).map(function (b) { return b.text; }).join('\n');
  var fenced = /```(?:json)?\s*([\s\S]*?)```/.exec(text);
  var candidate = fenced ? fenced[1] : text.slice(text.indexOf('{'), text.lastIndexOf('}') + 1);
  try { var obj = JSON.parse(candidate); return obj && typeof obj === 'object' ? obj : null; } catch (e) { return null; }
}

function fail(res, err) {
  console.error(err);
  if (err.code === 'not_configured') return send(res, 503, { error: 'not_configured' });
  if (err.status === 429) return send(res, 429, { error: 'busy' });
  return send(res, 502, { error: 'upstream' });
}

module.exports = { readBody: readBody, send: send, callTool: callTool, fail: fail };
