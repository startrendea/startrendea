from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, EmailStr
from sqlalchemy.orm import Session
from app.db import get_db
from app.core.deps import get_current_user, require_admin
from app.models.models import (
    License, LicenseStatus, BindingStatus, Activation, ActivationStatus,
    EAProduct, User, AuditLog, Application, AppStatus
)
from app.services.email_service import send_email, account_bound_confirmation_html
from app.core.config import settings

router = APIRouter(prefix="/licenses", tags=["licenses"])

@router.get("/my")
def my_licenses(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    rows = db.query(License).filter(License.user_id == user.id).order_by(License.id.desc()).all()
    out = []
    for l in rows:
        p = db.query(EAProduct).filter(EAProduct.id == l.product_id).first()
        acts = db.query(Activation).filter(
            Activation.license_id == l.id,
            Activation.activation_status == ActivationStatus.active
        ).all()
        out.append({
            "id": l.id, "product_id": l.product_id,
            "product_name": p.name if p else "", "product_code": p.code if p else "",
            "product_license_mode": (p.license_mode.value if p and hasattr(p.license_mode, "value") else (p.license_mode if p else "")),
            "bound_account": l.bound_account or "",
            "bound_broker": l.bound_broker or "",
            "bound_broker_email": l.bound_broker_email or "",
            "binding_status": l.binding_status.value if l.binding_status else "unbound",
            "license_type": l.license_type.value,
            "status": l.status.value,
            "account_limit": l.account_limit,
            "active_count": len(acts),
            "expires_at": l.expires_at.isoformat() if l.expires_at else None,
            "created_at": l.created_at.isoformat(),
        })
    return out

@router.get("/admin/list")
def admin_list_licenses(db: Session = Depends(get_db), admin: User = Depends(require_admin)):
    rows = db.query(License).order_by(License.id.desc()).all()
    return [{
        "id": l.id, "user_id": l.user_id, "product_id": l.product_id,
        "bound_account": l.bound_account or "", "bound_broker": l.bound_broker or "",
        "bound_broker_email": l.bound_broker_email or "",
        "binding_status": l.binding_status.value if l.binding_status else "unbound",
        "status": l.status.value, "account_limit": l.account_limit,
        "created_at": l.created_at.isoformat(),
    } for l in rows]

@router.post("/{license_id}/suspend")
def suspend_license(license_id: int, db: Session = Depends(get_db), admin: User = Depends(require_admin)):
    l = db.query(License).filter(License.id == license_id).first()
    if not l: raise HTTPException(404, "Not found")
    l.status = LicenseStatus.suspended
    db.add(AuditLog(actor_id=admin.id, action="license_suspended", target_type="license", target_id=str(l.id)))
    db.commit()
    return {"ok": True}

@router.post("/{license_id}/revoke")
def revoke_license(license_id: int, db: Session = Depends(get_db), admin: User = Depends(require_admin)):
    l = db.query(License).filter(License.id == license_id).first()
    if not l: raise HTTPException(404, "Not found")
    l.status = LicenseStatus.revoked
    db.add(AuditLog(actor_id=admin.id, action="license_revoked", target_type="license", target_id=str(l.id)))
    db.commit()
    return {"ok": True}

class AssignAccountIn(BaseModel):
    mt5_account: str
    broker_company: str
    broker_email: EmailStr

@router.post("/{license_id}/assign-account")
async def assign_account_to_unbound_license(
    license_id: int, data: AssignAccountIn,
    db: Session = Depends(get_db), user: User = Depends(get_current_user),
):
    l = db.query(License).filter(License.id == license_id, License.user_id == user.id).first()
    if not l: raise HTTPException(404, "License not found")
    if l.binding_status != BindingStatus.unbound:
        raise HTTPException(400, f"License is already {l.binding_status.value}")
    if l.status != LicenseStatus.active:
        raise HTTPException(400, f"License is {l.status.value} — cannot assign account")
    # Ensure parent application is approved (defense in depth)
    if l.application_id:
        app = db.query(Application).filter(Application.id == l.application_id).first()
        if app and app.status != AppStatus.approved:
            raise HTTPException(400, "Parent application is not approved — cannot assign account")
    p = db.query(EAProduct).filter(EAProduct.id == l.product_id).first()
    if not p: raise HTTPException(400, "Product missing")
    mode_val = p.license_mode.value if hasattr(p.license_mode, "value") else str(p.license_mode)
    if mode_val == "free_ib":
        raise HTTPException(400, "Free-via-IB licenses must be bound through the application workflow (IB verification by admin). Please submit a new Free EA application with the account you want to use.")
    l.bound_account = data.mt5_account.strip()
    l.bound_broker = data.broker_company.strip()
    l.bound_broker_email = str(data.broker_email).strip().lower()
    l.binding_status = BindingStatus.bound_active
    db.add(AuditLog(actor_id=user.id, action="license_account_assigned",
                    target_type="license", target_id=str(l.id),
                    details=f"Account {l.bound_account} · {l.bound_broker} · {l.bound_broker_email}"))
    db.commit()
    try:
        html = account_bound_confirmation_html(
            user_name=user.full_name or user.email,
            product_name=p.name,
            mt5_account=l.bound_account, broker=l.bound_broker, broker_email=l.bound_broker_email,
            api_url=settings.LICENSE_API_BASE,
        )
        await send_email(user.email, f"STARTREND — Account assigned to license #{l.id}", html)
    except Exception as e:
        print("Email error:", e)
    return {"ok": True, "license_id": l.id, "binding_status": "bound_active",
            "bound_account": l.bound_account, "bound_broker": l.bound_broker}
