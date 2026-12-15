/**
 * PyJWT isn't available in the browser's Python, so exercises get this jwt.py next to the learner's code.
 * It makes and checks real HS256 tokens, with PyJWT's names: encode, decode and the same error classes and messages,
 * so the learner's code is what they'd write with `pip install pyjwt`.
 */
export const JWT = `"""A small stand-in for PyJWT's HS256 tokens, so this runs in the browser. On your computer: pip install pyjwt."""
import base64, hashlib, hmac, json, time
from datetime import datetime


class InvalidTokenError(Exception):
    pass

class DecodeError(InvalidTokenError):
    pass

class InvalidSignatureError(DecodeError):
    pass

class ExpiredSignatureError(InvalidTokenError):
    pass

class InvalidSubjectError(InvalidTokenError):
    pass

class InvalidAlgorithmError(InvalidTokenError):
    pass


def _b64(data):
    return base64.urlsafe_b64encode(data).rstrip(b"=").decode()

def _unb64(text):
    return base64.urlsafe_b64decode(text + "=" * (-len(text) % 4))

def _sign(message, key):
    return hmac.new(key.encode() if isinstance(key, str) else key, message.encode(), hashlib.sha256).digest()


def encode(payload, key, algorithm="HS256"):
    if algorithm != "HS256":
        raise NotImplementedError("This stand-in only supports HS256")
    claims = dict(payload)
    for name in ("exp", "iat", "nbf"):
        if isinstance(claims.get(name), datetime):
            claims[name] = int(claims[name].timestamp())
    header = _b64(json.dumps({"alg": "HS256", "typ": "JWT"}, separators=(",", ":")).encode())
    body = _b64(json.dumps(claims, separators=(",", ":")).encode())
    return f"{header}.{body}.{_b64(_sign(header + '.' + body, key))}"


def decode(token, key, algorithms=None):
    if not algorithms:
        raise DecodeError('It is required that you pass in a value for the "algorithms" argument when calling decode().')
    try:
        header, body, signature = token.split(".")
    except (AttributeError, ValueError):
        raise DecodeError("Not enough segments")
    try:
        alg = json.loads(_unb64(header)).get("alg")
        claims = json.loads(_unb64(body))
        given = _unb64(signature)
    except Exception:
        raise DecodeError("Invalid token")
    if alg not in algorithms:
        raise InvalidAlgorithmError("The specified alg value is not allowed")
    if not hmac.compare_digest(given, _sign(header + "." + body, key)):
        raise InvalidSignatureError("Signature verification failed")
    if "exp" in claims and claims["exp"] <= time.time():
        raise ExpiredSignatureError("Signature has expired")
    if "sub" in claims and not isinstance(claims["sub"], str):
        raise InvalidSubjectError("Subject must be a string")
    return claims
`;

export const JWT_FILES = { "jwt.py": JWT };

/** Lesson 36's answer, ready to import in later exercises. */
export const AUTH = `from datetime import datetime, timedelta, timezone
from fastapi import Header, HTTPException
import jwt

SECRET = "change-me"

def make_token(user_id: int) -> str:
    exp = datetime.now(timezone.utc) + timedelta(minutes=30)
    return jwt.encode({"sub": str(user_id), "exp": exp}, SECRET, algorithm="HS256")

def current_user(authorization: str | None = Header(default=None)) -> int:
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(401, "Sign in first")
    try:
        claims = jwt.decode(authorization.removeprefix("Bearer "), SECRET, algorithms=["HS256"])
    except jwt.ExpiredSignatureError:
        raise HTTPException(401, "Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(401, "Sign in first")
    return int(claims["sub"])
`;

export const AUTH_FILES = { "jwt.py": JWT, "auth.py": AUTH };
