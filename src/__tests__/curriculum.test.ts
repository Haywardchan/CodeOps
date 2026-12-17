import { describe, it, expect } from 'vitest';
import { spawnSync } from 'node:child_process';
import { CATEGORIES } from '../data/categories';
import { TEMPLATES } from '../data/templates';
import { PROBLEMS } from '../data/problems';
import { getCanonicalSolution } from '../types/dsa';
import { PYTHON_HARNESS_CODE } from '../python/harnessCore';

describe('AlgoForge Curriculum & Python Execution Suite', () => {
  it('contains all 18 DSA categories and exact 75 flagship problems', () => {
    expect(CATEGORIES).toHaveLength(18);
    expect(PROBLEMS).toHaveLength(75);

    const slugs = new Set(PROBLEMS.map((p) => p.slug));
    expect(slugs.size).toBe(75);

    for (const cat of CATEGORIES) {
      const catProblems = PROBLEMS.filter((p) => p.category === cat.id);
      const catTemplates = TEMPLATES.filter((t) => t.category === cat.id);
      expect(catProblems.length, `Category ${cat.id} should have >= 2 problems`).toBeGreaterThanOrEqual(2);
      expect(catTemplates.length, `Category ${cat.id} should have >= 1 template`).toBeGreaterThanOrEqual(1);
    }
  });

  it('passes all 75 canonical solutions, guided step splices, traces, and 26 template drills in Python 3', () => {
    const problemsPayload = PROBLEMS.map((p) => {
      const indentMatch = p.guidedSteps[0]?.canonicalCode.match(/^(\s+)/);
      const targetIndentSpaces = indentMatch ? indentMatch[1].length : 8;
      return {
        slug: p.slug,
        canonicalSolution: getCanonicalSolution(p),
        functionHeader: p.functionHeader,
        guidedSteps: p.guidedSteps.map((s) => s.canonicalCode),
        targetIndentSpaces,
        runnerConfig: p.runnerConfig,
        testCases: p.testCases,
        visualConfig: p.visualConfig,
      };
    });

    const templatesPayload = TEMPLATES.map((t) => {
      let filled = t.drillCodeWithPlaceholders;
      for (const b of t.drillBlanks) {
        filled = filled.replace(b.token, b.answer);
      }
      return {
        id: t.id,
        fullSnippet: `${t.fullCode}\n${t.verificationSnippet}`,
        drilledSnippet: `${filled}\n${t.verificationSnippet}`,
      };
    });

    const batchScript = `
import json, sys
${PYTHON_HARNESS_CODE}

data = json.loads(sys.stdin.read())
failures = []

for p in data["problems"]:
    slug = p["slug"]
    res = json.loads(run_test_suite(p["canonicalSolution"], json.dumps({
        "runnerConfig": p["runnerConfig"],
        "testCases": p["testCases"],
    })))
    if not res.get("allPassed"):
        failures.append(f"Problem {slug} failed canonical tests: {res}")
        continue

    # Check guided step splice for every step
    steps = p["guidedSteps"]
    for idx, step_code in enumerate(steps):
        v_res = json.loads(validate_guided_step(json.dumps({
            "functionHeader": p["functionHeader"],
            "previousStepsCodes": steps[:idx],
            "userStepCode": step_code,
            "remainingStepsCodes": steps[idx+1:],
            "targetIndentSpaces": p["targetIndentSpaces"],
            "canonicalStepCode": step_code,
            "runnerConfig": p["runnerConfig"],
            "testCases": p["testCases"],
        })))
        if not v_res.get("passed"):
            failures.append(f"Problem {slug} step {idx} failed splice validation: {v_res}")
            break

    # Check visual trace generation on first test case
    tr = json.loads(trace_execution(p["canonicalSolution"], json.dumps({
        "runnerConfig": p["runnerConfig"],
        "testCase": p["testCases"][0],
        "visualConfig": p["visualConfig"],
        "maxSteps": 150,
    })))
    if tr.get("error") or len(tr.get("steps", [])) == 0:
        failures.append(f"Problem {slug} trace failed: err={tr.get('error')}, steps={len(tr.get('steps', []))}")

for t in data["templates"]:
    for label, code in (("full", t["fullSnippet"]), ("drilled", t["drilledSnippet"])):
        r = json.loads(run_raw_snippet(code))
        if not r.get("ok"):
            failures.append(f"Template {t['id']} ({label}) failed: {r.get('error')}")

print(json.dumps({"ok": len(failures) == 0, "failures": failures}))
`;

    const proc = spawnSync('py', ['-c', batchScript], {
      input: JSON.stringify({ problems: problemsPayload, templates: templatesPayload }),
      encoding: 'utf-8',
      maxBuffer: 1024 * 1024 * 20,
    });

    expect(proc.error).toBeUndefined();
    expect(proc.status, proc.stderr).toBe(0);
    const parsed = JSON.parse(proc.stdout.trim());
    expect(parsed.failures).toEqual([]);
    expect(parsed.ok).toBe(true);
  });
});
