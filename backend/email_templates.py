from html import escape


def build_invitation_email(
    invitation_code: str,
    app_url: str,
    expires_at: str,
    creator_name: str = "there",
) -> dict:
    """Build branded VEYRA invitation email content."""

    name = escape(creator_name.strip() or "there")
    code = escape(invitation_code)
    url = escape(app_url, quote=True)
    expiry = escape(expires_at)

    subject = "You're invited to join VEYRA Creator Network"

    html = f"""<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>{escape(subject)}</title>
</head>
<body style="margin:0;padding:0;background:#ffffff;font-family:Arial,Helvetica,sans-serif;color:#111111;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background:#ffffff;">
    <tr>
      <td align="center" style="padding:28px 16px;">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:640px;">
          <tr>
            <td style="background:#000000;padding:22px 28px;border-radius:8px 8px 0 0;">
              <div style="font-size:30px;font-weight:800;letter-spacing:7px;color:#ffffff;">VEYRA</div>
              <div style="font-size:10px;letter-spacing:3px;color:#ffffff;margin-top:5px;">CREATOR NETWORK</div>
            </td>
          </tr>
          <tr>
            <td style="padding:34px 20px 22px;">
              <h1 style="font-size:25px;line-height:1.35;font-weight:500;margin:0;color:#000000;">
                Your VEYRA invitation is ready
              </h1>
            </td>
          </tr>
          <tr>
            <td style="background:#f3f3f3;padding:28px 20px;border-radius:8px;">
              <p style="font-size:15px;line-height:1.6;margin:0 0 18px;">Hello {name},</p>
              <p style="font-size:15px;line-height:1.6;margin:0 0 22px;">
                You've been invited to join the VEYRA Creator Network. We're looking forward to welcoming you.
              </p>
              <p style="font-size:15px;font-weight:bold;margin:0 0 12px;">Your invitation details:</p>
              <p style="font-size:15px;line-height:1.7;margin:0 0 8px;">
                <strong>Invitation code:</strong>
              </p>
              <div style="background:#ffffff;border:1px solid #dddddd;padding:16px;text-align:center;font-size:22px;font-weight:bold;letter-spacing:3px;color:#000000;">
                {code}
              </div>
              <p style="font-size:14px;line-height:1.6;margin:14px 0 22px;">
                <strong>Expires:</strong> {expiry}
              </p>
              <table role="presentation" cellspacing="0" cellpadding="0" border="0" align="center">
                <tr>
                  <td bgcolor="#000000" style="border-radius:24px;">
                    <a href="{url}" style="display:inline-block;padding:14px 30px;color:#ffffff;text-decoration:none;font-size:15px;font-weight:bold;">
                      Join VEYRA
                    </a>
                  </td>
                </tr>
              </table>
              <p style="font-size:14px;line-height:1.6;margin:24px 0 0;">
                Open VEYRA and enter your invitation code when registering. Keep this code private and do not share it with anyone else.
              </p>
              <p style="font-size:14px;line-height:1.6;margin:22px 0 0;">
                Best regards,<br><strong>VEYRA Creator Network</strong>
              </p>
            </td>
          </tr>
          <tr>
            <td style="padding:20px;text-align:center;color:#777777;font-size:12px;line-height:1.5;">
              VEYRA Creator Network
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>"""

    plain_text = (
        f"Hello {creator_name.strip() or 'there'},\n\n"
        "You've been invited to join the VEYRA Creator Network.\n\n"
        f"Invitation code: {invitation_code}\n"
        f"Expires: {expires_at}\n\n"
        f"Join VEYRA: {app_url}\n\n"
        "Open VEYRA and enter your invitation code when registering.\n\n"
        "Best regards,\nVEYRA Creator Network"
    )

    return {
        "subject": subject,
        "html": html,
        "text": plain_text,
    }
