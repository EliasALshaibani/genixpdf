# GenixPDF

> Advanced PDF Generation for ERPNext without wkhtmltopdf

---

## 🚀 Overview

**GenixPDF** is a custom ERPNext app that solves common PDF generation problems in Frappe and provides a modern, reliable alternative.

By default, Frappe يعتمد على wkhtmltopdf، which can cause rendering and dependency issues.  
GenixPDF eliminates these limitations and gives you full control over your PDF output.

---

## ❗ Problems in Default PDF Engine

- Requires wkhtmltopdf installation on the server  
- Poor support for modern CSS (flex, grid)  
- Font rendering issues  
- Inconsistent output across environments  

---

## ✅ What GenixPDF Solves

- No dependency on wkhtmltopdf  
- Better support for modern HTML/CSS  
- Accurate font rendering  
- Stable and consistent PDF output  

---

## ⚙️ Smart Button Control (Unique Feature)

GenixPDF includes a **custom DocType** that allows you to:

- Show or hide the PDF button in any DocType  
- Select where the button appears (Sales Invoice, Sales Order, etc.)  
- Control behavior without writing code  

---

## ✨ Features

- Generate PDF from any Print Format  
- Full support for custom HTML/CSS  
- Dynamic button control via DocType  
- Works with invoices, contracts, and reports  
- Ready for Email / WhatsApp integration  

---

## 📦 Installation

### Option 1: From GitHub

```bash
cd frappe-bench
bench get-app https://github.com/your-username/genixpdf.git
bench --site your-site-name install-app genixpdf
