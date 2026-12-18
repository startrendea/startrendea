from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.db import get_db
from app.core.deps import require_admin
from app.models.models import AuditLog

router = APIRouter(prefix="/admin/audit", tags=["admin-audit"])

@router.get("")
def list_audit(limit: int = 200, db: Session = Depends(get_db), admin=Depends(require_admin)):
    rows = db.query(AuditLog).order_by(AuditLog.id.desc()).limit(min(limit, 500)).all()
    return [{
        "id": r.id, "actor_id": r.actor_id, "action": r.action,
        "target_type": r.target_type, "target_id": r.target_id,
        "details": r.details, "ip": r.ip,
        "created_at": r.created_at.isoformat(),
    } for r in rows]
