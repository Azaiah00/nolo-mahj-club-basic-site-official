# Where Kendria's inquiries go

Every inquiry from the Contact form lands in one place and notifies her. No database needed.

## Level 1: on at launch (free, no setup for her)
- The form is a **Netlify Form** named `contact`. Every submission is saved in Netlify
  (Site > Forms > contact) and can be exported to CSV.
- Turn on **email notifications**: Netlify > Site configuration > Notifications > Emails and webhooks >
  Form submission notifications > Add notification > Email > Kendria's email > form: `contact`.
- Each email has the name, phone, email, what they want, date, guest count, how they heard about her and the message.
  She replies right from her inbox. Free tier covers 100 submissions a month.

## Level 2: her own inquiry sheet (recommended, about 10 minutes, still free)
All inquiries also go into a Google Sheet she owns, with a **Status** dropdown (New / Contacted / Booked / Not a fit)
so she can see every lead in one list and track follow-up, plus an instant email for each new one.

1. In her Google account, create a Sheet named "Nolo Mahj Club Inquiries".
2. Extensions > Apps Script > paste `google-sheet-inquiries.gs` > Save.
3. Deploy > New deployment > type **Web app** > Execute as **Me** > Who has access **Anyone** > Deploy > approve.
4. Copy the Web app URL into `js/config.js`:  `window.NOLO_SHEET_URL = 'https://script.google.com/macros/s/.../exec';`
5. Push to GitHub. Netlify redeploys. Send a test inquiry.

The Google Sheets app on her phone shows the list anywhere. Netlify still keeps its own copy as a backup.
