"""Constraints read off a problem's graded tests, shared by build-core-problems.py and import-exercism.py.
Each line is true for every graded input (visible and hidden); the page labels them as coming from the tests."""


def _rng(lo, hi, what):
    return f"{lo} <= {what} <= {hi}" if lo != hi else f"{what} = {lo}"


def _charset(text):
    """Plain-English name for the characters that occur, from the narrowest class that covers them all."""
    chars = set(text)
    for name, ok in (("lowercase English letters", str.islower), ("digits", str.isdigit), ("English letters", str.isalpha)):
        if chars and all(c.isascii() and ok(c) for c in chars):
            return name
    if chars and all(c.isascii() and (c.islower() or c == " ") for c in chars):
        return "lowercase English letters and spaces"
    if chars and all(c.isascii() and (c.isalnum() or c == " ") for c in chars):
        return "English letters, digits and spaces"
    return None


def derived_constraints(params, tests):
    """Constraints read off every test the problem is graded on (visible and hidden), so each line is true for every
    graded input. Only used when a problem has none written by hand; the page labels them as coming from the tests."""
    out = []
    for name, typ in params:
        vals = [t["input"][name] for t in tests]
        if typ in ("int", "double"):
            out.append(_rng(min(vals), max(vals), name))
        elif typ in ("int[]", "ListNode", "TreeNode"):
            items = [[x for x in v if x is not None] for v in vals]
            size = f"{name}.length" if typ == "int[]" else f"number of nodes in {name}"
            out.append(_rng(min(map(len, items)), max(map(len, items)), size))
            flat = [x for v in items for x in v]
            if flat:
                out.append(_rng(min(flat), max(flat), f"{name}[i]" if typ == "int[]" else "Node.val"))
        elif typ == "String":
            out.append(_rng(min(map(len, vals)), max(map(len, vals)), f"{name}.length"))
            cs = _charset("".join(vals))
            if cs:
                out.append(f"{name} consists of {cs}")
        elif typ == "String[]":
            out.append(_rng(min(map(len, vals)), max(map(len, vals)), f"{name}.length"))
            words = [w for v in vals for w in v]
            if words:
                out.append(_rng(min(map(len, words)), max(map(len, words)), f"{name}[i].length"))
                cs = _charset("".join(words))
                if cs:
                    out.append(f"{name}[i] consists of {cs}")
        elif typ == "int[][]":
            out.append(_rng(min(map(len, vals)), max(map(len, vals)), f"{name}.length"))
            widths = {len(r) for v in vals for r in v}
            if len(widths) == 1:
                out.append(f"each {name}[i] has {widths.pop()} numbers")
            flat = [x for v in vals for r in v for x in r]
            if flat:
                out.append(_rng(min(flat), max(flat), f"{name}[i][j]"))
    return out
