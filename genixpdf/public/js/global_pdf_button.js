frappe.call({
    method: 'genixpdf.overrides.pdf_settings.get_allowed_doctypes',
    callback: async function(r) {
        const allowedDoctypes = r.message || [];
        const settings = await getPDFSettings();

        allowedDoctypes.forEach(doctype => {
            frappe.ui.form.on(doctype, {
                refresh: function(frm) {
                    frm.add_custom_button(__('PDF'), async () => {
                        const settings = await getPDFSettings();
                        showPDFOptions(frm, settings);
                    }).addClass('btn-primary');
                }
            });
        });
    }
});

async function getPrintFormats(doctype) {
    const res = await frappe.call({
        method: 'frappe.client.get_list',
        args: {
            doctype: 'Print Format',
            filters: { doc_type: doctype },
            fields: ['name'],
            order_by: 'name asc'
        }
    });
    return res.message.map(format => format.name);
}

async function getPDFSettings() {

    const settings = await frappe.db.get_doc('PDF Settings', 'PDF Settings');
    
    if (settings) {
        return {
            print_format: settings.print_format || 'Standard',
            letterhead: settings.letterhead || null,
            quality: parseFloat(settings.quality) || 0.8,
            scale: parseFloat(settings.scale) || 1.0
        };
    }
    

    return {
        print_format: 'Standard',
        letterhead: null,
        quality: 0.8,
        scale: 1.0
    };
}

async function showPDFOptions(frm, savedSettings) {
    const formats = await getPrintFormats(frm.doctype);

    const dialog = new frappe.ui.Dialog({
        title: __('خيارات إنشاء PDF'),
        fields: [
            {
                label: __('تنسيق الطباعة'),
                fieldname: 'format',
                fieldtype: 'Select',
                options: formats,
                default: savedSettings.print_format && formats.includes(savedSettings.print_format) ? 
                    savedSettings.print_format : 
                    (formats.includes('Standard') ? 'Standard' : formats[0])
            },
            {
                label: __('تذييل الصفحة'),
                fieldname: 'letterhead',
                fieldtype: 'Link',
                options: 'Letter Head',
                default: savedSettings.letterhead || null
            },
            {
                label: __('جودة الصورة'),
                fieldname: 'quality',
                fieldtype: 'Select',
                options: [
                    {value: 0.7, label: __('منخفضة')},
                    {value: 0.8, label: __('متوسطة')},
                    {value: 0.9, label: __('عالية')}
                ],
                default: parseFloat(savedSettings.quality) || 0.8
            },
            {
                label: __('مقاس الصفحة'),
                fieldname: 'scale',
                fieldtype: 'Float',
                default: savedSettings.scale || 1.0,
                description: __('1.0 = مقاس طبيعي، 1.5 = تكبير 50%')
            }
        ],
        primary_action_label: __('إنشاء PDF'),
        primary_action(values) {
            dialog.hide();
            generateDocPDF(frm, values);
        }
    });
    dialog.show();
}

async function generateDocPDF(frm, options = {}) {
    const {
        format = 'Standard',
        letterhead = null,
        quality = 0.8,
        scale = 1.0
    } = options;

    let iframe;

    try {
        frappe.show_progress(__('إنشاء PDF'), 0, 100);

        await frappe.require([
            '/assets/genixpdf/lib/html2canvas.min.js',
            '/assets/genixpdf/lib/jspdf.umd.min.js'
        ]);
        frappe.show_progress(__('إنشاء PDF'), 20, 100);

        const params = new URLSearchParams({
            doctype: frm.doctype,
            name: frm.doc.name,
            format: format,
            no_letterhead: letterhead ? 0 : 1,
            ...(letterhead && { letterhead: letterhead })
        });

        iframe = document.createElement('iframe');
        iframe.style.cssText = 'position:fixed;left:-9999px;top:0;width:1024px;height:800px;visibility:hidden;';
        iframe.src = `/printview?${params.toString()}`;
        document.body.appendChild(iframe);

        await new Promise(resolve => {
            iframe.onload = () => resolve();
        });

        await new Promise(r => setTimeout(r, 700));
        frappe.show_progress(__('إنشاء PDF'), 40, 100);

        const printElement = await waitForElement(iframe, '.print-format', 7000);

        const canvas = await html2canvas(printElement, {
            scale: scale,
            useCORS: true,
            scrollX: 0,
            scrollY: 0,
            windowWidth: printElement.scrollWidth,
            windowHeight: printElement.scrollHeight,
            logging: true,
            imageTimeout: 10000
        });
        frappe.show_progress(__('إنشاء PDF'), 60, 100);

        const pdf = new jspdf.jsPDF({
            orientation: canvas.width > canvas.height ? 'landscape' : 'portrait',
            unit: 'mm',
            format: [canvas.width * 0.264583, canvas.height * 0.264583]
        });

        pdf.addImage(
            canvas.toDataURL('image/jpeg', quality),
            'JPEG',
            0, 0,
            pdf.internal.pageSize.getWidth(),
            pdf.internal.pageSize.getHeight(),
            null,
            'FAST'
        );
        frappe.show_progress(__('إنشاء PDF'), 80, 100);

        const fileName = `${frm.doctype}-${frm.doc.name}.pdf`;
        await savePDF(frm, pdf.output('blob'), fileName);
        frappe.show_progress(__('إنشاء PDF'), 100, 100);

        frappe.show_alert(__('تم حفظ الملف بنجاح'));

        if (frm.page?.sidebar?.attachments) {
            frm.page.sidebar.attachments.reload();
            setTimeout(() => frm.reload_doc(), 2000);
        } else {
            await frm.reload_doc();
        }

    } catch (error) {
        console.error(error);
        frappe.msgprint({
            title: __('خطأ أثناء إنشاء PDF'),
            message: error.message || error,
            indicator: 'red'
        });
    } finally {
        if (iframe) iframe.remove();
        frappe.hide_progress();
    }
}

function waitForElement(iframe, selector, timeout = 3000) {
    return new Promise((resolve, reject) => {
        const start = Date.now();
        const check = () => {
            const el = iframe.contentDocument?.querySelector(selector);
            if (el) return resolve(el);
            if (Date.now() - start > timeout)
                return reject(new Error('العنصر غير موجود: ' + selector));
            setTimeout(check, 100);
        };
        check();
    });
}

async function savePDF(frm, blob, fileName) {
    const form = new FormData();
    form.append('file', new File([blob], fileName, { type: 'application/pdf' }));
    form.append('doctype', frm.doctype);
    form.append('docname', frm.doc.name);
    form.append('is_private', 1);

    const res = await fetch('/api/method/upload_file', {
        method: 'POST',
        body: form,
        headers: { 'X-Frappe-CSRF-Token': frappe.csrf_token }
    });

    const data = await res.json();
    if (!data.message) throw new Error(data.exc || 'فشل حفظ الملف');
    return data.message;
}
