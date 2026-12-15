/**
 * The browser can't reach AWS, so week 10's exercises check the parts that are code:
 * iam.py decides whether a policy allows a request, with AWS's rules (deny by default, an explicit Deny wins, * and ? wildcards).
 */
export const IAM = `"""Decides whether an IAM policy allows a request, using AWS's main rules. Conditions and principals are left out."""
from fnmatch import fnmatchcase


def _list(value):
    return value if isinstance(value, list) else [value]


def _matches(patterns, value, ignore_case=False):
    if ignore_case:
        return any(fnmatchcase(value.lower(), p.lower()) for p in _list(patterns))
    return any(fnmatchcase(value, p) for p in _list(patterns))


def allowed(policy, action, resource):
    """True if the policy allows action on resource. An explicit Deny wins; anything not allowed is denied."""
    verdict = False
    for statement in _list(policy.get("Statement", [])):
        if _matches(statement.get("Action", []), action, ignore_case=True) and _matches(statement.get("Resource", []), resource):
            if statement.get("Effect") == "Deny":
                return False
            if statement.get("Effect") == "Allow":
                verdict = True
    return verdict
`;

export const IAM_FILES = { "iam.py": IAM };
