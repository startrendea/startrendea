import hashlib, secrets, base64, json
from datetime import datetime, timedelta
from typing import Optional, Tuple
from jose import jwt
from passlib.context import CryptContext
from cryptography.hazmat.primitives import hashes, serialization
from cryptography.hazmat.primitives.asymmetric import rsa, padding
from sqlalchemy.orm import Session
from app.core.config import settings
from app.models.models import SigningKey

pwd_context = CryptContext(schemes=["argon2"], deprecated="auto")

def hash_password(pw: str) -> str: return pwd_context.hash(pw)
def verify_password(pw: str, hashed: str) -> bool: return pwd_context.verify(pw, hashed)

def create_access_token(data: dict, expires_minutes: int = None) -> str:
    to_encode = data.copy()
    exp = datetime.utcnow() + timedelta(minutes=expires_minutes or settings.JWT_EXP_MINUTES)
    to_encode.update({"exp": exp})
    return jwt.encode(to_encode, settings.JWT_SECRET, algorithm=settings.JWT_ALG)

def decode_access_token(token: str) -> Optional[dict]:
    try:
        return jwt.decode(token, settings.JWT_SECRET, algorithms=[settings.JWT_ALG])
    except Exception:
        return None

def canonical_broker(name: str) -> str:
    return " ".join((name or "").strip().lower().replace(",", " ").replace(".", " ").split())

def make_fingerprint(account_login: str, broker_company: str) -> str:
    raw = f"{str(account_login).strip()}|{canonical_broker(broker_company)}"
    return hashlib.sha256(raw.encode("utf-8")).hexdigest()

def hash_license_key(key: str) -> str:
    return hashlib.sha256(("STARTREND_LIC_V1:" + key.strip()).encode("utf-8")).hexdigest()

def generate_license_key(product_code: str) -> str:
    alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"
    groups = ["".join(secrets.choice(alphabet) for _ in range(4)) for _ in range(4)]
    return f"{product_code.upper()}-" + "-".join(groups)

def b64url(b: bytes) -> str:
    return base64.urlsafe_b64encode(b).rstrip(b"=").decode("ascii")

def get_or_create_signing_key(db: Session) -> SigningKey:
    key = db.query(SigningKey).filter(SigningKey.active == True).first()
    if key: return key
    private_key = rsa.generate_private_key(public_exponent=65537, key_size=2048)
    priv_pem = private_key.private_bytes(
        encoding=serialization.Encoding.PEM,
        format=serialization.PrivateFormat.PKCS8,
        encryption_algorithm=serialization.NoEncryption(),
    ).decode("utf-8")
    pub_pem = private_key.public_key().public_bytes(
        encoding=serialization.Encoding.PEM,
        format=serialization.PublicFormat.SubjectPublicKeyInfo,
    ).decode("utf-8")
    kid = "kid_" + secrets.token_hex(6)
    key = SigningKey(kid=kid, public_key_pem=pub_pem, private_key_pem=priv_pem, active=True)
    db.add(key); db.commit(); db.refresh(key)
    return key

def sign_authorization_token(db: Session, payload: dict) -> Tuple[str, str]:
    key = get_or_create_signing_key(db)
    payload = dict(payload)
    payload.setdefault("v", 1)
    payload.setdefault("kid", key.kid)
    payload_b64 = b64url(json.dumps(payload, separators=(",", ":"), sort_keys=True).encode("utf-8"))
    priv = serialization.load_pem_private_key(key.private_key_pem.encode("utf-8"), password=None)
    sig = priv.sign(payload_b64.encode("ascii"), padding.PKCS1v15(), hashes.SHA256())
    return payload_b64 + "." + b64url(sig), key.public_key_pem
