import html
import os
import smtplib
import ssl
from email.message import EmailMessage
from urllib.parse import quote

RESET_TOKEN_EXPIRE_MINUTES = int(os.getenv("PASSWORD_RESET_EXPIRE_MINUTES", "30"))


def _env_bool(name: str, default: bool) -> bool:
    raw = os.getenv(name)
    if raw is None:
        return default
    return raw.strip().lower() in ("1", "true", "yes", "on")


def build_reset_url(token: str) -> str:
    base_url = (
        os.getenv("FRONTEND_URL")
        or os.getenv("APP_URL")
        or "http://localhost:5173"
    ).strip().rstrip("/")
    return f"{base_url}/reset-password?token={quote(token, safe='')}"


def send_password_reset_email(to_email: str, name: str, token: str) -> bool:
    """Send the reset link through SMTP. Returns True when the email was sent.

    If SMTP is not configured, logs the reset link to the server console so the
    flow can still be tested locally without leaking the token to API clients.
    """
    reset_url = build_reset_url(token)
    smtp_host = os.getenv("SMTP_HOST", "").strip()
    if not smtp_host:
        print(
            f"[password-reset] SMTP not configured; reset link for {to_email}: {reset_url}",
            flush=True,
        )
        return False

    port = int(os.getenv("SMTP_PORT", "587"))
    username = os.getenv("SMTP_USERNAME") or os.getenv("SMTP_USER") or ""
    password = os.getenv("SMTP_PASSWORD", "")
    from_address = (
        os.getenv("SMTP_FROM")
        or username
        or "ZAP <no-reply@codezap.in>"
    )
    use_ssl = _env_bool("SMTP_USE_SSL", port == 465)
    use_tls = _env_bool("SMTP_USE_TLS", not use_ssl)

    msg = EmailMessage()
    msg["Subject"] = "Reset your ZAP password"
    msg["From"] = from_address
    msg["To"] = to_email
    msg.set_content(
        f"Hi {name},\n\n"
        "We received a request to reset your ZAP password.\n"
        f"Open this link to choose a new password:\n{reset_url}\n\n"
        f"This link expires in {RESET_TOKEN_EXPIRE_MINUTES} minutes and can be used once.\n"
        "If you did not request a password reset, you can safely ignore this email.\n\n"
        "— Team ZAP"
    )
    safe_name = html.escape(name)
    safe_url = html.escape(reset_url, quote=True)
    msg.add_alternative(
        f"""\
<!doctype html>
<html>
  <body style="margin:0;padding:24px;background:#f8fafc;font-family:Arial,sans-serif;color:#0f172a;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;margin:0 auto;background:#ffffff;border:1px solid #e2e8f0;border-radius:14px;">
      <tr><td style="padding:28px 28px 8px;">
        <h2 style="margin:0 0 12px;font-size:20px;">Reset your ZAP password</h2>
        <p style="margin:0 0 12px;line-height:1.5;">Hi {safe_name},</p>
        <p style="margin:0 0 20px;line-height:1.5;">We received a request to reset your ZAP password. Click the button below to choose a new password.</p>
        <p style="margin:0 0 20px;">
          <a href="{safe_url}" style="display:inline-block;padding:12px 20px;background:#0d9488;color:#ffffff;text-decoration:none;border-radius:8px;font-weight:700;">Reset Password</a>
        </p>
        <p style="margin:0 0 8px;font-size:13px;color:#475569;line-height:1.5;">Or copy and paste this link into your browser:</p>
        <p style="margin:0 0 20px;font-size:13px;word-break:break-all;"><a href="{safe_url}" style="color:#0d9488;">{safe_url}</a></p>
        <p style="margin:0 0 20px;font-size:13px;color:#475569;line-height:1.5;">This link expires in {RESET_TOKEN_EXPIRE_MINUTES} minutes and can be used once. If you did not request this, you can ignore this email.</p>
        <p style="margin:0;font-size:13px;color:#64748b;">— Team ZAP</p>
      </td></tr>
    </table>
  </body>
</html>""",
        subtype="html",
    )

    context = ssl.create_default_context()
    if use_ssl:
        with smtplib.SMTP_SSL(smtp_host, port, timeout=15, context=context) as server:
            if username:
                server.login(username, password)
            server.send_message(msg)
    else:
        with smtplib.SMTP(smtp_host, port, timeout=15) as server:
            if use_tls:
                server.starttls(context=context)
            if username:
                server.login(username, password)
            server.send_message(msg)
    return True
