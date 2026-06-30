import React from 'react'
import { Printer, X, CheckCircle } from 'lucide-react'

const InvoicePrinter = ({ invoice, onClose }) => {
  if (!invoice) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 overflow-y-auto no-print">
      <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl p-6 flex flex-col gap-6 animate-in fade-in zoom-in-95 duration-200">
        
        {/* Success Header */}
        <div className="flex flex-col items-center text-center gap-2">
          <div className="w-12 h-12 bg-emerald-950 border border-emerald-500/30 text-emerald-400 rounded-full flex items-center justify-center shadow-lg shadow-emerald-500/10">
            <CheckCircle className="h-6 w-6" />
          </div>
          <h2 className="text-xl font-bold text-slate-100">Payment Complete</h2>
          <p className="text-xs text-slate-400">Invoice created successfully</p>
        </div>

        {/* Scrollable Receipt Body Container */}
        <div className="flex-1 overflow-y-auto max-h-[50vh] pr-2">
          {/* Printable Area - matches thermal roll layout */}
          <div 
            id="invoice-receipt" 
            className="printable-area p-5 bg-white text-slate-950 font-mono text-xs rounded-xl shadow-inner border border-slate-200"
          >
            {/* Header */}
            <div className="text-center border-b border-dashed border-slate-400 pb-4 mb-4">
              <h3 className="text-lg font-bold uppercase tracking-wider">SLEEKPOS STORE</h3>
              <p className="text-[10px] text-slate-500">123 Business Avenue, Tech City</p>
              <p className="text-[10px] text-slate-500">Tel: +1 (555) 019-2834</p>
            </div>

            {/* Invoice Info */}
            <div className="space-y-1 mb-4 pb-4 border-b border-dashed border-slate-400">
              <div className="flex justify-between">
                <span>INVOICE:</span>
                <span className="font-bold">{invoice.invoiceNumber}</span>
              </div>
              <div className="flex justify-between">
                <span>DATE:</span>
                <span>{new Date(invoice.createdAt).toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span>PAYMENT:</span>
                <span>{invoice.paymentMethod}</span>
              </div>
              {invoice.customerName && (
                <div className="flex justify-between">
                  <span>CUSTOMER:</span>
                  <span className="truncate max-w-[150px]">{invoice.customerName}</span>
                </div>
              )}
              {invoice.customerPhone && (
                <div className="flex justify-between">
                  <span>PHONE:</span>
                  <span>{invoice.customerPhone}</span>
                </div>
              )}
            </div>

            {/* Cart Items Table */}
            <div className="mb-4">
              <div className="grid grid-cols-12 font-bold pb-2 mb-2 border-b border-slate-950">
                <span className="col-span-6">ITEM</span>
                <span className="col-span-2 text-center">QTY</span>
                <span className="col-span-4 text-right">TOTAL</span>
              </div>
              <div className="space-y-2">
                {invoice.items.map((item, idx) => (
                  <div key={idx} className="grid grid-cols-12 items-start">
                    <div className="col-span-6">
                      <span className="block font-semibold">{item.name}</span>
                      <span className="text-[10px] text-slate-500">@ ₹{item.price.toFixed(2)}</span>
                    </div>
                    <span className="col-span-2 text-center">{item.quantity}</span>
                    <span className="col-span-4 text-right">₹{item.total.toFixed(2)}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Calculations and Summary */}
            <div className="border-t border-slate-950 pt-2 space-y-1.5 text-[13px]">
              <div className="flex justify-between">
                <span>Subtotal:</span>
                <span>₹{invoice.subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Tax (10%):</span>
                <span>₹{invoice.tax.toFixed(2)}</span>
              </div>
              {invoice.discount > 0 && (
                <div className="flex justify-between text-rose-600 font-semibold">
                  <span>Discount:</span>
                  <span>-₹{invoice.discount.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between font-bold border-t border-dashed border-slate-400 pt-1.5 text-base text-slate-950">
                <span>TOTAL:</span>
                <span>₹{invoice.total.toFixed(2)}</span>
              </div>
            </div>

            {/* Footer */}
            <div className="text-center border-t border-dashed border-slate-400 pt-4 mt-4">
              <p className="font-semibold uppercase">Thank you for your business!</p>
              <p className="text-[9px] text-slate-500 mt-1">Please retain receipt for return requests.</p>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3">
          {/* Close Modal */}
          <button
            onClick={onClose}
            className="flex-1 py-3 px-4 bg-slate-800 hover:bg-slate-700 active:bg-slate-800 text-slate-200 text-sm font-semibold rounded-xl border border-slate-700 transition flex items-center justify-center gap-2 cursor-pointer"
          >
            <X className="h-4 w-4" />
            Close Window
          </button>

          {/* Print Invoice */}
          <button
            onClick={handlePrint}
            className="flex-1 py-3 px-4 bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white text-sm font-semibold rounded-xl shadow-lg shadow-indigo-500/20 transition flex items-center justify-center gap-2 cursor-pointer"
          >
            <Printer className="h-4 w-4" />
            Print Invoice
          </button>
        </div>
      </div>
    </div>
  )
}

export default InvoicePrinter
