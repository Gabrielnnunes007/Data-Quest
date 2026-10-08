/**
 * Python code shared by the browser sandbox (Pyodide in a Web Worker) and the
 * content build (Pyodide in Node). Both MUST load tables and export results
 * through these functions so that fingerprints match.
 */
export const PYTHON_PRELUDE = String.raw`
import warnings
warnings.filterwarnings("ignore")
import datetime as _dt
import json as _json
import math as _math
import numpy as np
import pandas as pd

def __dq_frames(spec_json):
    """Builds the DataFrames of a dataset from its JSON tables."""
    spec = _json.loads(spec_json)
    frames = {}
    for name, t in spec.items():
        df = pd.DataFrame(t["rows"], columns=t["columns"])
        for col, kind in zip(t["columns"], t["types"]):
            if kind == "date":
                df[col] = pd.to_datetime(df[col])
            elif kind == "number":
                df[col] = pd.to_numeric(df[col])
        frames[name] = df
    return frames

def __dq_cell(v):
    if v is None:
        return None
    if isinstance(v, (pd.Timestamp, _dt.datetime, _dt.date)):
        if pd.isna(v):
            return None
        return pd.Timestamp(v).strftime("%Y-%m-%d")
    if isinstance(v, (bool, np.bool_)):
        return bool(v)
    if isinstance(v, (int, np.integer)):
        return int(v)
    if isinstance(v, (float, np.floating)):
        return None if _math.isnan(v) else float(v)
    try:
        if pd.isna(v):
            return None
    except (TypeError, ValueError):
        pass
    if isinstance(v, pd.Period):
        return str(v)
    return str(v)

def __dq_export(obj):
    """Turns a DataFrame / Series / scalar / list into {columns, rows}."""
    if isinstance(obj, pd.Series):
        obj = obj.to_frame(name=obj.name if obj.name is not None else "valor")
    if isinstance(obj, pd.DataFrame):
        df = obj
        if isinstance(df.columns, pd.MultiIndex):
            df = df.copy()
            df.columns = ["_".join(str(p) for p in c if str(p)) for c in df.columns]
        if any(n is not None for n in df.index.names):
            df = df.reset_index()
        else:
            df = df.reset_index(drop=True)
        cols = [str(c) for c in df.columns]
        rows = [[__dq_cell(v) for v in r] for r in df.itertuples(index=False, name=None)]
        return {"columns": cols, "rows": rows}
    if isinstance(obj, dict):
        return {"columns": ["chave", "valor"], "rows": [[__dq_cell(k), __dq_cell(v)] for k, v in obj.items()]}
    if isinstance(obj, (list, tuple, set, np.ndarray, pd.Index)):
        items = list(obj)
        if items and all(isinstance(i, (list, tuple)) for i in items):
            width = max(len(i) for i in items)
            return {"columns": [f"c{i + 1}" for i in range(width)], "rows": [[__dq_cell(v) for v in i] for i in items]}
        return {"columns": ["valor"], "rows": [[__dq_cell(v)] for v in items]}
    return {"columns": ["valor"], "rows": [[__dq_cell(obj)]]}

def __dq_run(code, frames):
    """Runs player code with fresh copies of the dataset and returns the export as JSON."""
    from pyodide.code import eval_code
    ns = {"pd": pd, "np": np}
    for name, df in frames.items():
        ns[name] = df.copy()
    last = eval_code(code, ns)
    if "resultado" in ns:
        value = ns["resultado"]
    elif "result" in ns:
        value = ns["result"]
    else:
        value = last
    if value is None:
        raise ValueError("Nada para avaliar: guarde a resposta na variável resultado (ou termine o código com uma expressão).")
    return _json.dumps(__dq_export(value))
`
