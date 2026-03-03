
import React, { useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { ChevronLeft, Printer, Download, Anchor, MapPin, FileCheck, CheckCircle2, ExternalLink } from 'lucide-react';
// @ts-ignore
import html2pdf from 'html2pdf.js';

const PermitDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { permits, vessels } = useApp();
  const printRef = useRef<HTMLDivElement>(null);
  
  const permit = permits.find(p => p.id === id);
  const vessel = vessels.find(v => v.id === permit?.shipId);

  if (!permit) return <div className="p-8">Permit not found.</div>;

  const handleDownloadPDF = () => {
    const element = printRef.current;
    if (!element) return;

    const opt = {
      margin: 10,
      filename: `${permit.permitNo}_${vessel?.name || 'Permit'}.pdf`,
      image: { type: 'jpeg' as const, quality: 0.98 },
      html2canvas: { scale: 2, useCORS: true },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' as const }
    };

    html2pdf().set(opt).from(element).save();
  };

  return (
    <div className="p-8 max-w-5xl mx-auto">
      <button 
        onClick={() => navigate(-1)} 
        className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-800 mb-8 transition-colors print:hidden"
      >
        <ChevronLeft className="w-4 h-4" /> Back to List
      </button>

      <div className="flex justify-between items-start mb-8 print:hidden">
        <div>
          <h1 className="text-3xl font-black text-gray-900 tracking-tight">{permit.permitNo}</h1>
          <p className="text-gray-500 font-medium">Boarding Permit Details</p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={handleDownloadPDF}
            className="flex items-center gap-2 bg-emerald-600 text-white px-5 py-2 rounded-xl text-sm font-bold shadow-lg shadow-emerald-500/30 hover:bg-emerald-700 transition-all"
          >
            <Download className="w-4 h-4" /> Download PDF
          </button>
          <button 
            onClick={() => window.print()}
            className="flex items-center gap-2 bg-blue-600 text-white px-5 py-2 rounded-xl text-sm font-bold shadow-lg shadow-blue-500/30 hover:bg-blue-700 transition-all"
          >
            <Printer className="w-4 h-4" /> Print Permit
          </button>
        </div>
      </div>

      <div ref={printRef} className="page-container bg-white shadow-2xl mx-auto print:shadow-none print:m-0 relative" style={{ width: '210mm', minHeight: '296mm', padding: '20mm', boxSizing: 'border-box', fontFamily: 'Helvetica, Arial, sans-serif', color: '#333' }}>
        {/* Status Stamp */}
        <div className={`absolute top-[40px] right-[50px] border-4 px-[15px] py-[5px] text-[20px] font-[900] uppercase rotate-[5deg] opacity-80 rounded-[4px] ${
          permit.status === 'Completed' ? 'border-emerald-600 text-emerald-600' : 'border-[#e74c3c] text-[#e74c3c]'
        }`}>
          {permit.status === 'Completed' ? 'DONE' : 'PENDING'}
        </div>

        {/* Header */}
        <div className="text-center border-b-4 border-[#1a3a5a] pb-[10px] mb-[30px]">
          <h1 className="m-0 text-[#1a3a5a] text-[28px] tracking-[2px] font-bold uppercase">Permit On Board</h1>
        </div>

        {/* Permit Number */}
        <div className="mb-[25px]">
          <table className="w-full border-collapse">
            <tbody>
              <tr>
                <td className="w-[180px] font-bold text-[#555] py-[8px] px-[5px] text-[14px]">Permit Number</td>
                <td className="py-[8px] px-[5px] text-[14px]">: {permit.permitNo}</td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Vessel Information */}
        <div className="mb-[25px]">
          <div className="bg-[#1a3a5a] text-white px-[12px] py-[6px] text-[14px] font-bold uppercase mb-[15px]">Vessel Information</div>
          <table className="w-full border-collapse">
            <tbody>
              <tr>
                <td className="w-[180px] font-bold text-[#555] py-[8px] px-[5px] text-[14px]">Target Ship</td>
                <td className="py-[8px] px-[5px] text-[14px] uppercase">: {vessel?.name || '-'}</td>
              </tr>
              <tr>
                <td className="w-[180px] font-bold text-[#555] py-[8px] px-[5px] text-[14px]">Current Position</td>
                <td className="py-[8px] px-[5px] text-[14px] uppercase">: {permit.currentLocation || '-'}</td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Requester & Date */}
        <div className="mb-[25px]">
          <div className="bg-[#1a3a5a] text-white px-[12px] py-[6px] text-[14px] font-bold uppercase mb-[15px]">Requester & Date</div>
          <table className="w-full border-collapse">
            <tbody>
              <tr>
                <td className="w-[180px] font-bold text-[#555] py-[8px] px-[5px] text-[14px]">Requester Company</td>
                <td className="py-[8px] px-[5px] text-[14px] uppercase">: PT. Automata Info Nusantara</td>
              </tr>
              <tr>
                <td className="w-[180px] font-bold text-[#555] py-[8px] px-[5px] text-[14px]">Boarding Date</td>
                <td className="py-[8px] px-[5px] text-[14px] uppercase">: {permit.date}</td>
              </tr>
              <tr>
                <td className="w-[180px] font-bold text-[#555] py-[8px] px-[5px] text-[14px]">PIC Approval</td>
                <td className="py-[8px] px-[5px] text-[14px] uppercase">: {permit.picApproval}</td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Purpose of Boarding */}
        <div className="mb-[25px]">
          <div className="bg-[#1a3a5a] text-white px-[12px] py-[6px] text-[14px] font-bold uppercase mb-[15px]">Purpose of Boarding</div>
          <div className="p-[10px] border border-dashed border-[#bdc3c7] min-h-[50px] text-[14px]">
            {permit.purpose}
          </div>
        </div>

        {/* Visitor Manifest */}
        <div className="mb-[25px]">
          <div className="bg-[#1a3a5a] text-white px-[12px] py-[6px] text-[14px] font-bold uppercase mb-[15px]">Visitor Manifest (Person)</div>
          <table className="w-full border-collapse mt-[10px]">
            <thead>
              <tr>
                <th className="bg-[#f2f4f6] border border-[#1a3a5a] p-[10px] text-[13px] text-left w-[10%]">No</th>
                <th className="bg-[#f2f4f6] border border-[#1a3a5a] p-[10px] text-[13px] text-left w-[50%]">Full Name</th>
                <th className="bg-[#f2f4f6] border border-[#1a3a5a] p-[10px] text-[13px] text-left w-[40%]">ID Number</th>
              </tr>
            </thead>
            <tbody>
              {(permit.visitors || []).map((v, i) => (
                <tr key={v.id}>
                  <td className="border border-[#bdc3c7] p-[10px] text-[13px]">{i + 1}</td>
                  <td className="border border-[#bdc3c7] p-[10px] text-[13px] uppercase">{v.fullName}</td>
                  <td className="border border-[#bdc3c7] p-[10px] text-[13px] font-mono">{v.nik}</td>
                </tr>
              ))}
              {(!permit.visitors || permit.visitors.length === 0) && (
                <tr>
                  <td colSpan={3} className="border border-[#bdc3c7] p-[10px] text-[13px] text-center italic">No visitors listed</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
      
      <style>{`
        @media print {
          @page { size: A4; margin: 0; }
          body { background-color: white !important; margin: 0; padding: 0; }
          .print\\:hidden { display: none !important; }
          .page-container { margin: 0 !important; box-shadow: none !important; width: 210mm !important; height: 297mm !important; }
          nav, header, aside, .sidebar, .topbar { display: none !important; }
          .ml-64 { margin-left: 0 !important; }
        }
      `}</style>
    </div>
  );
};

export default PermitDetail;
