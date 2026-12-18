import aiosmtplib
from email.message import EmailMessage
from app.core.config import settings

async def send_email(to_email: str, subject: str, html_body: str):
    if not settings.SMTP_HOST:
        print(f"[EMAIL DISABLED] To: {to_email} | Subject: {subject}")
        return
    msg = EmailMessage()
    msg["From"] = settings.SMTP_FROM
    msg["To"] = to_email
    msg["Subject"] = subject
    msg.set_content("Please view this email in an HTML-capable client.")
    msg.add_alternative(html_body, subtype="html")
    await aiosmtplib.send(
        msg, hostname=settings.SMTP_HOST, port=settings.SMTP_PORT,
        username=settings.SMTP_USER, password=settings.SMTP_PASSWORD, start_tls=True,
    )

def _key_row(key_entry: dict) -> str:
    key = key_entry["key"]
    status = key_entry.get("binding_status", "unbound")
    account = key_entry.get("bound_account") or ""
    broker = key_entry.get("bound_broker") or ""
    email = key_entry.get("bound_broker_email") or ""
    if status == "bound_active":
        badge = "<span style='background:#10b981;color:#04120c;padding:2px 8px;border-radius:5px;font-size:11px;font-weight:700;'>BOUND</span>"
        meta = f"Bound to MT5 <b>{account}</b> · Broker: <b>{broker}</b> · Broker email: <b>{email}</b>"
    else:
        badge = "<span style='background:#f59e0b;color:#1a1200;padding:2px 8px;border-radius:5px;font-size:11px;font-weight:700;'>UNBOUND</span>"
        meta = "Not assigned to an account yet. Log in to your customer portal and click <b>Assign Account</b> when you're ready."
    return f"""
    <tr><td style="padding:12px;border:1px solid #2d3748;background:#0b1220;">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
        <span style="font-family:monospace;font-size:15px;color:#e2e8f0;">{key}</span>{badge}
      </div>
      <div style="font-size:12px;color:#94a3b8;">{meta}</div>
    </td></tr>
    """

def license_issued_html(user_name: str, product_name: str, keys: list, api_url: str) -> str:
    key_rows = "".join(_key_row(k) for k in keys)
    has_unbound = any(k.get("binding_status") != "bound_active" for k in keys)
    unbound_block = """
      <div style="background:#f59e0b1a;border:1px solid #f59e0b;padding:12px 16px;border-radius:8px;margin:20px 0;font-size:13px;color:#fcd34d;">
        <b>You have unbound license keys.</b> Log in to your customer portal to assign each unbound key to an MT5 account
        whenever you're ready. Once assigned, you can activate it on that MT5 account immediately.
      </div>""" if has_unbound else ""
    return f"""
    <div style="font-family:Arial,sans-serif;max-width:660px;margin:auto;background:#0f172a;color:#e2e8f0;padding:28px;border-radius:12px;">
      <h2 style="color:#10b981;margin-top:0;">STARTREND License Issued</h2>
      <p>Hello {user_name},</p>
      <p>Your license for <strong>{product_name}</strong> has been approved and issued.</p>
      <h3 style="color:#38bdf8;">Your License Key(s)</h3>
      <table style="width:100%;border-collapse:collapse;">{key_rows}</table>
      {unbound_block}
      <h3 style="color:#f59e0b;margin-top:24px;">How to activate</h3>
      <ol style="line-height:1.8;">
        <li>Confirm the key is <b>BOUND</b> to an MT5 account (or assign it in your portal first).</li>
        <li>Open MetaTrader 5 → <strong>Tools → Options → Expert Advisors</strong>.</li>
        <li>Check <strong>Allow WebRequest for listed URL</strong> and add: <code>{api_url}</code></li>
        <li>Attach the EA to the <b>bound</b> MT5 account chart.</li>
        <li>Paste your license key into the EA input field.</li>
      </ol>
      <p style="color:#94a3b8;font-size:13px;margin-top:24px;">Need help? Contact support on Telegram. Your keys are bound to specific MT5 accounts — do not share them.</p>
    </div>
    """

def account_bound_confirmation_html(user_name: str, product_name: str, mt5_account: str, broker: str, broker_email: str, api_url: str) -> str:
    return f"""
    <div style="font-family:Arial,sans-serif;max-width:640px;margin:auto;background:#0f172a;color:#e2e8f0;padding:28px;border-radius:12px;">
      <h2 style="color:#10b981;margin-top:0;">STARTREND — Account Assigned</h2>
      <p>Hello {user_name},</p>
      <p>Your license for <strong>{product_name}</strong> has been bound to a new MT5 account:</p>
      <table style="width:100%;border-collapse:collapse;margin:16px 0;">
        <tr><td style="padding:8px;color:#94a3b8;width:170px;">MT5 Account</td><td style="padding:8px;font-weight:bold;">{mt5_account}</td></tr>
        <tr><td style="padding:8px;color:#94a3b8;">Broker Company</td><td style="padding:8px;">{broker}</td></tr>
        <tr><td style="padding:8px;color:#94a3b8;">Broker Email</td><td style="padding:8px;">{broker_email}</td></tr>
      </table>
      <p>You can now attach the EA to this MT5 account and activate with the key from your original email. Remember to whitelist <code>{api_url}</code> in MT5 → Tools → Options → Expert Advisors.</p>
    </div>
    """
