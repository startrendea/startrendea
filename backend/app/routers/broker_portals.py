from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session
from app.db import get_db
from app.core.deps import require_admin
from app.models.models import BrokerPortal

router = APIRouter(prefix="/admin/broker-portals", tags=["broker-portals"])

class PortalIn(BaseModel):
    broker_name: str
    portal_url: str = ""
    portal_notes: str = ""
    active: bool = True

@router.get("")
def list_portals(db: Session = Depends(get_db), admin=Depends(require_admin)):
    return db.query(BrokerPortal).order_by(BrokerPortal.broker_name.asc()).all()

@router.post("")
def create_portal(data: PortalIn, db: Session = Depends(get_db), admin=Depends(require_admin)):
    name = data.broker_name.strip()
    if not name: raise HTTPException(400, "Broker name required")
    if db.query(BrokerPortal).filter(BrokerPortal.broker_name.ilike(name)).first():
        raise HTTPException(400, "A broker portal already exists for this broker name")
    p = BrokerPortal(broker_name=name, portal_url=data.portal_url.strip(),
                     portal_notes=data.portal_notes, active=data.active)
    db.add(p); db.commit(); db.refresh(p)
    return p

@router.patch("/{portal_id}")
def update_portal(portal_id: int, data: dict, db: Session = Depends(get_db), admin=Depends(require_admin)):
    p = db.query(BrokerPortal).filter(BrokerPortal.id == portal_id).first()
    if not p: raise HTTPException(404, "Not found")
    for k in ("broker_name", "portal_url", "portal_notes", "active"):
        if k in data: setattr(p, k, data[k])
    db.commit(); db.refresh(p)
    return p

@router.delete("/{portal_id}")
def delete_portal(portal_id: int, db: Session = Depends(get_db), admin=Depends(require_admin)):
    p = db.query(BrokerPortal).filter(BrokerPortal.id == portal_id).first()
    if not p: raise HTTPException(404, "Not found")
    db.delete(p); db.commit()
    return {"ok": True}
