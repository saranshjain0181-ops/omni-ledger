'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Camera, 
  Smartphone, 
  Mail, 
  FileCheck2, 
  AlertTriangle, 
  CheckCircle, 
  Scan, 
  Eye, 
  UploadCloud,
  Hash,
  DollarSign,
  Receipt
} from 'lucide-react';
import { CaptureAnywhereEngine, CapturedDocument } from '@/lib/capture/captureAnywhere';

export default function CaptureAnywhereView() {
  const [engine] = useState(() => new CaptureAnywhereEngine());
  const [docs, setDocs] = useState<CapturedDocument[]>(() => engine.getDocuments());
  const [selectedDocId, setSelectedDocId] = useState<string>('CAP-DOC-001');
  const [highlightedField, setHighlightedField] = useState<string | null>(null);
  const [postNotice, setPostNotice] = useState<string | null>(null);

  const selectedDoc = docs.find(d => d.id === selectedDocId) || docs[0];

  const handleApprove = (docId: string) => {
    try {
      const res = engine.approveAndPost(docId);
      if (res.success) {
        setDocs([...engine.getDocuments()]);
        setPostNotice(`Journal entry ${res.journalRef} posted to General Ledger!`);
        setTimeout(() => setPostNotice(null), 4000);
      }
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleSimulateIntake = (source: CapturedDocument['source']) => {
    const doc = engine.simulateIntake({
      source,
      vendor: source === 'WHATSAPP_UPI' ? 'Swiggy Instamart Bangalore' : 'Delta Air Lines',
      amount: source === 'WHATSAPP_UPI' ? 42.10 : 389.00,
      tax: source === 'WHATSAPP_UPI' ? 7.50 : 32.00
    });
    setDocs([...engine.getDocuments()]);
    setSelectedDocId(doc.id);
  };

  return (
    <div className="w-full h-full flex flex-col space-y-6 p-6">
      {/* Top Header Card */}
      <motion.div 
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-2xl p-6 backdrop-blur-xl bg-white/70 border border-white/60 shadow-xl relative overflow-hidden"
      >
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-gradient-to-tr from-sky-500 to-indigo-600 text-white shadow-md">
                <Camera className="w-6 h-6" />
              </div>
              <div>
                <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-sky-950 via-indigo-900 to-slate-800">
                  Capture Anywhere Intake Pipeline
                </h1>
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  Feature 10 · WhatsApp / UPI Feeds · Pixel Bounding-Box Provenance · pHash Duplicate Defense
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => handleSimulateIntake('WHATSAPP_UPI')}
              className="px-3.5 py-2 text-xs font-bold rounded-xl bg-emerald-500 text-white shadow-sm hover:bg-emerald-600 transition-all flex items-center gap-1.5"
            >
              <Smartphone className="w-3.5 h-3.5" />
              Simulate WhatsApp / UPI
            </button>
            <button
              onClick={() => handleSimulateIntake('MOBILE_CAMERA')}
              className="px-3.5 py-2 text-xs font-bold rounded-xl bg-sky-500 text-white shadow-sm hover:bg-sky-600 transition-all flex items-center gap-1.5"
            >
              <Camera className="w-3.5 h-3.5" />
              Camera Scan
            </button>
            <button
              onClick={() => handleSimulateIntake('EMAIL_DROPZONE')}
              className="px-3.5 py-2 text-xs font-bold rounded-xl bg-purple-500 text-white shadow-sm hover:bg-purple-600 transition-all flex items-center gap-1.5"
            >
              <Mail className="w-3.5 h-3.5" />
              Email Ingest
            </button>
          </div>
        </div>

        {/* Global Metric Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
          <div className="p-4 rounded-xl bg-white/60 border border-white/80 shadow-sm">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Total Ingested Queue</span>
            <div className="text-2xl font-black text-slate-900 mt-1">
              {docs.length} <span className="text-xs font-medium text-slate-500">Receipts</span>
            </div>
            <div className="text-[11px] text-sky-600 font-semibold mt-0.5">
              Across 3 real-time intake channels
            </div>
          </div>

          <div className="p-4 rounded-xl bg-white/60 border border-white/80 shadow-sm">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Duplicate pHash Alerts</span>
            <div className="text-2xl font-black text-rose-600 mt-1">
              {docs.filter(d => d.isDuplicate).length} <span className="text-xs font-medium text-slate-500">Flags</span>
            </div>
            <div className="text-[11px] text-rose-600 font-semibold mt-0.5">
              Prevented double-reimbursement
            </div>
          </div>

          <div className="p-4 rounded-xl bg-white/60 border border-white/80 shadow-sm">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Average Extraction Confidence</span>
            <div className="text-2xl font-black text-emerald-600 mt-1">
              99.2%
            </div>
            <div className="text-[11px] text-emerald-700 font-semibold mt-0.5">
              Sub-millimeter bounding box alignment
            </div>
          </div>

          <div className="p-4 rounded-xl bg-white/60 border border-white/80 shadow-sm">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Posted to GL</span>
            <div className="text-2xl font-black text-indigo-700 mt-1">
              {docs.filter(d => d.status === 'POSTED_TO_LEDGER').length}
            </div>
            <div className="text-[11px] text-slate-500 font-semibold mt-0.5">
              Zero manual keying required
            </div>
          </div>
        </div>
      </motion.div>

      {postNotice && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-800 text-xs font-bold flex items-center gap-2 shadow-sm"
        >
          <CheckCircle className="w-4 h-4 text-emerald-600" />
          {postNotice}
        </motion.div>
      )}

      {/* Main Split Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left List of Receipts */}
        <div className="lg:col-span-5 space-y-3">
          <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider">Receipt Ingestion Queue</h3>
          <div className="space-y-3">
            {docs.map((doc) => (
              <div
                key={doc.id}
                onClick={() => setSelectedDocId(doc.id)}
                className={`p-4 rounded-xl border transition-all cursor-pointer ${
                  selectedDocId === doc.id
                    ? 'bg-sky-50/70 border-sky-300 shadow-md ring-1 ring-sky-400'
                    : 'bg-white/70 border-white/80 hover:bg-white/90 shadow-sm'
                }`}
              >
                <div className="flex justify-between items-start">
                  <div className="flex items-center gap-2">
                    <span className="p-1.5 rounded-lg bg-slate-100 text-slate-700">
                      {doc.source === 'WHATSAPP_UPI' && <Smartphone className="w-3.5 h-3.5 text-emerald-600" />}
                      {doc.source === 'MOBILE_CAMERA' && <Camera className="w-3.5 h-3.5 text-sky-600" />}
                      {doc.source === 'EMAIL_DROPZONE' && <Mail className="w-3.5 h-3.5 text-purple-600" />}
                      {doc.source === 'DESKTOP_SCAN' && <Scan className="w-3.5 h-3.5 text-indigo-600" />}
                    </span>
                    <div>
                      <h4 className="text-xs font-bold text-slate-900">{doc.vendorName.value}</h4>
                      <p className="text-[10px] text-slate-400 font-mono">{doc.fileName}</p>
                    </div>
                  </div>

                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      doc.isDuplicate
                        ? 'bg-rose-100 text-rose-800'
                        : doc.status === 'POSTED_TO_LEDGER'
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-sky-100 text-sky-800'
                    }`}
                  >
                    {doc.isDuplicate ? 'DUPLICATE' : doc.status.replace(/_/g, ' ')}
                  </span>
                </div>

                <div className="flex justify-between items-center mt-3 pt-2 border-t border-slate-100 text-xs">
                  <span className="text-slate-500 font-mono text-[11px]">{doc.date.value}</span>
                  <span className="font-mono font-bold text-slate-900 text-sm">
                    ${doc.totalAmount.value.toFixed(2)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Bounding Box Visualizer & Extraction Panel */}
        <div className="lg:col-span-7 space-y-4">
          <motion.div
            key={selectedDoc.id}
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            className="rounded-2xl p-6 backdrop-blur-xl bg-white/70 border border-white/60 shadow-xl space-y-5"
          >
            {/* Warning if duplicate */}
            {selectedDoc.isDuplicate && (
              <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-300 text-rose-800 text-xs flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-rose-600 flex-shrink-0" />
                <div>
                  <span className="font-bold">Duplicate Expense Detected via Perceptual Hash!</span>
                  <p className="text-[11px] text-rose-700 mt-0.5">
                    This receipt matches pHash <span className="font-mono">{selectedDoc.perceptualHash}</span> of CAP-DOC-001. Posting blocked by anti-fraud gate.
                  </p>
                </div>
              </div>
            )}

            {/* Document Image Representation with Bounding Boxes */}
            <div>
              <div className="flex justify-between items-center mb-2">
                <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                  <Scan className="w-4 h-4 text-sky-600" />
                  Pixel-Provenance Visual Overlay
                </h4>
                <span className="text-[11px] text-slate-400 font-mono">
                  pHash: {selectedDoc.perceptualHash}
                </span>
              </div>

              {/* Simulated Paper Receipt Canvas */}
              <div className="relative w-full h-64 bg-amber-50/40 rounded-xl border border-amber-200/60 p-4 font-mono text-[11px] text-slate-600 shadow-inner overflow-hidden select-none">
                {/* Background Receipt Text Texture */}
                <div className="opacity-40 space-y-1">
                  <div className="text-center font-bold text-slate-800">*** OFFICIAL TAX RECEIPT ***</div>
                  <div className="text-center">GSTIN / EIN VERIFIED</div>
                  <div className="pt-2">------------------------------------------------</div>
                  <div>1x Chef Special Tasting Menu ............ $120.00</div>
                  <div>1x Reserve Cabernet Sauvignon ........... $45.00</div>
                  <div>1x San Pellegrino Sparkling 750ml ....... $8.50</div>
                  <div>1x Espresso Doppio ....................... $12.00</div>
                  <div>------------------------------------------------</div>
                  <div>SUBTOTAL: ............................... $161.30</div>
                  <div>STATE TAX & SURCHARGES: ................. $24.20</div>
                  <div className="font-bold text-slate-900">GRAND TOTAL: .............................. $185.50</div>
                  <div className="text-center pt-2">THANK YOU FOR YOUR PATRONAGE</div>
                </div>

                {/* Dynamic Bounding Box Highlights */}
                {/* Vendor Name Box */}
                <div
                  onMouseEnter={() => setHighlightedField('vendor')}
                  onMouseLeave={() => setHighlightedField(null)}
                  className={`absolute rounded transition-all cursor-pointer border ${
                    highlightedField === 'vendor'
                      ? 'bg-sky-400/30 border-sky-600 ring-2 ring-sky-500'
                      : 'bg-sky-400/10 border-sky-400/60'
                  }`}
                  style={{
                    top: `${selectedDoc.vendorName.bbox.ymin}%`,
                    left: `${selectedDoc.vendorName.bbox.xmin}%`,
                    width: `${selectedDoc.vendorName.bbox.xmax - selectedDoc.vendorName.bbox.xmin}%`,
                    height: `${selectedDoc.vendorName.bbox.ymax - selectedDoc.vendorName.bbox.ymin}%`
                  }}
                >
                  <span className="absolute -top-3.5 left-0 px-1 py-0.2 text-[8px] font-bold bg-sky-600 text-white rounded">
                    Vendor ({selectedDoc.vendorName.confidencePct}%)
                  </span>
                </div>

                {/* Tax ID Box */}
                <div
                  onMouseEnter={() => setHighlightedField('taxId')}
                  onMouseLeave={() => setHighlightedField(null)}
                  className={`absolute rounded transition-all cursor-pointer border ${
                    highlightedField === 'taxId'
                      ? 'bg-purple-400/30 border-purple-600 ring-2 ring-purple-500'
                      : 'bg-purple-400/10 border-purple-400/60'
                  }`}
                  style={{
                    top: `${selectedDoc.taxId.bbox.ymin}%`,
                    left: `${selectedDoc.taxId.bbox.xmin}%`,
                    width: `${selectedDoc.taxId.bbox.xmax - selectedDoc.taxId.bbox.xmin}%`,
                    height: `${selectedDoc.taxId.bbox.ymax - selectedDoc.taxId.bbox.ymin}%`
                  }}
                >
                  <span className="absolute -top-3.5 left-0 px-1 py-0.2 text-[8px] font-bold bg-purple-600 text-white rounded">
                    Tax ID
                  </span>
                </div>

                {/* Total Box */}
                <div
                  onMouseEnter={() => setHighlightedField('total')}
                  onMouseLeave={() => setHighlightedField(null)}
                  className={`absolute rounded transition-all cursor-pointer border ${
                    highlightedField === 'total'
                      ? 'bg-emerald-400/30 border-emerald-600 ring-2 ring-emerald-500'
                      : 'bg-emerald-400/10 border-emerald-500/70'
                  }`}
                  style={{
                    top: `${selectedDoc.totalAmount.bbox.ymin}%`,
                    left: `${selectedDoc.totalAmount.bbox.xmin}%`,
                    width: `${selectedDoc.totalAmount.bbox.xmax - selectedDoc.totalAmount.bbox.xmin}%`,
                    height: `${selectedDoc.totalAmount.bbox.ymax - selectedDoc.totalAmount.bbox.ymin}%`
                  }}
                >
                  <span className="absolute -top-3.5 right-0 px-1 py-0.2 text-[8px] font-bold bg-emerald-600 text-white rounded">
                    Total: ${selectedDoc.totalAmount.value.toFixed(2)}
                  </span>
                </div>
              </div>
            </div>

            {/* Field Breakdown Table */}
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div 
                onMouseEnter={() => setHighlightedField('vendor')}
                onMouseLeave={() => setHighlightedField(null)}
                className={`p-3 rounded-xl border transition-all cursor-pointer ${
                  highlightedField === 'vendor' ? 'bg-sky-50 border-sky-400 ring-1 ring-sky-400' : 'bg-white/80 border-slate-200'
                }`}
              >
                <span className="text-[10px] text-slate-500 uppercase font-bold">Extracted Vendor</span>
                <div className="font-bold text-slate-900 mt-0.5">{selectedDoc.vendorName.value}</div>
                <div className="text-[10px] text-emerald-600 font-semibold">{selectedDoc.vendorName.confidencePct}% match</div>
              </div>

              <div 
                onMouseEnter={() => setHighlightedField('taxId')}
                onMouseLeave={() => setHighlightedField(null)}
                className={`p-3 rounded-xl border transition-all cursor-pointer ${
                  highlightedField === 'taxId' ? 'bg-purple-50 border-purple-400 ring-1 ring-purple-400' : 'bg-white/80 border-slate-200'
                }`}
              >
                <span className="text-[10px] text-slate-500 uppercase font-bold">Tax Registration #</span>
                <div className="font-bold font-mono text-slate-900 mt-0.5">{selectedDoc.taxId.value}</div>
                <div className="text-[10px] text-purple-600 font-semibold">Validated format</div>
              </div>

              <div className="p-3 rounded-xl bg-white/80 border border-slate-200">
                <span className="text-[10px] text-slate-500 uppercase font-bold">Invoice & Date</span>
                <div className="font-bold text-slate-900 mt-0.5">{selectedDoc.invoiceNumber.value}</div>
                <div className="text-[10px] text-slate-500 font-mono">{selectedDoc.date.value}</div>
              </div>

              <div 
                onMouseEnter={() => setHighlightedField('total')}
                onMouseLeave={() => setHighlightedField(null)}
                className={`p-3 rounded-xl border transition-all cursor-pointer ${
                  highlightedField === 'total' ? 'bg-emerald-50 border-emerald-400 ring-1 ring-emerald-400' : 'bg-white/80 border-slate-200'
                }`}
              >
                <span className="text-[10px] text-slate-500 uppercase font-bold">Total + Tax</span>
                <div className="font-black text-emerald-800 text-sm mt-0.5 font-mono">
                  ${selectedDoc.totalAmount.value.toFixed(2)}
                </div>
                <div className="text-[10px] text-slate-500">Includes ${selectedDoc.taxAmount.value.toFixed(2)} tax</div>
              </div>
            </div>

            {/* Bottom Actions */}
            <div className="flex justify-between items-center pt-2">
              <span className="text-xs text-slate-500">
                {selectedDoc.status === 'POSTED_TO_LEDGER' && (
                  <span className="text-emerald-700 font-bold flex items-center gap-1">
                    <CheckCircle className="w-4 h-4" />
                    Posted as {selectedDoc.journalEntryRef}
                  </span>
                )}
              </span>

              {selectedDoc.status !== 'POSTED_TO_LEDGER' && (
                <button
                  onClick={() => handleApprove(selectedDoc.id)}
                  disabled={selectedDoc.isDuplicate}
                  className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all shadow-md flex items-center gap-2 ${
                    selectedDoc.isDuplicate
                      ? 'bg-slate-300 text-slate-500 cursor-not-allowed'
                      : 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white hover:shadow-lg'
                  }`}
                >
                  <FileCheck2 className="w-4 h-4" />
                  Approve & Post to General Ledger
                </button>
              )}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
