const SESSION_KEY = 'tmmh_session_id';

export function getSessionId() {
  let id = sessionStorage.getItem(SESSION_KEY);
  if (!id) {
    id = (typeof crypto !== 'undefined' && crypto.randomUUID)
      ? crypto.randomUUID()
      : `agent-${Date.now()}-${Math.random().toString(16).slice(2)}`;
    sessionStorage.setItem(SESSION_KEY, id);
  }
  return id;
}

async function apiRequest(path, body = {}) {
  const res = await fetch(path, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Session-Id': getSessionId(),
    },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (data.sessionId) {
    sessionStorage.setItem(SESSION_KEY, data.sessionId);
  }
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

export const api = {
  resetSession: () => apiRequest('/api/session/reset'),
  level1Start: () => apiRequest('/api/level1/start'),
  level1Guess: (guess) => apiRequest('/api/level1/guess', { guess }),
  level2Start: () => apiRequest('/api/level2/start'),
  level2Choose: (location) => apiRequest('/api/level2/choose', { location }),
  level3Start: () => apiRequest('/api/level3/start'),
  level3Check: (clues) => apiRequest('/api/level3/check', { clues }),
  level4Start: () => apiRequest('/api/level4/start'),
  level4Complete: (cleared) => apiRequest('/api/level4/complete', { cleared }),
  level5Start: (round = 1) => apiRequest('/api/level5/start', { round }),
  level5Check: (round, sequence) => apiRequest('/api/level5/check', { round, sequence }),
  executePython: (code, level = null, check = true) =>
    apiRequest('/api/execute', { code, level, check }),
};
