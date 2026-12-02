# WAVE landing page

A standalone product showcase for WAVE by Webster Solutions. This project is intentionally separate from the WAVE application and does not read or modify application data.

## Local development

```bash
npm install
npm run dev
```

## Enquiry delivery

The form posts to the Vercel Function at `api/enquiry.js`. Configure these environment variables in the landing page's Vercel project:

- `RESEND_API_KEY`
- `ENQUIRY_TO_EMAIL` (defaults to `info@webster.co.in`)
- `ENQUIRY_FROM_EMAIL` (must use a domain verified in Resend)

The endpoint validates fields, includes a honeypot and minimum completion time, rate-limits repeated requests, escapes message content, and returns clear success or failure states to the form.

## Verification

```bash
npm run build
npm test
```
