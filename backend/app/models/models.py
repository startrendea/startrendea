import enum
from datetime import datetime
from sqlalchemy import (
    Column, Integer, String, Boolean, DateTime, ForeignKey, Text, Enum, Float, UniqueConstraint
)
from sqlalchemy.orm import declarative_base, relationship

Base = declarative_base()

class UserRole(str, enum.Enum):
    customer = "customer"
    admin = "admin"
    superadmin = "superadmin"

class LicenseMode(str, enum.Enum):
    free_ib = "free_ib"
    paid = "paid"
    both = "both"

class AppMode(str, enum.Enum):
    free = "free"
    paid = "paid"

class AppStatus(str, enum.Enum):
    pending = "pending"
    approved = "approved"
    rejected = "rejected"

class LicenseStatus(str, enum.Enum):
    active = "active"
    suspended = "suspended"
    revoked = "revoked"
    expired = "expired"

class BindingStatus(str, enum.Enum):
    unbound = "unbound"
    bound_pending = "bound_pending"
    bound_active = "bound_active"

class LicenseType(str, enum.Enum):
    lifetime = "lifetime"
    monthly = "monthly"
    quarterly = "quarterly"
    half_yearly = "half_yearly"
    annual = "annual"
    trial = "trial"
    custom = "custom"

class ActivationStatus(str, enum.Enum):
    active = "active"
    disabled = "disabled"

class TransferStatus(str, enum.Enum):
    pending = "pending"
    approved = "approved"
    rejected = "rejected"

class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True)
    email = Column(String(255), unique=True, index=True, nullable=False)
    password_hash = Column(String(255), nullable=False)
    full_name = Column(String(255), default="")
    role = Column(Enum(UserRole), default=UserRole.customer, nullable=False)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)

class BrokerPortal(Base):
    __tablename__ = "broker_portals"
    id = Column(Integer, primary_key=True)
    broker_name = Column(String(255), unique=True, nullable=False, index=True)
    portal_url = Column(String(500), default="")
    portal_notes = Column(String(500), default="")
    active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)

class EAProduct(Base):
    __tablename__ = "ea_products"
    id = Column(Integer, primary_key=True)
    code = Column(String(64), unique=True, index=True, nullable=False)
    name = Column(String(255), nullable=False)
    description = Column(Text, default="")
    version = Column(String(32), default="1.0.0")
    min_supported_version = Column(String(32), default="1.0.0")
    license_mode = Column(Enum(LicenseMode), default=LicenseMode.both)
    price_usd = Column(Float, default=0)
    default_account_limit = Column(Integer, default=1)
    active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)

class LicensePlan(Base):
    __tablename__ = "license_plans"
    id = Column(Integer, primary_key=True)
    product_id = Column(Integer, ForeignKey("ea_products.id"), nullable=False, index=True)
    name = Column(String(255), nullable=False)
    license_quantity = Column(Integer, default=1)
    price_usd = Column(Float, default=0)
    description = Column(Text, default="")
    active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)

class Application(Base):
    __tablename__ = "applications"
    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    product_id = Column(Integer, ForeignKey("ea_products.id"), nullable=False, index=True)
    mode = Column(Enum(AppMode), nullable=False)
    quantity = Column(Integer, default=1)
    plan_id = Column(Integer, ForeignKey("license_plans.id"), nullable=True)
    plan_name = Column(String(255), default="")
    plan_license_quantity = Column(Integer, default=1)
    plan_price_usd = Column(Float, default=0)
    mt5_account = Column(String(64), nullable=True)
    broker_company = Column(String(255), nullable=True)
    broker_email = Column(String(255), nullable=True)
    payment_proof_path = Column(String(500), nullable=True)
    payment_txid = Column(String(255), nullable=True)
    status = Column(Enum(AppStatus), default=AppStatus.pending, index=True)
    admin_note = Column(Text, default="")
    reviewed_by = Column(Integer, ForeignKey("users.id"), nullable=True)
    reviewed_at = Column(DateTime, nullable=True)
    verification_checked = Column(Boolean, default=False)
    verification_checked_at = Column(DateTime, nullable=True)
    verification_checked_by = Column(Integer, ForeignKey("users.id"), nullable=True)
    verification_note = Column(Text, default="")
    created_at = Column(DateTime, default=datetime.utcnow)
    user = relationship("User", foreign_keys=[user_id])
    product = relationship("EAProduct")

class ApplicationAccount(Base):
    __tablename__ = "application_accounts"
    id = Column(Integer, primary_key=True)
    application_id = Column(Integer, ForeignKey("applications.id"), nullable=False, index=True)
    mt5_account = Column(String(64), nullable=False)
    broker_company = Column(String(255), nullable=False)
    broker_email = Column(String(255), nullable=False)
    status = Column(String(32), default="pending")
    bound_license_id = Column(Integer, ForeignKey("licenses.id"), nullable=True)
    admin_note = Column(Text, default="")
    created_at = Column(DateTime, default=datetime.utcnow)

class License(Base):
    __tablename__ = "licenses"
    id = Column(Integer, primary_key=True)
    license_key_hash = Column(String(128), unique=True, index=True, nullable=False)
    license_key_prefix = Column(String(64), nullable=False)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    product_id = Column(Integer, ForeignKey("ea_products.id"), nullable=False, index=True)
    application_id = Column(Integer, ForeignKey("applications.id"), nullable=True)
    bound_account = Column(String(64), nullable=True, index=True)
    bound_broker = Column(String(255), nullable=True, index=True)
    bound_broker_email = Column(String(255), nullable=True)
    binding_status = Column(Enum(BindingStatus), default=BindingStatus.unbound, index=True)
    license_type = Column(Enum(LicenseType), default=LicenseType.lifetime)
    status = Column(Enum(LicenseStatus), default=LicenseStatus.active, index=True)
    account_limit = Column(Integer, default=1)
    expires_at = Column(DateTime, nullable=True)
    notes = Column(Text, default="")
    created_by = Column(Integer, ForeignKey("users.id"), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    product = relationship("EAProduct")
    user = relationship("User", foreign_keys=[user_id])

class Activation(Base):
    __tablename__ = "license_activations"
    __table_args__ = (
        UniqueConstraint("license_id", "account_fingerprint", "activation_status", name="uq_active_fingerprint"),
    )
    id = Column(Integer, primary_key=True)
    license_id = Column(Integer, ForeignKey("licenses.id"), nullable=False, index=True)
    product_id = Column(Integer, ForeignKey("ea_products.id"), nullable=False)
    account_login = Column(String(64), nullable=False, index=True)
    account_company = Column(String(255), nullable=False, index=True)
    account_server = Column(String(255), default="")
    account_fingerprint = Column(String(128), nullable=False, index=True)
    account_type = Column(Integer, default=0)
    ea_version = Column(String(32), default="1.0.0")
    activation_status = Column(Enum(ActivationStatus), default=ActivationStatus.active)
    ip_address = Column(String(64), default="")
    activated_at = Column(DateTime, default=datetime.utcnow)
    last_verified_at = Column(DateTime, nullable=True)
    last_heartbeat_at = Column(DateTime, nullable=True)
    deactivated_at = Column(DateTime, nullable=True)

class TransferRequest(Base):
    __tablename__ = "transfer_requests"
    id = Column(Integer, primary_key=True)
    license_id = Column(Integer, ForeignKey("licenses.id"), nullable=False)
    old_activation_id = Column(Integer, ForeignKey("license_activations.id"), nullable=True)
    new_account = Column(String(64), nullable=False)
    new_broker = Column(String(255), nullable=False)
    new_email = Column(String(255), nullable=False)
    reason = Column(Text, default="")
    status = Column(Enum(TransferStatus), default=TransferStatus.pending)
    reviewed_by = Column(Integer, ForeignKey("users.id"), nullable=True)
    reviewed_at = Column(DateTime, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

class AuditLog(Base):
    __tablename__ = "audit_logs"
    id = Column(Integer, primary_key=True)
    actor_id = Column(Integer, nullable=True)
    action = Column(String(128), nullable=False)
    target_type = Column(String(64), default="")
    target_id = Column(String(64), default="")
    details = Column(Text, default="")
    ip = Column(String(64), default="")
    created_at = Column(DateTime, default=datetime.utcnow, index=True)

class SigningKey(Base):
    __tablename__ = "token_signing_keys"
    id = Column(Integer, primary_key=True)
    kid = Column(String(64), unique=True, nullable=False)
    public_key_pem = Column(Text, nullable=False)
    private_key_pem = Column(Text, nullable=False)
    active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)
