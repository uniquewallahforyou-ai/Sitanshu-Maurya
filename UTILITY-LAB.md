# Sitanshu Utility Lab

The existing static site remains framework-free; `tools.html` is the Utility Lab entry point. User files are processed locally unless a tool explicitly calls a third-party service. The homepage, its visitor counter/rating integration, and other pages are not changed.

## Browser libraries

The Lab loads PDF-Lib 1.17.1, PDF.js 3.11.174, QRCode.js 1.0.0, and JSZip 3.10.1 from cdnjs (no package/build system exists in this static repository). PDF and image work happens in the browser. An internet connection is needed to load these libraries. File limit is generally 25 MB; PDF summary extraction is limited to 10 MB and 80 pages.

## Supported operations

- PDF converter: PNG/JPEG image to PDF; PDF page to PNG. PDF uses PDF-Lib; rendering uses PDF.js.
- PDF merger/splitter: merge selected PDFs; extract page ranges such as `1-3,5`. Browser-local PDF-Lib.
- PDF editor: add overlay text, a translucent highlight rectangle, or page numbers. This does **not** rewrite or remove original PDF text. No OCR or redaction.
- File converter: text interchange among TXT, MD, CSV, JSON (JSON syntax checked when input is JSON); image codec conversion among PNG, JPEG, WebP when browser decoding/export supports it. No arbitrary/office/audio/video conversions.
- Compressor: raster image quality reduction (PNG is lossless); PDF re-save/stream options (may not reduce size); multi-file ZIP using DEFLATE.
- Image resizer: browser-decodable images, dimensions up to 10,000 px, optional center crop, JPG/PNG/WebP export where supported.
- QR: text/URL/Wi-Fi payload, color, PNG. The QR library does not expose SVG output here.
- IP lookup: manually entered IPv4/IPv6 only. A request is made to ipapi.co; approximate location, its privacy policy and rate limits apply. No visitor IP is read by this tool.
- Summary: local extractive sentence ranking for text and selectable text in PDF. Scanned PDFs require OCR and are unsupported. Optional server summariser described below.
- Unit converter: length, mass, temperature, speed, area, volume, time, and decimal/binary data storage.
- Word counter, Pomodoro (wall-clock based; optional user-enabled audio), locally saved flashcards and locally saved to-do tasks.

## Optional server services (not configured by default)

Before loading `js/utility-lab.js`, an administrator may set `window.UTILITY_LAB_CONFIG` in a deployment-specific script:

```js
window.UTILITY_LAB_CONFIG = {
  shortenerEndpoint: "/api/shorten",
  summarizerEndpoint: "/api/summarize"
};
```

Shortener contract: accept `POST` JSON `{ "url": "https://..." }`, validate scheme and destination, apply per-client rate limits/abuse controls, persist a random unguessable short code, and respond with JSON `{ "shortUrl": "https://your-domain.example/<code>" }`. The service must actually implement safe HTTP redirects for stored codes. The frontend refuses to claim success unless the endpoint responds with a short URL. Deploy on HTTPS and do not expose service-role/database credentials in browser code. Use a protected database policy/server-only database credential and validate requests server-side; this repository contains no URL shortener backend or database schema.

Summariser contract: accept `POST` JSON `{ "text": "...", "detail": "short"|"detailed" }`, call an AI provider only from the server with secrets held in server environment variables, and respond `{ "summary": "...", "keyPoints": ["..."] }`. Add request size limits, rate limits, privacy notice/retention policy, and server-side validation. Without configuration the UI clearly reports that AI is unavailable; its local extractive summariser still works.

No Supabase tables, policies, visitor/rating endpoints, or production secrets are changed by this implementation.
