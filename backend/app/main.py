import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from sqlalchemy import text
from app.db import engine, SessionLocal
from app.models.models import (
    Base, User, UserRole, EAProduct, BrokerPortal, LicensePlan, LicenseMode
)
from app.core.config import settings
from app.core.security import hash_password, get_or_create_signing_key
from app.routers import (
    auth, products, plans, applications, admin_approval,
    licenses, broker_portals, ea_api, audit
)

app = FastAPI(title="STARTREND License Management API", version="4.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
app.mount("/uploads", StaticFiles(directory=settings.UPLOAD_DIR), name="uploads")

app.include_router(auth.router, prefix="/api/v1")
app.include_router(products.router, prefix="/api/v1")
app.include_router(plans.router, prefix="/api/v1")
app.include_router(applications.router, prefix="/api/v1")
app.include_router(admin_approval.router, prefix="/api/v1")
app.include_router(licenses.router, prefix="/api/v1")
app.include_router(broker_portals.router, prefix="/api/v1")
app.include_router(ea_api.router, prefix="/api/v1")
app.include_router(audit.router, prefix="/api/v1")

def ensure_schema():
    with engine.begin() as conn:
        conn.execute(text("ALTER TABLE applications ADD COLUMN IF NOT EXISTS verification_checked BOOLEAN DEFAULT FALSE"))
        conn.execute(text("ALTER TABLE applications ADD COLUMN IF NOT EXISTS verification_checked_at TIMESTAMP"))
        conn.execute(text("ALTER TABLE applications ADD COLUMN IF NOT EXISTS verification_checked_by INTEGER"))
        conn.execute(text("ALTER TABLE applications ADD COLUMN IF NOT EXISTS verification_note TEXT DEFAULT ''"))
        conn.execute(text("ALTER TABLE applications ADD COLUMN IF NOT EXISTS plan_id INTEGER"))
        conn.execute(text("ALTER TABLE applications ADD COLUMN IF NOT EXISTS plan_name VARCHAR(255) DEFAULT ''"))
        conn.execute(text("ALTER TABLE applications ADD COLUMN IF NOT EXISTS plan_license_quantity INTEGER DEFAULT 1"))
        conn.execute(text("ALTER TABLE applications ADD COLUMN IF NOT EXISTS plan_price_usd DOUBLE PRECISION DEFAULT 0"))
        conn.execute(text("ALTER TABLE applications ALTER COLUMN mt5_account DROP NOT NULL"))
        conn.execute(text("ALTER TABLE applications ALTER COLUMN broker_company DROP NOT NULL"))
        conn.execute(text("ALTER TABLE applications ALTER COLUMN broker_email DROP NOT NULL"))
        conn.execute(text("ALTER TABLE licenses ALTER COLUMN bound_account DROP NOT NULL"))
        conn.execute(text("ALTER TABLE licenses ALTER COLUMN bound_broker DROP NOT NULL"))
        conn.execute(text("ALTER TABLE licenses ALTER COLUMN bound_broker_email DROP NOT NULL"))
        conn.execute(text("""
            DO $$ BEGIN
                CREATE TYPE bindingstatus AS ENUM ('unbound', 'bound_pending', 'bound_active');
            EXCEPTION WHEN duplicate_object THEN NULL; END $$;
        """))
        conn.execute(text("ALTER TABLE licenses ADD COLUMN IF NOT EXISTS binding_status bindingstatus DEFAULT 'bound_active'"))
        conn.execute(text("UPDATE licenses SET binding_status = 'bound_active' WHERE binding_status IS NULL AND bound_account IS NOT NULL"))

@app.on_event("startup")
def startup():
    Base.metadata.create_all(bind=engine)
    ensure_schema()
    db = SessionLocal()
    try:
        get_or_create_signing_key(db)
        admin = db.query(User).filter(User.email == settings.ADMIN_EMAIL.lower()).first()
        if not admin:
            admin = User(email=settings.ADMIN_EMAIL.lower(),
                         password_hash=hash_password(settings.ADMIN_PASSWORD),
                         full_name="STARTREND Admin", role=UserRole.superadmin, is_active=True)
            db.add(admin); db.commit()

        if not db.query(EAProduct).first():
            defaults = [
                ("STR_GOLD", "STARTREND Gold EA", "Gold/XAUUSD specialist EA", "both", 499, 1),
                ("STR_FOREX", "STARTREND Forex EA", "Major pairs automated system", "both", 399, 1),
                ("STR_SWING", "STARTREND Swing EA", "Multi-timeframe swing EA", "free_ib", 0, 1),
                ("STR_RECOVERY", "STARTREND Recovery EA", "Smart recovery/grid EA", "paid", 599, 1),
                ("STR_SCALPING", "STARTREND Scalping EA", "Low-latency scalping EA", "both", 449, 1),
            ]
            for code, name, desc, mode, price, lim in defaults:
                db.add(EAProduct(code=code, name=name, description=desc, license_mode=mode,
                                 price_usd=price, default_account_limit=lim))
            db.commit()

        if not db.query(BrokerPortal).first():
            for name, url, notes in [
                ("VT Markets", "", "Open your VT Markets partner portal → search MT5 account or email"),
                ("Exness", "", "Open your Exness partner area → search MT5 account or email"),
                ("IC Markets", "", "Open your IC Markets IB portal → search MT5 account or email"),
            ]:
                db.add(BrokerPortal(broker_name=name, portal_url=url, portal_notes=notes))
            db.commit()

        products = db.query(EAProduct).all()
        for p in products:
            if p.license_mode == LicenseMode.free_ib: continue
            if db.query(LicensePlan).filter(LicensePlan.product_id == p.id).count() > 0: continue
            base = float(p.price_usd or 0) or 299.0
            db.add(LicensePlan(product_id=p.id, name="1 License", license_quantity=1,
                               price_usd=round(base, 2), description="Single MT5 account license"))
            db.add(LicensePlan(product_id=p.id, name="2 Licenses", license_quantity=2,
                               price_usd=round(base * 1.8, 2), description="Two MT5 account licenses"))
            db.add(LicensePlan(product_id=p.id, name="5 Licenses", license_quantity=5,
                               price_usd=round(base * 4.5, 2), description="Five MT5 account licenses — assign accounts now or later"))
        db.commit()
    finally:
        db.close()

@app.get("/health")
def health():
    return {"status": "ok"}
