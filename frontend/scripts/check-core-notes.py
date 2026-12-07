# Run from the repo root: python frontend/scripts/check-core-notes.py
# The teaching notes in core_problems/notes.py must agree with the reference solutions: every example explanation
# names the expected output, and every concrete edge case below gives the answer the notes claim.
import json
import runpy
from pathlib import Path

g = runpy.run_path(str(Path(__file__).with_name("build-core-problems.py")), run_name="notes_check")  # loads specs, doesn't build
by_slug = {p["slug"]: p for p in g["PROBLEMS"]}
NOTES = g["NOTES"]


def solve(slug, **kw):
    p = by_slug[slug]
    f = p["solve"] or g["SOLVERS"][slug]
    return f(**json.loads(json.dumps(kw)))


def says(value):
    """How an expected output can appear in prose."""
    if isinstance(value, bool):
        return ["true"] if value else ["false"]
    if isinstance(value, str):
        return [json.dumps(value)] + ([value] if len(value) > 1 else [])  # a lone letter would match any text
    if isinstance(value, (int, float)):
        return [str(value), f"{value:g}"]
    return [json.dumps(value).replace(",", ", "), json.dumps(value)]


fails = []
for slug, note in NOTES.items():
    p = by_slug[slug]
    for i, text in enumerate(note.get("examples", [])):
        case = p["cases"][i]
        expected = solve(slug, **case)
        if isinstance(expected, list):
            # lists are shown in the Output line right above; a short flat one must still be walked through element
            # by element, a long or nested one (a grid, a spiral path) is described instead of copied
            if len(expected) <= 6 and not any(isinstance(x, list) for x in expected):
                missing = [x for x in expected if not any(s in text for s in says(x))]
                if missing:
                    fails.append(f"{slug} example {i + 1}: explanation never mentions {missing} from the expected output {expected!r}")
        elif not any(s in text for s in says(expected)):
            fails.append(f"{slug} example {i + 1}: explanation never states the expected output {expected!r}")

# Concrete claims made in the "edge" notes, checked against the reference solutions.
claims = [
    ("alternating-bits", dict(n=1), True),
    ("ugly-number-ii", dict(n=1), 1),
    ("coin-change", dict(coins=[1, 3, 4], amount=6), 2),
    ("coin-change", dict(coins=[1, 2, 5], amount=0), 0),
    ("kth-largest", dict(nums=[5, 5], k=2), 5),
    ("word-pattern", dict(pattern="ab", s="dog dog"), False),
    ("find-the-difference", dict(s="a", t="aa"), "a"),
    *[("count-primes", dict(n=n), 0) for n in (0, 1, 2)],
    *[("nth-root", dict(n=n, m=1), 1) for n in (1, 2, 5)],
    ("self-dividing-numbers", dict(left=100, right=110), []),
    ("majority-element", dict(nums=[9]), 9),
    ("zero-filled-subarrays", dict(nums=[1, 2, 3]), 0),
    ("min-start-value", dict(nums=[3, 1, 4]), 1),
    ("min-bit-flips", dict(start=6, goal=6), 0),
    ("best-time-stock-iii", dict(prices=[5, 4, 3, 2, 1]), 0),
    ("running-sum", dict(nums=[7]), [7]),
    ("richest-customer-wealth", dict(accounts=[[4, 4]]), 8),
    ("longest-common-prefix", dict(strs=["alone"]), "alone"),
    ("find-first-occurrence", dict(haystack="ab", needle="abc"), -1),
    ("max-length-unique-concat", dict(arr=["aa"]), 0),
    ("maximum-erasure-value", dict(nums=[1, 2, 3]), 6),
    ("pow-x-n", dict(x=2.0, n=0), 1.0),
    ("pow-x-n", dict(x=2.0, n=-2), 0.25),
    ("prime-set-bits", dict(left=8, right=8), 0),
    ("strobogrammatic-ii", dict(n=3), ["101", "111", "181", "609", "619", "689", "808", "818", "888", "906", "916", "986"]),
    ("remove-nth-from-end", dict(head=[4], n=1), []),
    ("swap-kth-nodes", dict(head=[1, 2, 3], k=2), [1, 2, 3]),
    ("swap-kth-nodes", dict(head=[1, 2, 3], k=1), [3, 2, 1]),
    ("cycle-undirected", dict(n=1, edges=[]), False),
    ("sort-colors", dict(nums=[1, 1, 1]), [1, 1, 1]),
    ("flip-invert-image", dict(image=[[1, 0, 1]]), [[0, 1, 0]]),
    ("reverse-bits", dict(n=0), 0),
    # batch 2
    ("path-minimum-effort", dict(heights=[[7]]), 0),
    ("reveal-cards-increasing", dict(deck=[5]), [5]),
    ("critical-connections", dict(n=3, connections=[[0, 1], [1, 2], [2, 0]]), []),
    ("critical-connections", dict(n=3, connections=[[0, 1], [1, 2]]), [[0, 1], [1, 2]]),
    ("rotate-list", dict(head=[], k=5), []),
    ("rotate-list", dict(head=[1, 2, 3], k=3), [1, 2, 3]),
    ("max-score-split-string", dict(s="00"), 1),
    ("count-and-say", dict(n=6), "312211"),
    ("merge-two-trees", dict(root1=[], root2=[1, 2]), [1, 2]),
    ("sort-k-sorted", dict(nums=[1, 2, 3], k=0), [1, 2, 3]),
    ("binary-subarrays-with-sum", dict(nums=[1, 1], goal=0), 0),
    ("concatenated-binary", dict(n=4), 220),
    ("kth-smallest-element", dict(nums=[2, 2, 1], k=2), 2),
    ("different-ways-parentheses", dict(expression="12"), [12]),
    ("xor-l-to-r", dict(l=5, r=5), 5),
    ("xor-l-to-r", dict(l=1, r=4), 4),
    ("topological-sort", dict(n=3, edges=[]), [0, 1, 2]),
    ("height-checker", dict(heights=[1, 2, 2, 3]), 0),
    ("partition-list", dict(head=[3, 4], x=2), [3, 4]),
    ("merge-strings-alternately", dict(word1="ab", word2=""), "ab"),
    ("diameter-tree", dict(root=[1]), 0),
    ("row-with-max-ones", dict(mat=[[0, 0], [0, 0]]), -1),
    ("row-with-max-ones", dict(mat=[[1, 1], [1, 1]]), 0),
    ("projection-area", dict(grid=[[0, 2]]), 5),
    ("power-of-three", dict(n=1), True),
    ("power-of-three", dict(n=-3), False),
    ("reverse-pairs", dict(nums=[2, 1]), 0),
    ("reverse-pairs", dict(nums=[-1, -1]), 1),
]
for slug, args, want in claims:
    got = solve(slug, **args)
    if got != want:
        fails.append(f"{slug}{args}: notes claim {want!r}, reference gives {got!r}")

if fails:
    raise SystemExit("FAIL\n" + "\n".join(fails))
print(f"ok: {len(NOTES)} problems' notes agree with the reference solutions ({len(claims)} edge-case claims checked)")
