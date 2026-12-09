// Shared helper for calling the Anthropic Messages API from Vercel functions.
// Files whose names start with "_" are not exposed as routes by Vercel.
//
// Environment variables (set them in Vercel › Project › Settings › Environment Variables):
//   ANTHROPIC_API_KEY   required
//   ANTHROPIC_MODEL     optional, defaults to claude-sonnet-5-5

'use strict';

var API_URL = 'https://api.anthropic.com/v1/messages';
var DEFAULT_MODEL = 'claude-sonnet-5-5';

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
      model: process.env.ANTHROPIC_MODEL || DEFAULT_MODEL,
      max_tokens: opts.maxTokens || 2000,
      system: opts.system,
      tools: [{ name: opts.toolName, description: opts.toolDescription, input_schema: opts.schema }],
      tool_choice: { type: 'tool', name: opts.toolName },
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
  var block = (json.content || []).find(function (b) { return b.type === 'tool_use' && b.name === opts.toolName; });
  if (!block) {
    var e2 = new Error('No structured answer returned');
    e2.code = 'upstream';
    throw e2;
  }
  return block.input;
}

function fail(res, err) {
  console.error(err);
  if (err.code === 'not_configured') return send(res, 503, { error: 'not_configured' });
  if (err.status === 429) return send(res, 429, { error: 'busy' });
  return send(res, 502, { error: 'upstream' });
}

module.exports = { readBody: readBody, send: send, callTool: callTool, fail: fail };
