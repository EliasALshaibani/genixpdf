# GenixPDF

A tool for generating PDF files in ERPNext without relying on `wkhtmltopdf`, aiming to preserve the document's design and fonts as closely as possible.

License: [MIT](./license.txt)

---

## The Idea

By default, Frappe/ERPNext relies on `wkhtmltopdf` to generate PDFs. This tool has several known issues — most notably that it is built on the old QtWebKit engine (deprecated in 2015, and the project archived in 2023), so its support for modern CSS is limited.

Some of the problems users report on the [Frappe Forum](https://discuss.frappe.io):

- Weak support for `flex` and `grid`, which can break the invoice layout.
- Font rendering issues, especially with Arabic fonts.
- Formatting differences (margins and font size) that sometimes appear when using the direct PDF button.
- Common errors such as `ConnectionRefusedError` in some environments.
- The need to install and maintain the tool on the server.

GenixPDF is an attempt to work around these points using a different approach.

---

## How It Works

Instead of generating the PDF on the server, GenixPDF relies on the browser's own engine:

1. When you click the **PDF** button on an allowed document, the app opens the standard print view (`/printview`) for the selected Print Format inside a hidden frame.
2. It captures the print content using [html2canvas](https://html2canvas.hertzen.com/).
3. It converts the capture into a PDF using [jsPDF](https://github.com/parallax/jsPDF), then attaches it to the document.

This way, the app tries to preserve the visual appearance of the document as it shows in the browser.

---

## Features

- Generate a PDF from any Print Format.
- A settings DocType (**PDF Settings**) that lets you choose which documents show the PDF button, without writing code.
- Adjustable quality and scale.
- Optional Letter Head selection when exporting.
- Automatically attaches the resulting file to the document.

---

## Notes & Limitations

To be clear about the nature of the tool:

- The output embeds an image of the document inside the PDF, so the text is not selectable or searchable.
- Generation happens in the browser when the button is clicked; it is not set up for automated server-side generation.
- Rendering accuracy depends on what html2canvas can render, and some rare CSS cases may differ slightly.

These limitations are a natural result of the chosen approach, and may improve in later versions.

---

## Installation

```bash
cd ~/frappe-bench

bench get-app https://github.com/EliasALshaibani/genixpdf.git
bench --site your-site-name install-app genixpdf
bench --site your-site-name migrate
bench build --app genixpdf
bench restart
```

> Replace `your-site-name` with your site (e.g. `support.local`).

---

## Usage

1. Open **PDF Settings** and add the documents where you want the PDF button to appear.
2. Open one of those documents (e.g. a Sales Invoice).
3. Click the **PDF** button.
4. Choose the Print Format, Letter Head, quality, and scale.
5. Click **Generate PDF** — the file is created and attached to the document.

---

## Tech Stack

Frappe/ERPNext, Python for the backend, and JavaScript with the html2canvas and jsPDF libraries (bundled with the app).

---

## Contributing

Feedback and pull requests are welcome. If you run into an incorrect rendering case, attaching the Print Format and a screenshot of the result helps.

---

License: [MIT](./license.txt)
