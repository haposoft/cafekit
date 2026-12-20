"""Convert nested JUnit reports to non-overlapping suite summaries."""
import json
import math
import re
import sys
from xml.etree import ElementTree as ET


class ReportBuilder(ET.TreeBuilder):
    def doctype(self, name, pubid, system):
        raise ValueError("DTD declarations are not supported")


def count(node, key, fallback=0):
    value = node.get(key)
    if value is None:
        return fallback
    if not re.fullmatch(r"[0-9]+", value) or int(value) > 2**53 - 1:
        raise ValueError(f"invalid {key} count")
    return int(value)


def seconds(node, fallback=0):
    value = float(node.get("time", fallback))
    if not math.isfinite(value * 1000) or value < 0:
        raise ValueError("invalid duration")
    return value


def parse_report(path):
    source = sys.stdin.buffer if path in ("-", "/dev/stdin") else path
    root = ET.parse(source, parser=ET.XMLParser(target=ReportBuilder())).getroot()
    for node in root.iter():
        node.tag = node.tag.rsplit("}", 1)[-1]
    if root.tag not in ("testsuites", "testsuite"):
        raise ValueError("expected a testsuites or testsuite root")
    suites, failures = [], []

    def visit(node):
        children = [child for child in node if child.tag in ("testsuite", "testsuites")]
        cases = node.findall("testcase")
        totals = dict(tests=0, failures=0, errors=0, skipped=0, disabled=0)
        duration = 0
        for child in children:
            counts, elapsed = visit(child)
            duration += elapsed
            for key in totals:
                totals[key] += counts[key]

        # Count direct test cases once. Leaf suites can also be summary-only.
        own = dict.fromkeys(totals, 0)
        for case in cases:
            own["tests"] += 1
            duration += seconds(case)
            problem = case.find("error")
            if problem is None:
                problem = case.find("failure")
            flags = {case.get("status", "").lower(), case.get("result", "").lower()}
            disabled = bool(flags & {"notrun", "suppressed", "disabled"})
            skipped = case.find("skipped") is not None or "skipped" in flags
            if sum((disabled, skipped, problem is not None)) > 1:
                raise ValueError("conflicting testcase outcomes")
            if disabled:
                own["disabled"] += 1
            elif skipped:
                own["skipped"] += 1
            elif problem is not None:
                own[problem.tag + "s"] += 1
                message = "".join(problem.itertext()).strip() or problem.get("message")
                failures.append(dict(name=case.get("name", "Unknown"), source="junit",
                                     error=(message or "Unknown error")[:200]))
            elif flags - {"", "run", "completed", "passed", "success"}:
                raise ValueError("unrecognized testcase outcome")

        if not children and not cases:
            own = {key: count(node, key) for key in totals}
        failed = own["failures"] + own["errors"]
        passed = own["tests"] - failed - own["skipped"] - own["disabled"]
        if passed < 0:
            raise ValueError("outcome counts exceed tests")
        if own["tests"]:
            suites.append(dict(name=node.get("name", "Unknown"), source="junit",
                               passed=passed, failed=failed, skipped=own["skipped"],
                               disabled=own["disabled"]))
        for key in totals:
            totals[key] += own[key]
            if count(node, key, totals[key]) != totals[key]:
                raise ValueError(f"inconsistent {key} count")
        return totals, seconds(node, duration)

    _, duration = visit(root)
    return dict(suites=suites, failures=failures, duration=duration * 1000)


if __name__ == "__main__":
    try:
        print(json.dumps(parse_report(sys.argv[1])))
    except (OSError, ValueError, LookupError, ET.ParseError, RecursionError) as error:
        sys.exit(f"Invalid JUnit report: {error}")
