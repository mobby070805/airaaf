# Website enquiries: leads sheet and email

The contact form sends each enquiry to an Apps Script web app that belongs to the
"AIRAAF Leathers - Website Leads" Google Sheet. The script adds a row to the Leads
tab and emails info@airaafleathers.com. Replying to that email replies to the customer.

- The row and the email are separate: if one fails, the other still happens, and the
  sheet's "Email alert" column shows a failed email.
- If neither can be confirmed, the visitor keeps what they typed and gets a link to
  send the same enquiry by email.
- The web app address is `data-endpoint` on the form in `contact/index.html`. It is
  public by design and can only add enquiries, never read them.

## Setup
1. Open the sheet, then Extensions > Apps Script. Replace the code with `leads.gs` and save.
2. Choose `sendTest`, press Run and allow access. A test row and a test email should arrive.
3. Deploy > New deployment > Web app. Execute as: Me. Who has access: Anyone. Deploy.
4. Put the Web app URL (ends in /exec) in `data-endpoint`.

After changing the script: Deploy > Manage deployments > Edit > New version, which keeps the same URL.
