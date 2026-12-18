from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from datetime import datetime
from app.db import get_db
from app.core.deps import require_admin
from app.core.security import generate_license_key, hash_license_key
from app.models.models import (
    Application, ApplicationAccount, EAProduct, License, LicenseStatus, LicenseType,
    BindingStatus, AppStatus, AppMode, User, AuditLog
)
from app.services.email_service import send_email, license_issued_html
from app.core.config import settings

router = APIRouter(prefix="/admin/applications", tags=["admin-approval"])

@router.post("/{app_id}/approve")
async def approve_application(app_id: int, db: Session = Depends(get_db), admin: User = Depends(require_admin)):
    app_obj = db.query(Application).filter(Application.id == app_id).first()
    if not app_obj: raise HTTPException(404, "Application not found")
    if app_obj.status != AppStatus.pending:
        raise HTTPException(400, f"Application already {app_obj.status.value}")
    if not app_obj.verification_checked:
        if app_obj.mode == AppMode.free:
            raise HTTPException(400, "Verification required: check the broker partner portal (IB report) for this MT5 account, then mark this application as Verified before approving.")
        raise HTTPException(400, "Verification required: check the payment screenshot and confirm the payment matches this package, then mark this application as Verified before approving.")

    product = db.query(EAProduct).filter(EAProduct.id == app_obj.product_id).first()
    customer = db.query(User).filter(User.id == app_obj.user_id).first()
    if not product or not customer: raise HTTPException(400, "Invalid application references")

    qty = (app_obj.plan_license_quantity or app_obj.quantity or 1) if app_obj.mode == AppMode.paid else 1
    if qty < 1: raise HTTPException(400, "Invalid license quantity")

    accts = db.query(ApplicationAccount).filter(ApplicationAccount.application_id == app_obj.id).order_by(ApplicationAccount.id.asc()).all()
    key_entries = []
    package_label = app_obj.plan_name or (f"{qty} License(s)" if app_obj.mode == AppMode.paid else "Free EA")
    package_price = app_obj.plan_price_usd or 0

    for i in range(qty):
        key = generate_license_key(product.code)
        key_hash = hash_license_key(key)
        account_row = accts[i] if i < len(accts) else None

        if account_row:
            binding_status = BindingStatus.bound_active
            bound_account = account_row.mt5_account
            bound_broker = account_row.broker_company
            bound_email = account_row.broker_email
        else:
            binding_status = BindingStatus.unbound
            bound_account = bound_broker = bound_email = None

        lic = License(
            license_key_hash=key_hash, license_key_prefix=key[:10] + "…",
            user_id=customer.id, product_id=product.id, application_id=app_obj.id,
            bound_account=bound_account, bound_broker=bound_broker, bound_broker_email=bound_email,
            binding_status=binding_status, license_type=LicenseType.lifetime,
            status=LicenseStatus.active,
            account_limit=max(1, product.default_account_limit or 1),
            created_by=admin.id,
            notes=(f"Approved application #{app_obj.id} ({app_obj.mode.value}) · "
                   f"Package: {package_label} · ${package_price} · Binding: {binding_status.value}."),
        )
        db.add(lic); db.flush()
        if account_row:
            account_row.bound_license_id = lic.id
            account_row.status = "bound"
        key_entries.append({
            "key": key, "license_id": lic.id, "binding_status": binding_status.value,
            "bound_account": bound_account, "bound_broker": bound_broker, "bound_broker_email": bound_email,
        })

    app_obj.status = AppStatus.approved
    app_obj.reviewed_by = admin.id
    app_obj.reviewed_at = datetime.utcnow()
    bound_count = sum(1 for k in key_entries if k["binding_status"] == "bound_active")
    unbound_count = len(key_entries) - bound_count
    db.add(AuditLog(actor_id=admin.id, action="application_approved",
                    target_type="application", target_id=str(app_obj.id),
                    details=f"Issued {len(key_entries)} key(s) for {product.code} to {customer.email}. Bound: {bound_count}, Unbound: {unbound_count}. Package: {package_label}."))
    db.commit()

    html = license_issued_html(
        user_name=customer.full_name or customer.email,
        product_name=f"{product.name} — {package_label}",
        keys=key_entries,
        api_url=settings.LICENSE_API_BASE,
    )
    try:
        await send_email(customer.email, f"Your STARTREND License Key(s) — {product.name}", html)
    except Exception as e:
        print("Email error:", e)

    return {
        "ok": True, "issued_count": len(key_entries),
        "bound_count": bound_count, "unbound_count": unbound_count,
        "plan_name": package_label, "plan_price_usd": package_price,
        "keys_shown_once": [k["key"] for k in key_entries],
        "keys_detail": key_entries,
        "note": "Email sent with bound/unbound status per key.",
    }
