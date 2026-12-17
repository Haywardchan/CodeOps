export const PYTHON_HARNESS_CODE = `
import sys
import io
import json
import copy
import math
import heapq
import bisect
import textwrap
import traceback
import itertools
from collections import deque, Counter, defaultdict
from functools import cache, lru_cache
from typing import List, Optional, Dict, Set, Tuple, Any

class ListNode:
    def __init__(self, val=0, next=None):
        self.val = val
        self.next = next

class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right

class Node:
    def __init__(self, val=0, neighbors=None):
        self.val = val
        self.neighbors = neighbors if neighbors is not None else []

def build_linked_list(arr, pos=-1):
    if not arr:
        return None
    nodes = [ListNode(v) for v in arr]
    for i in range(len(nodes) - 1):
        nodes[i].next = nodes[i + 1]
    if pos is not None and 0 <= pos < len(nodes):
        nodes[-1].next = nodes[pos]
    return nodes[0]

def serialize_linked_list(head, limit=200):
    res = []
    seen = set()
    curr = head
    while curr is not None and len(res) < limit:
        if id(curr) in seen:
            break
        seen.add(id(curr))
        res.append(curr.val)
        curr = curr.next
    return res

def build_tree(arr):
    if not arr or arr[0] is None:
        return None
    root = TreeNode(arr[0])
    q = deque([root])
    i = 1
    while q and i < len(arr):
        node = q.popleft()
        if i < len(arr) and arr[i] is not None:
            node.left = TreeNode(arr[i])
            q.append(node.left)
        i += 1
        if i < len(arr) and arr[i] is not None:
            node.right = TreeNode(arr[i])
            q.append(node.right)
        i += 1
    return root

def serialize_tree(root):
    if not root:
        return []
    res = []
    q = deque([root])
    while q:
        node = q.popleft()
        if node is None:
            res.append(None)
        else:
            res.append(node.val)
            q.append(node.left)
            q.append(node.right)
    while res and res[-1] is None:
        res.pop()
    return res

def build_graph(adj_list):
    if not adj_list:
        return None
    nodes = {i + 1: Node(i + 1) for i in range(len(adj_list))}
    for i, neighbors in enumerate(adj_list):
        nodes[i + 1].neighbors = [nodes[n] for n in neighbors]
    return nodes[1]

def serialize_graph(node):
    if not node:
        return []
    visited = {}
    q = deque([node])
    visited[node.val] = node
    while q:
        curr = q.popleft()
        for nb in curr.neighbors:
            if nb.val not in visited:
                visited[nb.val] = nb
                q.append(nb)
    if not visited:
        return []
    max_val = max(visited.keys())
    res = []
    for i in range(1, max_val + 1):
        if i in visited:
            res.append([nb.val for nb in visited[i].neighbors])
        else:
            res.append([])
    return res

def _make_base_env():
    return {
        "List": List,
        "Optional": Optional,
        "Dict": Dict,
        "Set": Set,
        "Tuple": Tuple,
        "Any": Any,
        "deque": deque,
        "Counter": Counter,
        "defaultdict": defaultdict,
        "cache": cache,
        "lru_cache": lru_cache,
        "heapq": heapq,
        "bisect": bisect,
        "math": math,
        "itertools": itertools,
        "ListNode": ListNode,
        "TreeNode": TreeNode,
        "Node": Node,
        "build_linked_list": build_linked_list,
        "serialize_linked_list": serialize_linked_list,
        "build_tree": build_tree,
        "serialize_tree": serialize_tree,
        "build_graph": build_graph,
        "serialize_graph": serialize_graph,
        "inf": float("inf"),
    }

def _adapt_args(raw_args, arg_types):
    adapted = []
    types = arg_types or []
    for idx, val in enumerate(raw_args):
        t = types[idx] if idx < len(types) else "raw"
        if t == "ListNode":
            adapted.append(build_linked_list(val))
        elif t == "ListNodeCycle":
            # val is [arr, pos]
            adapted.append(build_linked_list(val[0], val[1]))
        elif t == "ListNodeArray":
            adapted.append([build_linked_list(sub) for sub in val])
        elif t == "TreeNode":
            adapted.append(build_tree(val))
        elif t == "GraphNode":
            adapted.append(build_graph(val))
        else:
            adapted.append(copy.deepcopy(val))
    return adapted

def _normalize_return(val, return_type, adapted_args):
    if return_type == "ListNode":
        return serialize_linked_list(val)
    if return_type == "TreeNode":
        return serialize_tree(val)
    if return_type == "GraphNode":
        return serialize_graph(val)
    if return_type == "inPlaceArg0":
        arg0 = adapted_args[0]
        if isinstance(arg0, ListNode):
            return serialize_linked_list(arg0)
        return arg0
    if return_type == "unorderedList":
        if not isinstance(val, list):
            return val
        return sorted(val, key=lambda x: json.dumps(x, sort_keys=True, default=str))
    if return_type == "unorderedNestedList":
        if not isinstance(val, list):
            return val
        inner_sorted = [
            sorted(item, key=lambda x: json.dumps(x, sort_keys=True, default=str))
            if isinstance(item, list) else item
            for item in val
        ]
        return sorted(inner_sorted, key=lambda x: json.dumps(x, sort_keys=True, default=str))
    return val

def _safe_json_val(v, depth=0):
    if depth > 4:
        return str(v)
    if v is None or isinstance(v, (bool, int, str)):
        return v
    if isinstance(v, float):
        if math.isnan(v) or math.isinf(v):
            return str(v)
        return round(v, 6)
    if isinstance(v, (list, tuple)):
        return [_safe_json_val(x, depth + 1) for x in v[:40]]
    if isinstance(v, set):
        return sorted([str(x) for x in list(v)[:30]])
    if isinstance(v, dict):
        return {str(k): _safe_json_val(val, depth + 1) for k, val in list(v.items())[:30]}
    if isinstance(v, ListNode):
        return serialize_linked_list(v)
    if isinstance(v, TreeNode):
        return serialize_tree(v)
    return str(v)

def _format_user_error(exc):
    tb_lines = traceback.format_exception(type(exc), exc, exc.__traceback__)
    filtered = []
    for ln in tb_lines:
        if "<user_code>" in ln or not ln.strip().startswith("File "):
            filtered.append(ln.rstrip())
    return "\\n".join(filtered[-6:]) if filtered else str(exc)

def _invoke_entry(env, runner_config, adapted_args):
    mode = runner_config.get("mode", "function")
    entry_name = runner_config["entryName"]
    return_type = runner_config.get("returnType", "raw")

    if return_type == "codecTree":
        codec = env[entry_name]()
        serialized = codec.serialize(adapted_args[0])
        deserialized = codec.deserialize(serialized)
        return serialize_tree(deserialized)

    if mode == "class":
        ops = adapted_args[0]
        op_args = adapted_args[1]
        cls = env[entry_name]
        obj = None
        outputs = []
        for op, args in zip(ops, op_args):
            if op == entry_name:
                obj = cls(*args)
                outputs.append(None)
            else:
                res = getattr(obj, op)(*args)
                outputs.append(res)
        return outputs

    # Function mode: support either Solution().method or top-level function
    if "Solution" in env and hasattr(env["Solution"], entry_name):
        fn = getattr(env["Solution"](), entry_name)
    elif entry_name in env:
        fn = env[entry_name]
    else:
        raise NameError(f"Could not find function '{entry_name}' or class 'Solution.{entry_name}'")

    raw_res = fn(*adapted_args)
    return _normalize_return(raw_res, return_type, adapted_args)

def run_test_suite(user_code, payload_json):
    payload = json.loads(payload_json)
    runner_config = payload["runnerConfig"]
    test_cases = payload["testCases"]

    env = _make_base_env()
    try:
        compiled = compile(user_code, "<user_code>", "exec")
        exec(compiled, env)
    except Exception as exc:
        return json.dumps({
            "allPassed": False,
            "compileError": _format_user_error(exc),
            "results": [],
        })

    results = []
    all_passed = True
    arg_types = runner_config.get("argTypes", [])
    return_type = runner_config.get("returnType", "raw")

    for tc in test_cases:
        stdout_buf = io.StringIO()
        old_stdout = sys.stdout
        sys.stdout = stdout_buf
        try:
            adapted = _adapt_args(tc["args"], arg_types)
            actual = _invoke_entry(env, runner_config, adapted)
            expected = tc["expected"]
            if return_type in ("unorderedList", "unorderedNestedList"):
                expected_norm = _normalize_return(copy.deepcopy(expected), return_type, adapted)
            else:
                expected_norm = expected

            passed = actual == expected_norm
            if not passed:
                all_passed = False
            results.append({
                "id": tc["id"],
                "label": tc["label"],
                "passed": passed,
                "actual": _safe_json_val(actual),
                "expected": _safe_json_val(expected_norm),
                "stdout": stdout_buf.getvalue()[:500],
            })
        except Exception as exc:
            all_passed = False
            results.append({
                "id": tc["id"],
                "label": tc["label"],
                "passed": False,
                "error": _format_user_error(exc),
                "stdout": stdout_buf.getvalue()[:500],
            })
        finally:
            sys.stdout = old_stdout

    return json.dumps({
        "allPassed": all_passed,
        "results": results,
    })

def validate_guided_step(payload_json):
    payload = json.loads(payload_json)
    header = payload["functionHeader"]
    prev_codes = payload.get("previousStepsCodes", [])
    user_step = payload.get("userStepCode", "")
    rem_codes = payload.get("remainingStepsCodes", [])
    target_indent = payload.get("targetIndentSpaces", 8)
    canonical_step = payload.get("canonicalStepCode", "")

    dedented = textwrap.dedent(user_step).strip("\\n")
    non_comment_lines = [
        ln.strip() for ln in dedented.splitlines()
        if ln.strip() and not ln.strip().startswith("#")
    ]
    if not non_comment_lines:
        return json.dumps({
            "passed": False,
            "assembledCode": "",
            "results": [],
            "error": "Please write Python code for this step before checking.",
        })
    if non_comment_lines == ["pass"] and "pass" not in canonical_step:
        return json.dumps({
            "passed": False,
            "assembledCode": "",
            "results": [],
            "error": "Replace 'pass' with your implementation for this step.",
        })

    pad = " " * target_indent
    reindented = "\\n".join((pad + ln if ln.strip() else "") for ln in dedented.splitlines())
    parts = [header] + prev_codes + [reindented] + rem_codes
    assembled = "\\n".join(parts)

    suite_res = json.loads(run_test_suite(assembled, json.dumps({
        "runnerConfig": payload["runnerConfig"],
        "testCases": payload["testCases"],
    })))
    return json.dumps({
        "passed": suite_res["allPassed"],
        "assembledCode": assembled,
        "results": suite_res.get("results", []),
        "error": suite_res.get("compileError"),
    })

def _collect_linked_list(locals_dict, initial_objs):
    roots = []
    pointers = {}
    for k, v in locals_dict.items():
        if isinstance(v, ListNode):
            roots.append(v)
            pointers[k] = str(id(v))
    for obj in initial_objs:
        if isinstance(obj, ListNode):
            roots.append(obj)
        elif isinstance(obj, list):
            for item in obj:
                if isinstance(item, ListNode):
                    roots.append(item)
    if not roots:
        return None
    nodes = []
    edges = []
    seen = set()
    for root in roots:
        curr = root
        steps = 0
        while curr is not None and steps < 60:
            cid = str(id(curr))
            if cid in seen:
                break
            seen.add(cid)
            nodes.append({"id": cid, "val": str(curr.val)})
            if curr.next is not None:
                nid = str(id(curr.next))
                is_cycle = nid in seen
                edges.append({"from": cid, "to": nid, "isCycle": is_cycle})
            curr = curr.next
            steps += 1
    return {
        "kind": "linked-list",
        "name": "Linked List",
        "nodes": nodes[:50],
        "edges": edges[:50],
        "pointers": pointers,
    }

def _collect_tree(locals_dict, initial_objs):
    root = None
    pointers = {}
    for obj in initial_objs:
        if isinstance(obj, TreeNode):
            root = obj
            break
    for k, v in locals_dict.items():
        if isinstance(v, TreeNode):
            if root is None:
                root = v
            pointers[k] = str(id(v))
    if root is None:
        return None
    nodes = []
    seen = set()
    q = deque([root])
    while q and len(nodes) < 40:
        n = q.popleft()
        nid = str(id(n))
        if nid in seen:
            continue
        seen.add(nid)
        nodes.append({
            "id": nid,
            "val": str(n.val),
            "left": str(id(n.left)) if n.left is not None else None,
            "right": str(id(n.right)) if n.right is not None else None,
        })
        if n.left is not None:
            q.append(n.left)
        if n.right is not None:
            q.append(n.right)
    return {
        "kind": "tree",
        "name": "Binary Tree",
        "nodes": nodes,
        "rootId": str(id(root)),
        "pointers": pointers,
    }

def _collect_graph(locals_dict, initial_objs):
    # Case 1: GraphNode (Clone Graph)
    graph_root = None
    active_id = None
    for obj in initial_objs:
        if isinstance(obj, Node):
            graph_root = obj
            break
    for k, v in locals_dict.items():
        if isinstance(v, Node):
            if graph_root is None:
                graph_root = v
            active_id = str(v.val)
    if graph_root is not None:
        vertices = []
        edges = []
        seen = set()
        q = deque([graph_root])
        while q and len(vertices) < 24:
            cur = q.popleft()
            if cur.val in seen:
                continue
            seen.add(cur.val)
            vertices.append(str(cur.val))
            for nb in cur.neighbors:
                edges.append({"from": str(cur.val), "to": str(nb.val), "directed": False})
                if nb.val not in seen:
                    q.append(nb)
        return {
            "kind": "graph",
            "name": "Graph",
            "vertices": vertices,
            "edges": edges[:50],
            "visited": [],
            "active": active_id,
        }

    # Case 2: Adjacency dict/list like adj, graph, preMap
    adj = None
    adj_name = "Graph"
    for name in ("adj", "graph", "preMap", "adjList"):
        if name in locals_dict and isinstance(locals_dict[name], (dict, list)):
            adj = locals_dict[name]
            adj_name = name
            break
    if adj is not None:
        vertices_set = set()
        edges = []
        if isinstance(adj, dict):
            for u, nbs in list(adj.items())[:20]:
                vertices_set.add(str(u))
                if isinstance(nbs, (list, set, tuple)):
                    for nb in list(nbs)[:15]:
                        if isinstance(nb, (tuple, list)) and len(nb) == 2:
                            v, w = nb[0], nb[1]
                            vertices_set.add(str(v))
                            edges.append({"from": str(u), "to": str(v), "weight": str(w), "directed": True})
                        else:
                            vertices_set.add(str(nb))
                            edges.append({"from": str(u), "to": str(nb), "directed": True})
        elif isinstance(adj, list) and all(isinstance(x, list) for x in adj):
            for u, nbs in enumerate(adj[:20]):
                vertices_set.add(str(u))
                for nb in nbs[:15]:
                    if isinstance(nb, (tuple, list)) and len(nb) == 2:
                        v, w = nb[0], nb[1]
                        vertices_set.add(str(v))
                        edges.append({"from": str(u), "to": str(v), "weight": str(w), "directed": True})
                    else:
                        vertices_set.add(str(nb))
                        edges.append({"from": str(u), "to": str(nb), "directed": True})

        if vertices_set:
            visited = []
            for vname in ("visit", "visited", "seen", "visitSet"):
                if vname in locals_dict and isinstance(locals_dict[vname], (set, list)):
                    visited = [str(x) for x in list(locals_dict[vname])[:20]]
                    break
            badges = {}
            if "indegree" in locals_dict and isinstance(locals_dict["indegree"], list):
                for idx, val in enumerate(locals_dict["indegree"][:20]):
                    badges[str(idx)] = f"in={val}"
            elif "dist" in locals_dict and isinstance(locals_dict["dist"], dict):
                for k, val in list(locals_dict["dist"].items())[:20]:
                    badges[str(k)] = f"d={val}"
            active = None
            for aname in ("crs", "node", "u", "curr", "n"):
                if aname in locals_dict and isinstance(locals_dict[aname], (int, str)):
                    active = str(locals_dict[aname])
                    break
            return {
                "kind": "graph",
                "name": adj_name,
                "vertices": sorted(list(vertices_set), key=lambda x: (len(x), x)),
                "edges": edges[:50],
                "visited": visited,
                "active": active,
                "badges": badges,
            }

    # Case 3: Union-Find parent array
    if "parent" in locals_dict and isinstance(locals_dict["parent"], list):
        par = locals_dict["parent"]
        if par and all(isinstance(x, int) for x in par):
            vertices = [str(i) for i in range(len(par[:20]))]
            edges = [
                {"from": str(i), "to": str(p), "directed": True}
                for i, p in enumerate(par[:20]) if i != p
            ]
            groups = {}
            for i in range(len(par[:20])):
                cur = i
                steps = 0
                while par[cur] != cur and steps < len(par):
                    cur = par[cur]
                    steps += 1
                groups[str(i)] = cur
            return {
                "kind": "graph",
                "name": "Union-Find Forest",
                "vertices": vertices,
                "edges": edges,
                "visited": [],
                "groups": groups,
            }
    return None

def _serialize_locals(frame, initial_objs, visual_config, source_lines, event, ret_val):
    locs = dict(frame.f_locals)
    locs.pop("self", None)
    structures = []
    pointers = {}
    scalars = []

    pointer_names = set(visual_config.get("pointerVars", [])) | {
        "l", "r", "left", "right", "low", "high", "lo", "hi",
        "mid", "i", "j", "k", "slow", "fast", "start", "end", "idx", "p"
    }
    bar_vars = set(visual_config.get("arrayBarVars", []))
    heap_vars = set(visual_config.get("heapVars", [])) | {"heap", "minHeap", "maxHeap", "min_heap", "max_heap", "pq", "small", "large"}
    show_bits = bool(visual_config.get("showBits", False))

    # Linked list / Tree / Graph
    ll = _collect_linked_list(locs, initial_objs)
    if ll:
        structures.append(ll)
    tr = _collect_tree(locs, initial_objs)
    if tr:
        structures.append(tr)
    gr = _collect_graph(locs, initial_objs)
    if gr:
        structures.append(gr)

    bit_regs = []
    active_r = locs.get("r") if isinstance(locs.get("r"), int) else locs.get("row")
    active_c = locs.get("c") if isinstance(locs.get("c"), int) else locs.get("col")

    # Initial 2D grids if mutated in helper
    seen_ids = set()
    for idx, obj in enumerate(initial_objs):
        if isinstance(obj, list) and obj and isinstance(obj[0], list):
            seen_ids.add(id(obj))
            ac = [active_r, active_c] if isinstance(active_r, int) and isinstance(active_c, int) else None
            structures.append({
                "kind": "grid-2d",
                "name": "grid/matrix",
                "rows": [row[:16] for row in obj[:16]],
                "activeCell": ac,
            })

    for k, v in locs.items():
        if k.startswith("_") or k in ("inf", "List", "Optional", "Dict", "Set", "Tuple", "Any"):
            continue
        if isinstance(v, (ListNode, TreeNode, Node)):
            continue
        if callable(v):
            continue
        if isinstance(v, bool):
            scalars.append({"name": k, "value": str(v)})
        elif isinstance(v, int):
            if k in pointer_names:
                pointers[k] = v
            scalars.append({"name": k, "value": str(v)})
            if show_bits and abs(v) <= 0xFFFFFFFF and k in ("n", "res", "ans", "mask", "a", "b", "carry", "xor", "missing", "x"):
                bit_regs.append({
                    "name": k,
                    "intVal": v,
                    "binary": format(v & 0xFFFF, "016b"),
                })
        elif isinstance(v, (float, str)):
            scalars.append({"name": k, "value": repr(v) if isinstance(v, str) else str(round(v, 4))})
        elif isinstance(v, deque):
            structures.append({
                "kind": "deque",
                "name": k,
                "items": [str(_safe_json_val(x)) for x in list(v)[:20]],
            })
        elif isinstance(v, set):
            structures.append({
                "kind": "hashset",
                "name": k,
                "items": [str(x) for x in list(v)[:25]],
            })
        elif isinstance(v, (dict, Counter, defaultdict)):
            if k not in ("adj", "graph", "preMap", "adjList"):
                structures.append({
                    "kind": "hashmap",
                    "name": k,
                    "entries": [{"key": str(dk), "value": str(_safe_json_val(dv))} for dk, dv in list(v.items())[:20]],
                })
        elif isinstance(v, list):
            if v and isinstance(v[0], list):
                if id(v) not in seen_ids:
                    ac = [active_r, active_c] if isinstance(active_r, int) and isinstance(active_c, int) else None
                    structures.append({
                        "kind": "grid-2d",
                        "name": k,
                        "rows": [[_safe_json_val(cell) for cell in row[:16]] for row in v[:16]],
                        "activeCell": ac,
                    })
            elif k in heap_vars:
                structures.append({
                    "kind": "heap",
                    "name": k,
                    "items": [_safe_json_val(x) for x in v[:20]],
                })
            elif k in ("stack", "st", "stk", "path", "subset", "curr_path"):
                structures.append({
                    "kind": "stack",
                    "name": k,
                    "items": [str(_safe_json_val(x)) for x in v[:20]],
                })
            else:
                structures.append({
                    "kind": "array",
                    "name": k,
                    "items": [_safe_json_val(x) for x in v[:30]],
                    "asBars": k in bar_vars,
                })

    if bit_regs:
        structures.append({"kind": "bits", "registers": bit_regs})
    if scalars:
        structures.append({"kind": "scalars", "entries": scalars[:16]})

    line_no = frame.f_lineno
    src_line = source_lines[line_no - 1].strip() if 1 <= line_no <= len(source_lines) else ""
    func_name = frame.f_code.co_name
    if event == "call":
        narration = f"Enter {func_name}() — {src_line}"
    elif event == "return":
        narration = f"Return from {func_name}() -> {_safe_json_val(ret_val)}"
    else:
        ptr_str = ", ".join(f"{pk}={pv}" for pk, pv in list(pointers.items())[:5])
        narration = f"Line {line_no}: {src_line}" + (f"  [{ptr_str}]" if ptr_str else "")

    return structures, pointers, narration

def trace_execution(user_code, payload_json):
    payload = json.loads(payload_json)
    runner_config = payload["runnerConfig"]
    test_case = payload["testCase"]
    visual_config = payload.get("visualConfig", {})
    max_steps = payload.get("maxSteps", 280)

    env = _make_base_env()
    try:
        compiled = compile(user_code, "<user_code>", "exec")
        exec(compiled, env)
    except Exception as exc:
        return json.dumps({
            "steps": [],
            "error": _format_user_error(exc),
        })

    arg_types = runner_config.get("argTypes", [])
    adapted = _adapt_args(test_case["args"], arg_types)
    initial_objs = list(adapted)
    source_lines = user_code.splitlines()

    steps = []
    call_stack = []
    truncated = False
    stdout_buf = io.StringIO()
    old_stdout = sys.stdout
    sys.stdout = stdout_buf

    def tracer(frame, event, arg):
        nonlocal truncated
        if frame.f_code.co_filename != "<user_code>":
            return tracer
        if frame.f_code.co_name == "<module>":
            return tracer
        if event not in ("call", "line", "return"):
            return tracer
        if len(steps) >= max_steps:
            truncated = True
            return None

        if event == "call":
            args_preview = []
            for k, v in list(frame.f_locals.items())[:4]:
                if k != "self":
                    args_preview.append(f"{k}={_safe_json_val(v)}")
            call_stack.append({"func": frame.f_code.co_name, "args": ", ".join(args_preview)})

        structures, pointers, narration = _collect_and_pack(
            frame, initial_objs, visual_config, source_lines, event, arg if event == "return" else None
        )

        steps.append({
            "stepIndex": len(steps),
            "line": frame.f_lineno,
            "event": event,
            "funcName": frame.f_code.co_name,
            "narration": narration,
            "callStack": list(call_stack),
            "pointers": pointers,
            "structures": structures,
            "returnValue": str(_safe_json_val(arg)) if event == "return" else None,
            "stdout": stdout_buf.getvalue()[-400:],
        })

        if event == "return" and call_stack:
            call_stack.pop()

        return tracer

    def _collect_and_pack(frame, initial_objs, visual_config, source_lines, event, ret_val):
        return _serialize_locals(frame, initial_objs, visual_config, source_lines, event, ret_val)

    err = None
    try:
        sys.settrace(tracer)
        _invoke_entry(env, runner_config, adapted)
    except Exception as exc:
        err = _format_user_error(exc)
    finally:
        sys.settrace(None)
        sys.stdout = old_stdout

    return json.dumps({
        "steps": steps,
        "error": err,
        "truncated": truncated,
    })

def trace_sandbox(user_code, visual_config_json="{}"):
    visual_config = json.loads(visual_config_json)
    source_lines = user_code.splitlines()
    env = _make_base_env()
    steps = []
    call_stack = []
    truncated = False
    stdout_buf = io.StringIO()
    old_stdout = sys.stdout
    sys.stdout = stdout_buf

    def tracer(frame, event, arg):
        nonlocal truncated
        if frame.f_code.co_filename != "<user_code>":
            return tracer
        if event not in ("call", "line", "return"):
            return tracer
        if len(steps) >= 280:
            truncated = True
            return None
        if event == "call" and frame.f_code.co_name != "<module>":
            call_stack.append({"func": frame.f_code.co_name, "args": ""})
        structures, pointers, narration = _serialize_locals(
            frame, [], visual_config, source_lines, event, arg if event == "return" else None
        )
        steps.append({
            "stepIndex": len(steps),
            "line": frame.f_lineno,
            "event": event,
            "funcName": frame.f_code.co_name,
            "narration": narration,
            "callStack": list(call_stack),
            "pointers": pointers,
            "structures": structures,
            "returnValue": str(_safe_json_val(arg)) if event == "return" else None,
            "stdout": stdout_buf.getvalue()[-400:],
        })
        if event == "return" and frame.f_code.co_name != "<module>" and call_stack:
            call_stack.pop()
        return tracer

    err = None
    try:
        compiled = compile(user_code, "<user_code>", "exec")
        sys.settrace(tracer)
        exec(compiled, env)
    except Exception as exc:
        err = _format_user_error(exc)
    finally:
        sys.settrace(None)
        sys.stdout = old_stdout

    return json.dumps({
        "steps": steps,
        "error": err,
        "truncated": truncated,
    })

def run_raw_snippet(user_code):
    env = _make_base_env()
    stdout_buf = io.StringIO()
    old_stdout = sys.stdout
    sys.stdout = stdout_buf
    try:
        compiled = compile(user_code, "<user_code>", "exec")
        exec(compiled, env)
        return json.dumps({"ok": True, "stdout": stdout_buf.getvalue()})
    except Exception as exc:
        return json.dumps({"ok": False, "error": _format_user_error(exc), "stdout": stdout_buf.getvalue()})
    finally:
        sys.stdout = old_stdout
`;
