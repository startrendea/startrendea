from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from sqlalchemy.orm import Session
from typing import Optional
import os, uuid, json
from datetime import datetime
from app.db import get_db
from app.core.deps import get_current_user, require_admin
from app.core.config import settings
from app.models.models import (
    Application, ApplicationAccount, EAProduct, LicensePlan,
    AppMode, AppStatus, LicenseMode, User, AuditLog
)

router = APIRouter(prefix="/applications", tags=["applications"])

def _clean_accounts(accounts_list, max_count):
    cleaned = []
    for item in accounts_list:
        if not isinstance(item, dict): continue
        acc = (item.get("mt5_account") or "").strip()
        brk = (item.get("broker_company") or "").strip()
        em = (item.get("broker_email") or "").strip().lower()
        if not acc and not brk and not em: continue
        if not (acc and brk and em):
            raise HTTPException(400, "Each account row must have account, broker, and broker email.")
        cleaned.append({"mt5_account": acc, "broker_company": brk, "broker_email": em})
    if max_count is not None and len(cleaned) > max_count:
        raise HTTPException(400, f"You can add at most {max_count} account(s) for this package")
    return cleaned

@router.post("")
async def create_application(
    product_id: int = Form(...),
    mode: AppMode = Form(...),
    plan_id: Optional[int] = Form(None),
    accounts_json: Optional[str] = Form(None),
    mt5_account: Optional[str] = Form(None),
    broker_company: Optional[str] = Form(None),
    broker_email: Optional[str] = Form(None),
    payment_txid: Optional[str] = Form(None),
    payment_proof: Optional[UploadFile] = File(None),
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    product = db.query(EAProduct).filter(EAProduct.id == product_id, EAProduct.active == True).first()
    if not product: raise HTTPException(404, "Product not found or inactive")
    if mode == AppMode.free and product.license_mode == LicenseMode.paid:
        raise HTTPException(400, "This EA is paid only")
    if mode == AppMode.paid and product.license_mode == LicenseMode.free_ib:
        raise HTTPException(400, "This EA is free-via-IB only")

    plan = None
    if mode == AppMode.paid:
        if not plan_id:
            raise HTTPException(400, "Please select a subscription package for this paid EA")
        plan = db.query(LicensePlan).filter(
            LicensePlan.id == plan_id,
            LicensePlan.product_id == product.id,
            LicensePlan.active == True,
        ).first()
        if not plan: raise HTTPException(400, "Selected subscription package is invalid or inactive for this EA")
        quantity = plan.license_quantity
        max_accounts = plan.license_quantity
    else:
        quantity = 1; max_accounts = 1

    accounts_list = []
    if accounts_json:
        try:
            parsed = json.loads(accounts_json)
            if isinstance(parsed, list): accounts_list = parsed
        except Exception:
            raise HTTPException(400, "Invalid accounts_json payload")
    if (not accounts_list) and (mt5_account or broker_company or broker_email):
        accounts_list.append({"mt5_account": mt5_account or "", "broker_company": broker_company or "", "broker_email": broker_email or ""})
    cleaned = _clean_accounts(accounts_list, max_accounts)
    if mode == AppMode.free and len(cleaned) != 1:
        raise HTTPException(400, "Free EA applications require exactly 1 account with broker and broker email")

    proof_path = None
    if mode == AppMode.paid:
        if not payment_proof:
            raise HTTPException(400, "Payment screenshot is required for paid EA applications")
        os.makedirs(settings.UPLOAD_DIR + "/payments", exist_ok=True)
        ext = os.path.splitext(payment_proof.filename)[1].lower()
        if ext not in (".png", ".jpg", ".jpeg", ".webp", ".pdf"):
            raise HTTPException(400, "Invalid screenshot file type (png, jpg, webp, pdf)")
        fname = f"{uuid.uuid4().hex}{ext}"
        path = f"{settings.UPLOAD_DIR}/payments/{fname}"
        content = await payment_proof.read()
        if len(content) > 10 * 1024 * 1024:
            raise HTTPException(400, "File too large (max 10MB)")
        with open(path, "wb") as f: f.write(content)
        proof_path = f"/uploads/payments/{fname}"

    first_account = cleaned[0] if cleaned else {"mt5_account": "", "broker_company": "", "broker_email": ""}
    app_obj = Application(
        user_id=user.id, product_id=product.id, mode=mode, quantity=quantity,
        plan_id=plan.id if plan else None, plan_name=plan.name if plan else "",
        plan_license_quantity=plan.license_quantity if plan else 1,
        plan_price_usd=plan.price_usd if plan else 0,
        mt5_account=first_account["mt5_account"] or None,
        broker_company=first_account["broker_company"] or None,
        broker_email=first_account["broker_email"] or None,
        payment_proof_path=proof_path, payment_txid=payment_txid,
        status=AppStatus.pending, verification_checked=False,
    )
    db.add(app_obj); db.commit(); db.refresh(app_obj)

    for a in cleaned:
        db.add(ApplicationAccount(
            application_id=app_obj.id, mt5_account=a["mt5_account"],
            broker_company=a["broker_company"], broker_email=a["broker_email"], status="pending",
        ))
    db.commit()

    return {
        "ok": True, "application_id": app_obj.id, "status": app_obj.status.value,
        "plan_name": app_obj.plan_name, "license_quantity": app_obj.plan_license_quantity,
        "accounts_submitted": len(cleaned),
        "accounts_unassigned_now": max(0, (plan.license_quantity if plan else 1) - len(cleaned)) if mode == AppMode.paid else 0,
    }

@router.get("/my")
def my_applications(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    rows = db.query(Application).filter(Application.user_id == user.id).order_by(Application.id.desc()).all()
    out = []
    for a in rows:
        p = db.query(EAProduct).filter(EAProduct.id == a.product_id).first()
        accts = db.query(ApplicationAccount).filter(ApplicationAccount.application_id == a.id).all()
        out.append({
            "id": a.id, "product_id": a.product_id,
            "product_name": p.name if p else "", "product_code": p.code if p else "",
            "mode": a.mode.value, "plan_id": a.plan_id, "plan_name": a.plan_name or "",
            "license_quantity": a.plan_license_quantity if a.mode == AppMode.paid else 1,
            "plan_price_usd": a.plan_price_usd if a.mode == AppMode.paid else 0,
            "mt5_account": a.mt5_account or "", "broker_company": a.broker_company or "",
            "broker_email": a.broker_email or "",
            "accounts": [
                {"id": x.id, "mt5_account": x.mt5_account, "broker_company": x.broker_company,
                 "broker_email": x.broker_email, "status": x.status, "bound_license_id": x.bound_license_id}
                for x in accts
            ],
            "payment_proof_path": a.payment_proof_path, "status": a.status.value,
            "admin_note": a.admin_note, "created_at": a.created_at.isoformat(),
        })
    return out

@router.get("/admin/list")
def admin_list_applications(db: Session = Depends(get_db), admin: User = Depends(require_admin)):
    rows = db.query(Application).order_by(Application.id.desc()).all()
    out = []
    for a in rows:
        u = db.query(User).filter(User.id == a.user_id).first()
        p = db.query(EAProduct).filter(EAProduct.id == a.product_id).first()
        accts = db.query(ApplicationAccount).filter(ApplicationAccount.application_id == a.id).all()
        out.append({
            "id": a.id, "user_email": u.email if u else "", "user_name": u.full_name if u else "",
            "product_name": p.name if p else "", "product_code": p.code if p else "",
            "mode": a.mode.value, "plan_id": a.plan_id, "plan_name": a.plan_name or "",
            "license_quantity": a.plan_license_quantity if a.mode == AppMode.paid else 1,
            "plan_price_usd": a.plan_price_usd if a.mode == AppMode.paid else 0,
            "quantity": a.quantity,
            "mt5_account": a.mt5_account or "", "broker_company": a.broker_company or "",
            "broker_email": a.broker_email or "",
            "accounts": [
                {"id": x.id, "mt5_account": x.mt5_account, "broker_company": x.broker_company,
                 "broker_email": x.broker_email, "status": x.status, "bound_license_id": x.bound_license_id}
                for x in accts
            ],
            "payment_proof_path": a.payment_proof_path, "payment_txid": a.payment_txid,
            "status": a.status.value, "admin_note": a.admin_note,
            "verification_checked": bool(a.verification_checked),
            "verification_checked_at": a.verification_checked_at.isoformat() if a.verification_checked_at else None,
            "verification_note": a.verification_note or "",
            "created_at": a.created_at.isoformat(),
        })
    return out

@router.post("/{app_id}/verify")
def verify_application(app_id: int, body: dict, db: Session = Depends(get_db), admin: User = Depends(require_admin)):
    a = db.query(Application).filter(Application.id == app_id).first()
    if not a: raise HTTPException(404, "Application not found")
    if a.status != AppStatus.pending:
        raise HTTPException(400, f"Application is already {a.status.value}")
    a.verification_checked = True
    a.verification_checked_at = datetime.utcnow()
    a.verification_checked_by = admin.id
    a.verification_note = (body or {}).get("note", "") or ""
    for x in db.query(ApplicationAccount).filter(ApplicationAccount.application_id == a.id).all():
        x.status = "verified"
    db.add(AuditLog(actor_id=admin.id, action="application_verified",
                    target_type="application", target_id=str(a.id), details=a.verification_note))
    db.commit()
    return {"ok": True}

@router.post("/{app_id}/unverify")
def unverify_application(app_id: int, db: Session = Depends(get_db), admin: User = Depends(require_admin)):
    a = db.query(Application).filter(Application.id == app_id).first()
    if not a: raise HTTPException(404, "Application not found")
    a.verification_checked = False
    a.verification_checked_at = None
    a.verification_checked_by = None
    a.verification_note = ""
    db.add(AuditLog(actor_id=admin.id, action="application_unverified",
                    target_type="application", target_id=str(a.id)))
    db.commit()
    return {"ok": True}

@router.post("/{app_id}/reject")
def reject_application(app_id: int, body: dict, db: Session = Depends(get_db), admin: User = Depends(require_admin)):
    a = db.query(Application).filter(Application.id == app_id).first()
    if not a: raise HTTPException(404, "Application not found")
    a.status = AppStatus.rejected
    a.admin_note = body.get("note", "Rejected by admin")
    a.reviewed_by = admin.id; a.reviewed_at = datetime.utcnow()
    db.add(AuditLog(actor_id=admin.id, action="application_rejected",
                    target_type="application", target_id=str(a.id), details=a.admin_note))
    db.commit()
    return {"ok": True}
