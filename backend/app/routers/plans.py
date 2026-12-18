from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel
from typing import Optional
from sqlalchemy.orm import Session
from app.db import get_db
from app.core.deps import require_admin
from app.models.models import LicensePlan, EAProduct

router = APIRouter(prefix="/admin/plans", tags=["admin-plans"])

class PlanIn(BaseModel):
    product_id: int
    name: str
    license_quantity: int = 1
    price_usd: float = 0
    description: str = ""
    active: bool = True

def serialize(p: LicensePlan):
    return {"id": p.id, "product_id": p.product_id, "name": p.name,
            "license_quantity": p.license_quantity, "price_usd": p.price_usd,
            "description": p.description, "active": p.active}

@router.get("")
def list_plans(product_id: Optional[int] = Query(None), db: Session = Depends(get_db), admin=Depends(require_admin)):
    q = db.query(LicensePlan)
    if product_id: q = q.filter(LicensePlan.product_id == product_id)
    rows = q.order_by(LicensePlan.product_id.asc(), LicensePlan.license_quantity.asc()).all()
    return [serialize(r) for r in rows]

@router.post("")
def create_plan(data: PlanIn, db: Session = Depends(get_db), admin=Depends(require_admin)):
    product = db.query(EAProduct).filter(EAProduct.id == data.product_id).first()
    if not product: raise HTTPException(404, "Product not found")
    if not data.name.strip(): raise HTTPException(400, "Plan name required")
    if data.license_quantity < 1: raise HTTPException(400, "license_quantity must be >= 1")
    exists = db.query(LicensePlan).filter(
        LicensePlan.product_id == data.product_id,
        LicensePlan.name.ilike(data.name.strip()),
    ).first()
    if exists: raise HTTPException(400, "A plan with this name already exists for this product")
    pl = LicensePlan(product_id=data.product_id, name=data.name.strip(),
                     license_quantity=data.license_quantity, price_usd=data.price_usd,
                     description=data.description, active=data.active)
    db.add(pl); db.commit(); db.refresh(pl)
    return serialize(pl)

@router.patch("/{plan_id}")
def update_plan(plan_id: int, data: dict, db: Session = Depends(get_db), admin=Depends(require_admin)):
    pl = db.query(LicensePlan).filter(LicensePlan.id == plan_id).first()
    if not pl: raise HTTPException(404, "Plan not found")
    for k in ("name", "license_quantity", "price_usd", "description", "active"):
        if k in data: setattr(pl, k, data[k])
    if pl.license_quantity < 1: raise HTTPException(400, "license_quantity must be >= 1")
    db.commit(); db.refresh(pl)
    return serialize(pl)

@router.delete("/{plan_id}")
def delete_plan(plan_id: int, db: Session = Depends(get_db), admin=Depends(require_admin)):
    pl = db.query(LicensePlan).filter(LicensePlan.id == plan_id).first()
    if not pl: raise HTTPException(404, "Plan not found")
    db.delete(pl); db.commit()
    return {"ok": True}
