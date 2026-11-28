import React, { useMemo, useState } from 'react';
import { apiEndpoints, type ApiEndpoint } from '../../shared/api-contract';
import { downloadDatabaseBackup, getAuthToken, requestApi } from '../services/api';
import type { User } from '../types';

type Result = { endpoint: string; status: number; statusText: string; elapsed: number; contentType: string; body: string };
const methodColors: Record<string, string> = {
  GET: 'bg-emerald-100 text-emerald-800', POST: 'bg-blue-100 text-blue-800',
  PUT: 'bg-amber-100 text-amber-900', PATCH: 'bg-purple-100 text-purple-800', DELETE: 'bg-red-100 text-red-800',
};

export const RestApiInspector: React.FC<{ currentUser: User }> = ({ currentUser }) => {
  const [selected, setSelected] = useState<ApiEndpoint>(apiEndpoints.find(ep => ep.path === '/api/events' && ep.method === 'GET')!);
  const [search, setSearch] = useState('');
  const [resourceId, setResourceId] = useState('');
  const [query, setQuery] = useState<Record<string, string>>({});
  const [body, setBody] = useState('');
  const [authMode, setAuthMode] = useState('session');
  const [customToken, setCustomToken] = useState('');
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [downloading, setDownloading] = useState(false);

  const groups = useMemo(() => {
    const filtered = apiEndpoints.filter(ep => `${ep.method} ${ep.path} ${ep.summary} ${ep.group}`.toLowerCase().includes(search.toLowerCase()));
    return [...new Set(filtered.map(ep => ep.group))].map(group => ({ name: group, endpoints: filtered.filter(ep => ep.group === group) }));
  }, [search]);
  const params = new URLSearchParams(Object.entries(query).filter(([, value]) => value !== ''));
  const requestPath = selected.path.replace('{id}', resourceId || '{id}') + (params.size ? `?${params}` : '');

  const selectEndpoint = (endpoint: ApiEndpoint) => {
    setSelected(endpoint);
    setQuery({});
    setBody(endpoint.body ? JSON.stringify(endpoint.example || {}, null, 2) : '');
    setResult(null);
    setError(null);
  };

  const send = async () => {
    setError(null);
    setResult(null);
    if (selected.path.includes('{id}') && !/^[1-9]\d*$/.test(resourceId)) {
      setError('Enter a resource ID from an earlier API response.');
      return;
    }
    if (selected.body) {
      try {
        const parsed = JSON.parse(body);
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error();
      } catch {
        setError('The request body must be a valid JSON object.');
        return;
      }
    }
    if (authMode === 'custom' && !customToken.trim()) {
      setError('Paste a token from a successful login response.');
      return;
    }
    if (selected.destructive && !window.confirm(`${selected.summary}? ${selected.description}`)) return;
    setLoading(true);
    const started = performance.now();
    try {
      const token = authMode === 'session' ? getAuthToken() : authMode === 'custom' ? customToken.trim() : null;
      const response = await requestApi(requestPath, { method: selected.method, ...(selected.body ? { body } : {}) }, token);
      const raw = await response.text();
      let formatted = raw;
      try { formatted = JSON.stringify(JSON.parse(raw), null, 2); } catch { /* SQL remains text. */ }
      setResult({ endpoint: `${selected.method} ${requestPath}`, status: response.status, statusText: response.statusText, elapsed: Math.round(performance.now() - started), contentType: response.headers.get('content-type') || '', body: formatted });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'The server could not be reached.');
    } finally { setLoading(false); }
  };

  const downloadBackup = async () => {
    setDownloading(true);
    setError(null);
    try { await downloadDatabaseBackup(); }
    catch (err) { setError(err instanceof Error ? err.message : 'Backup download failed'); }
    finally { setDownloading(false); }
  };

  return (
    <div className="space-y-6">
      <section className="bg-white rounded-xl border border-stone-200 p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#00491E]">System Integration and Architecture</p>
            <h1 className="text-2xl font-bold font-serif-cmu mt-1">REST API Integration</h1>
            <p className="text-sm text-stone-600 mt-2">Explore {apiEndpoints.length} live endpoints connecting the CMU event workflow.</p>
          </div>
          <div className="flex flex-wrap gap-2 text-xs font-semibold">
            <a href="/api/openapi.json" download="cmu-openapi.json" className="border border-stone-300 rounded-lg px-3 py-2 hover:bg-stone-50">Download OpenAPI</a>
            <button onClick={downloadBackup} disabled={downloading || loading} className="bg-[#00491E] text-white rounded-lg px-3 py-2 disabled:opacity-50">{downloading ? 'Downloading…' : 'Download SQL backup'}</button>
          </div>
        </div>
        <p className="mt-5 rounded-lg bg-stone-50 border border-stone-200 p-3 text-sm leading-relaxed">
          React client → HTTP request + JWT → Express authorization and validation → MySQL transaction → JSON response.
        </p>
        <p className="mt-3 text-xs text-stone-600">Proposal → Admin approval → Student registration → Organizer attendance → Student evaluation → Anonymous report. Copy returned IDs into the next request. CSV export and printing use report data in the existing report screens.</p>
      </section>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <section className="xl:col-span-5 bg-white border border-stone-200 rounded-xl p-4 min-w-0">
          <label htmlFor="api-search" className="block font-bold text-sm mb-2">Find an endpoint</label>
          <input id="api-search" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search methods, paths, or modules" className="w-full border border-stone-300 rounded-lg p-2 text-sm" />
          <div className="mt-4 max-h-[720px] overflow-auto space-y-5">
            {groups.length === 0 && <p className="text-sm text-stone-500">No endpoints match your search.</p>}
            {groups.map(group => (
              <div key={group.name}>
                <h2 className="text-xs font-bold uppercase tracking-wide text-stone-500 mb-2">{group.name}</h2>
                <div className="space-y-2">
                  {group.endpoints.map(ep => (
                    <button key={`${ep.method} ${ep.path}`} disabled={loading} onClick={() => selectEndpoint(ep)} aria-pressed={selected === ep}
                      className={`w-full text-left p-3 rounded-lg border disabled:opacity-50 ${selected === ep ? 'border-[#00491E] bg-emerald-50' : 'border-stone-200 hover:bg-stone-50'}`}>
                      <span className="flex flex-wrap gap-2 items-center">
                        <span className={`text-[10px] font-bold font-mono px-1.5 py-1 rounded ${methodColors[ep.method]}`}>{ep.method}</span>
                        <span className="text-xs font-mono break-all">{ep.path}</span>
                      </span>
                      <span className="block mt-1.5 text-xs text-stone-600">{ep.summary}</span>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        <div className="xl:col-span-7 space-y-4 min-w-0">
          <section className="bg-white border border-stone-200 rounded-xl p-5 space-y-4">
            <div>
              <h2 className="font-bold">{selected.summary}</h2>
              <p className="text-sm text-stone-600 mt-1">{selected.description}</p>
              <p className="text-xs font-semibold text-[#00491E] mt-2">Access: {selected.roles.length ? selected.roles.join(', ') : 'Public'} · Success: HTTP {selected.status}</p>
            </div>
            <fieldset disabled={loading} className="space-y-4">
              <div>
                <label htmlFor="api-auth" className="block text-xs font-semibold mb-1">Authentication</label>
                <select id="api-auth" value={authMode} onChange={e => setAuthMode(e.target.value)} className="w-full border border-stone-300 rounded-lg p-2 text-sm">
                  <option value="session">Current session: {currentUser.username} ({currentUser.role})</option>
                  <option value="guest">No token (guest)</option>
                  <option value="custom">Token from another login response</option>
                </select>
                {authMode === 'custom' && <label className="block text-xs mt-2">Bearer token<input type="password" autoComplete="off" value={customToken} onChange={e => setCustomToken(e.target.value)} className="block mt-1 w-full border border-stone-300 rounded-lg p-2 font-mono" placeholder="Paste the token only" /></label>}
                <p className="text-xs text-stone-500 mt-1">Explorer logins return a token without changing your app session. Use a returned student or organizer token to test that role.</p>
              </div>
              {selected.path.includes('{id}') && (
                <label className="block text-xs font-semibold">Resource ID
                  <input value={resourceId} onChange={e => setResourceId(e.target.value)} inputMode="numeric" placeholder="Use an ID returned by the API" className="mt-1 w-full border border-stone-300 rounded-lg p-2 text-sm" />
                </label>
              )}
              {Object.keys(selected.query || {}).map(key => (
                <label key={key} className="block text-xs font-semibold">Query: {key}
                  <input value={query[key] || ''} onChange={e => setQuery({ ...query, [key]: e.target.value })} placeholder="Optional" className="mt-1 w-full border border-stone-300 rounded-lg p-2 text-sm" />
                </label>
              ))}
              {selected.body && (
                <label className="block text-xs font-semibold">JSON request body
                  <textarea spellCheck={false} value={body} onChange={e => setBody(e.target.value)} rows={10} className="mt-1 w-full border border-stone-300 rounded-lg p-3 font-mono text-xs" />
                  <span className="block mt-1 text-stone-500 font-normal">Required fields: {selected.body.required?.join(', ') || 'None (partial update)'}</span>
                </label>
              )}
            </fieldset>
            <div className="text-xs font-mono break-all bg-stone-50 p-3 rounded-lg">{selected.method} {requestPath}</div>
            {selected.method !== 'GET' && <p className="text-xs text-amber-900 bg-amber-50 border border-amber-200 p-3 rounded-lg">Sending this request performs the action on the current database. Review the ID and body before sending.</p>}
            <button onClick={send} disabled={loading || downloading} className="w-full bg-[#00491E] text-white rounded-lg py-2.5 font-bold text-sm hover:bg-green-900 disabled:opacity-50">{loading ? 'Sending request…' : 'Send request'}</button>
          </section>

          {error && <p role="alert" className="p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-800">{error}</p>}
          <section className="rounded-xl bg-stone-950 text-stone-200 p-5" aria-live="polite" aria-busy={loading}>
            <h2 className="font-bold text-sm mb-3">Live response</h2>
            {result ? <>
              <p className="font-mono text-xs break-all mb-2">{result.endpoint}</p>
              <p className={`font-mono text-xs mb-2 ${result.status < 400 ? 'text-emerald-400' : 'text-red-400'}`}>HTTP {result.status} {result.statusText} · {result.elapsed} ms</p>
              <p className="text-xs text-stone-400 mb-3 break-all">Content-Type: {result.contentType}</p>
              <pre className="text-xs overflow-auto max-h-[480px] whitespace-pre-wrap break-words">{result.body.slice(0, 80000)}</pre>
              {result.body.length > 80000 && <p className="text-xs mt-3 text-amber-300">Preview limited to 80,000 characters. Use the download buttons for full OpenAPI or SQL files.</p>}
            </> : <p className="text-sm text-stone-400">{loading ? 'Waiting for the API…' : 'Choose an endpoint and send a request to see the real server response.'}</p>}
          </section>
          <p className="text-xs text-stone-500 leading-relaxed">200 success · 201 created · 400 invalid input or rule failure · 401 login required or invalid token · 403 access denied · 404 not found · 500 server error. Duplicate registrations and evaluations return 400, as described in the paper.</p>
        </div>
      </div>
    </div>
  );
};
