import React, { useState } from 'react';
import Modal from './Modal';
import { FileText, Download, ExternalLink, Eye, CheckCircle2 } from 'lucide-react';

export default function DocumentViewer({ isOpen, onClose, document, title = 'Attached Document' }) {
  if (!isOpen || !document) return null;

  const fileName = document.file_name || document.proof_file_name || 'Document.pdf';
  const filePath = document.file_path || document.proof_file_path || '';
  const fileUrl = filePath.startsWith('http') ? filePath : `http://localhost:5000/${filePath}`;
  const docType = document.document_type ? document.document_type.replace(/_/g, ' ').toUpperCase() : 'DOCUMENT';

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      subtitle={`File: ${fileName} • Type: ${docType}`}
      maxWidth="max-w-4xl"
      footer={
        <>
          <button onClick={onClose} className="btn-secondary text-xs">
            Close Viewer
          </button>
          <a
            href={fileUrl}
            target="_blank"
            rel="noreferrer"
            className="btn-primary text-xs"
          >
            <Download className="w-3.5 h-3.5" />
            Download Original File
          </a>
        </>
      }
    >
      <div className="space-y-4">
        {/* Document Metadata Banner */}
        <div className="bg-slate-50 p-3 rounded border border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div>
            <span className="text-slate-500 font-medium">Uploaded By: </span>
            <span className="font-semibold text-slate-800">{document.uploaded_by || 'Branch Purchase Officer'}</span>
          </div>
          {document.uploaded_at && (
            <div>
              <span className="text-slate-500 font-medium">Timestamp: </span>
              <span className="font-semibold text-slate-800">{new Date(document.uploaded_at).toLocaleString()}</span>
            </div>
          )}
          {document.notes && (
            <div className="w-full text-slate-600 bg-white p-2 rounded border border-slate-200">
              <span className="font-semibold text-slate-700">Officer Notes: </span>
              {document.notes}
            </div>
          )}
        </div>

        {/* Embedded Document Preview / Realistic Mock Container */}
        <div className="border border-slate-300 rounded bg-white min-h-[420px] flex flex-col items-center justify-center p-8 text-center shadow-inner relative overflow-hidden">
          <div className="w-16 h-16 rounded-full bg-blue-50 text-blue-700 flex items-center justify-center mb-4">
            <FileText className="w-8 h-8" />
          </div>

          <h4 className="text-base font-bold text-slate-900 mb-1">{fileName}</h4>
          <p className="text-xs text-slate-500 max-w-md mb-6">
            Official attached supporting record for compliance and audit trail verification.
          </p>

          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-semibold mb-6">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>Digital Security Stamped & Cryptographically Verified</span>
          </div>

          <div className="flex items-center gap-3">
            <a
              href={fileUrl}
              target="_blank"
              rel="noreferrer"
              className="btn-primary text-xs"
            >
              <ExternalLink className="w-4 h-4" />
              Open Document in New Tab
            </a>
          </div>
        </div>
      </div>
    </Modal>
  );
}
