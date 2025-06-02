import frappe

@frappe.whitelist()
def get_allowed_doctypes():
    try:
        if not frappe.db.exists('DocType', 'PDF Settings'):
            return []
            
        setting = frappe.get_single('PDF Settings')
        if not hasattr(setting, 'allowed_doctypes'):
            return []
            
        return [d.target_doctype for d in setting.allowed_doctypes]
    except Exception as e:
        frappe.log_error(f"Error in get_allowed_doctypes: {str(e)}")
        return []

