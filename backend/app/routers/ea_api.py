from fastapi import APIRouter, Depends, HTTPException, Request
from pydantic import BaseModel
from sqlalchemy.orm import Session
from datetime import datetime, timedelta
from app.db import get_db
from app.core.security import (
    hash_license_key, make_fingerprint, sign_authorization_token, canonical_broker
)
from app.models.models import (
    License, LicenseStatus, Activation, ActivationStatus, BindingStatus,
    EAProduct, Application, AppStatus
)

router = APIRouter(prefix="/ea", tags=["ea"])

def _validate_license(db, license_key: str, product_code: str, account_login: str, broker_company: str):
    """
    STRICT validation — a license key only works if:
      1. The key exists in DB (hash matches) — i.e. it was issued by admin
      2. The parent application (if any) is APPROVED
      3. Product code matches
      4. Status is active (not suspended / revoked / expired)
      5. Not past expiry date
      6. binding_status == bound_active (account assigned)
      7. Bound MT5 account matches the EA's MT5 account
      8. Bound broker company matches (canonicalized)
    """
    key_hash = hash_license_key(license_key)
    lic = db.query(License).filter(License.license_key_hash == key_hash).first()
    if not lic:
        raise HTTPException(400, "Invalid license key")
    if lic.application_id:
        app_obj = db.query(Application).filter(Application.id == lic.application_id).first()
        if not app_obj or app_obj.status != AppStatus.approved:
            raise HTTPException(403, "License is not approved. Only admin-approved licenses can activate the EA.")
    prod = db.query(EAProduct).filter(EAProduct.id == lic.product_id).first()
    if not prod or prod.code.upper() != product_code.upper():
        raise HTTPException(400, "Wrong EA product for this license key")
    if lic.status == LicenseStatus.suspended: raise HTTPException(403, "License suspended")
    if lic.status == LicenseStatus.revoked: raise HTTPException(403, "License revoked")
    if lic.status == LicenseStatus.expired or (lic.expires_at and lic.expires_at < datetime.utcnow()):
        raise HTTPException(403, "License expired")
    if lic.binding_status == BindingStatus.unbound:
        raise HTTPException(403, "License is not yet assigned to an account. Assign it in the customer portal first.")
    if lic.binding_status == BindingStatus.bound_pending:
        raise HTTPException(403, "License binding is pending admin verification")
    if lic.binding_status != BindingStatus.bound_active:
        raise HTTPException(403, "License binding is not active")
    if str(lic.bound_account or "").strip() != str(account_login).strip():
        raise HTTPException(403, "License is bound to a different MT5 account")
    if canonical_broker(lic.bound_broker or "") != canonical_broker(broker_company):
        raise HTTPException(403, "License is bound to a different broker")
    return lic, prod

class ActivateIn(BaseModel):
    license_key: str
    product_code: str
    account_login: str
    broker_company: str
    broker_server: str = ""
    account_type: int = 0
    ea_version: str = "1.0.0"

@router.post("/activate")
def activate_ea(data: ActivateIn, request: Request, db: Session = Depends(get_db)):
    lic, prod = _validate_license(db, data.license_key, data.product_code, data.account_login, data.broker_company)
    fp = make_fingerprint(data.account_login, data.broker_company)
    existing = db.query(Activation).filter(
        Activation.license_id == lic.id,
        Activation.account_fingerprint == fp,
        Activation.activation_status == ActivationStatus.active,
    ).first()

    if existing:
        act = existing
        act.ea_version = data.ea_version
        act.last_verified_at = datetime.utcnow()
    else:
        active_count = db.query(Activation).filter(
            Activation.license_id == lic.id,
            Activation.activation_status == ActivationStatus.active,
        ).count()
        if lic.account_limit > 0 and active_count >= lic.account_limit:
            raise HTTPException(403, "Account limit reached for this license")
        act = Activation(
            license_id=lic.id, product_id=prod.id,
            account_login=data.account_login, account_company=data.broker_company,
            account_server=data.broker_server, account_fingerprint=fp,
            account_type=data.account_type, ea_version=data.ea_version,
            activation_status=ActivationStatus.active,
            ip_address=request.client.host if request.client else "",
            last_verified_at=datetime.utcnow(), last_heartbeat_at=datetime.utcnow(),
        )
        db.add(act)
    db.commit(); db.refresh(act)

    now = datetime.utcnow()
    token, pub_pem = sign_authorization_token(db, {
        "license_id": lic.id, "product_code": prod.code,
        "account_fingerprint": fp, "activation_id": act.id,
        "iat": int(now.timestamp()),
        "exp": int((now + timedelta(hours=24)).timestamp()),
        "grace_exp": int((now + timedelta(hours=72)).timestamp()),
        "can_open": 1, "can_manage": 1,
    })
    return {
        "status": "activated", "message": "License activated successfully",
        "token": token, "public_key_pem": pub_pem,
        "activation_id": act.id, "grace_hours": 72,
    }

class VerifyIn(BaseModel):
    license_key: str = ""
    product_code: str
    account_login: str
    broker_company: str
    broker_server: str = ""
    ea_version: str = "1.0.0"
    activation_id: int = 0

@router.post("/verify")
def verify_ea(data: VerifyIn, db: Session = Depends(get_db)):
    if not data.license_key:
        act = db.query(Activation).filter(Activation.id == data.activation_id).first()
        if not act: raise HTTPException(400, "Missing license key / activation")
        lic = db.query(License).filter(License.id == act.license_id).first()
    else:
        lic, _ = _validate_license(db, data.license_key, data.product_code, data.account_login, data.broker_company)
        fp = make_fingerprint(data.account_login, data.broker_company)
        act = db.query(Activation).filter(
            Activation.license_id == lic.id,
            Activation.account_fingerprint == fp,
            Activation.activation_status == ActivationStatus.active,
        ).first()
    if not lic or not act: raise HTTPException(403, "No active activation found")
    if lic.status != LicenseStatus.active: raise HTTPException(403, f"License {lic.status.value}")
    if lic.binding_status != BindingStatus.bound_active:
        raise HTTPException(403, "License binding is not active")
    prod = db.query(EAProduct).filter(EAProduct.id == lic.product_id).first()
    act.last_verified_at = datetime.utcnow()
    db.commit()
    now = datetime.utcnow()
    token, pub_pem = sign_authorization_token(db, {
        "license_id": lic.id, "product_code": prod.code,
        "account_fingerprint": act.account_fingerprint, "activation_id": act.id,
        "iat": int(now.timestamp()),
        "exp": int((now + timedelta(hours=24)).timestamp()),
        "grace_exp": int((now + timedelta(hours=72)).timestamp()),
        "can_open": 1, "can_manage": 1,
    })
    return {"status": "valid", "token": token, "public_key_pem": pub_pem}

class HeartbeatIn(BaseModel):
    activation_id: int
    license_key: str = ""

@router.post("/heartbeat")
def heartbeat(data: HeartbeatIn, db: Session = Depends(get_db)):
    act = db.query(Activation).filter(
        Activation.id == data.activation_id,
        Activation.activation_status == ActivationStatus.active,
    ).first()
    if not act: raise HTTPException(403, "Activation not active")
    lic = db.query(License).filter(License.id == act.license_id).first()
    if not lic or lic.status != LicenseStatus.active:
        raise HTTPException(403, "License not active")
    act.last_heartbeat_at = datetime.utcnow()
    db.commit()
    return {"ok": True}

@router.get("/product-info/{code}")
def product_info(code: str, db: Session = Depends(get_db)):
    p = db.query(EAProduct).filter(EAProduct.code == code.upper()).first()
    if not p: raise HTTPException(404, "Product not found")
    return {"code": p.code, "name": p.name, "version": p.version,
            "min_supported_version": p.min_supported_version, "description": p.description}
