"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { api, qs } from "./client-api";

/** Lista de um recurso da API /api/admin/<resource> com parâmetros reativos. */
export function useList(resource, params = {}, { enabled = true } = {}) {
  const key = JSON.stringify(params);
  const [state, setState] = useState({ data: [], count: 0, loading: enabled, error: null });
  const reqId = useRef(0);

  const reload = useCallback(async () => {
    if (!enabled) return;
    const id = ++reqId.current;
    setState((s) => ({ ...s, loading: true }));
    try {
      const json = await api(`/api/admin/${resource}${qs(JSON.parse(key))}`);
      if (id === reqId.current) setState({ data: json.data || [], count: json.count || 0, loading: false, error: null });
    } catch (err) {
      if (id === reqId.current) setState((s) => ({ ...s, loading: false, error: err.message }));
    }
  }, [resource, key, enabled]);

  useEffect(() => {
    reload();
  }, [reload]);

  return { ...state, reload, setData: (fn) => setState((s) => ({ ...s, data: typeof fn === "function" ? fn(s.data) : fn })) };
}

/** Um registo (ou endpoint) JSON. */
export function useRecord(url) {
  const [state, setState] = useState({ data: null, loading: Boolean(url), error: null });
  const reload = useCallback(async () => {
    if (!url) return;
    setState((s) => ({ ...s, loading: true }));
    try {
      const json = await api(url);
      setState({ data: json.data, loading: false, error: null });
    } catch (err) {
      setState((s) => ({ ...s, loading: false, error: err.message }));
    }
  }, [url]);
  useEffect(() => {
    reload();
  }, [reload]);
  return { ...state, reload, setData: (data) => setState((s) => ({ ...s, data })) };
}

const optionsCache = new Map();

/** Opções para selects de relação (cache simples por sessão de página). */
export function useOptions(resource, { fields = "id,name", label = (r) => r.name, params = {} } = {}) {
  const key = `${resource}|${fields}|${JSON.stringify(params)}`;
  const [rows, setRows] = useState(() => optionsCache.get(key) || null);

  const load = useCallback(async (force = false) => {
    if (!resource) return;
    if (!force && optionsCache.has(key)) {
      setRows(optionsCache.get(key));
      return;
    }
    try {
      const json = await api(`/api/admin/${resource}${qs({ fields, limit: 2000, ...params })}`);
      optionsCache.set(key, json.data || []);
      setRows(json.data || []);
    } catch {
      setRows([]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  useEffect(() => {
    load();
  }, [load]);

  return {
    rows: rows || [],
    options: (rows || []).map((r) => ({ value: r.id, label: label(r) })),
    loading: rows === null,
    refresh: () => load(true),
  };
}

export function invalidateOptions(resource) {
  for (const k of optionsCache.keys()) if (k.startsWith(`${resource}|`)) optionsCache.delete(k);
}

export function useDebounced(value, delay = 300) {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return v;
}
