from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from typing import List
from sqlalchemy.orm import Session
from app.db import get_db
from app.models.models import EAProduct, LicensePlan, LicenseMode
from app.core.deps import require_admin

router = APIRouter(prefix="/products", tags=["products"])

class ProductIn(BaseModel):
    code: str
    name: str
    description: str = ""
    version: str = "1.0.0"
    min_supported_version: str = "1.0.0"
    license_mode: LicenseMode = LicenseMode.both
    price_usd: float = 0
    default_account_limit: int = 1
    active: bool = True

def serialize_product(p: EAProduct, plans: List[LicensePlan]):
    return {
        "id": p.id, "code": p.code, "name": p.name, "description": p.description,
        "version": p.version, "min_supported_version": p.min_supported_version,
        "license_mode": p.license_mode.value if hasattr(p.license_mode, "value") else p.license_mode,
        "price_usd": p.price_usd, "default_account_limit": p.default_account_limit,
        "active": p.active,
        "plans": [
            {"id": pl.id, "name": pl.name, "license_quantity": pl.license_quantity,
             "price_usd": pl.price_usd, "description": pl.description, "active": pl.active}
            for pl in plans
        ],
    }

@router.get("")
def list_products(db: Session = Depends(get_db)):
    products = db.query(EAProduct).order_by(EAProduct.id.asc()).all()
    out = []
    for p in products:
        plans = db.query(LicensePlan).filter(LicensePlan.product_id == p.id, LicensePlan.active == True)\
            .order_by(LicensePlan.license_quantity.asc(), LicensePlan.price_usd.asc()).all()
        out.append(serialize_product(p, plans))
    return out

@router.get("/{product_id}/plans")
def product_plans(product_id: int, db: Session = Depends(get_db)):
    p = db.query(EAProduct).filter(EAProduct.id == product_id, EAProduct.active == True).first()
    if not p: raise HTTPException(404, "Product not found")
    plans = db.query(LicensePlan).filter(LicensePlan.product_id == product_id, LicensePlan.active == True)\
        .order_by(LicensePlan.license_quantity.asc(), LicensePlan.price_usd.asc()).all()
    return [
        {"id": pl.id, "product_id": pl.product_id, "name": pl.name,
         "license_quantity": pl.license_quantity, "price_usd": pl.price_usd, "description": pl.description}
        for pl in plans
    ]

@router.post("")
def create_product(data: ProductIn, db: Session = Depends(get_db), admin=Depends(require_admin)):
    if db.query(EAProduct).filter(EAProduct.code == data.code.upper()).first():
        raise HTTPException(400, "Product code already exists")
    p = EAProduct(code=data.code.upper(), name=data.name, description=data.description,
                  version=data.version, min_supported_version=data.min_supported_version,
                  license_mode=data.license_mode, price_usd=data.price_usd,
                  default_account_limit=data.default_account_limit, active=data.active)
    db.add(p); db.commit(); db.refresh(p)
    return serialize_product(p, [])

@router.patch("/{product_id}")
def update_product(product_id: int, data: dict, db: Session = Depends(get_db), admin=Depends(require_admin)):
    p = db.query(EAProduct).filter(EAProduct.id == product_id).first()
    if not p: raise HTTPException(404, "Product not found")
    for k in ("name", "description", "version", "min_supported_version", "price_usd", "default_account_limit", "active"):
        if k in data: setattr(p, k, data[k])
    db.commit(); db.refresh(p)
    plans = db.query(LicensePlan).filter(LicensePlan.product_id == p.id, LicensePlan.active == True).all()
    return serialize_product(p, plans)
