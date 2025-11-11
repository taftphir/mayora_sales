import { useState } from 'react';
import { Upload, FileSpreadsheet, AlertCircle, CheckCircle } from 'lucide-react';
import * as XLSX from 'xlsx';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';

type FileType = 'epr' | 'lbp';

interface UploadResult {
  success: boolean;
  message: string;
  count?: number;
}

export function FileUpload() {
  const { user } = useAuth();
  const [uploading, setUploading] = useState(false);
  const [result, setResult] = useState<UploadResult | null>(null);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, fileType: FileType) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;

    setUploading(true);
    setResult(null);

    try {
      const data = await file.arrayBuffer();
      const workbook = XLSX.read(data);
      const worksheet = workbook.Sheets[workbook.SheetNames[0]];
      const jsonData = XLSX.utils.sheet_to_json(worksheet);

      if (fileType === 'epr') {
        // normalisasi header -> uppercase alphanumeric keys
        const normalize = (row: any) => {
          const out: Record<string, any> = {};
          Object.keys(row).forEach((k) => {
            const nk = k.toString().replace(/[^a-z0-9]/gi, '').toUpperCase();
            out[nk] = row[k];
          });
          return out;
        };

        const eprRecords = jsonData.map((row: any) => {
          const r = normalize(row);
          return {
            uploaded_by: user.id,
            spv: r['SPV'] ?? null,
            rsm: r['RSM'] ?? null,
            ss: r['SS'] ?? null,
            distributor_id: r['DISTRIBUTORID'] ?? r['DISTRIBUTOR_ID'] ?? null,
            distributor_nm: r['DISTRIBUTORNM'] ?? r['DISTRIBUTOR'] ?? null,
            spg_id: r['SPGID'] ?? null,
            spg_nm: r['SPGNM'] ?? null,
            is_enable: r['ISENABLE'] ?? r['IS_ENABLE'] ?? null,
            year: r['YEAR'] ?? null,
            period: r['PERIOD'] ?? null,
            hke: r['HKE'] ?? null,
            hka: r['HKA'] ?? null,
            cb_cover: r['CBCOVER'] ?? null,
            cb_kpl: r['CBKPL'] ?? r['CB_KPL'] ?? null,
            target_call: r['TARGETCALL'] ?? null,
            target_call_kpl: r['TARGETCALLKPL'] ?? null,
            target_call_non_kpl: r['TARGETCALLNONKPL'] ?? null,
            real_call_kpl: r['REALCALLKPL'] ?? null,
            real_call_non_kpl: r['REALCALLNONKPL'] ?? null,
            total_ec_kpl: r['TOTALECKPL'] ?? null,
            total_ec_non_kpl: r['TOTALECNONKPL'] ?? null,
            total_ec_global: r['TOTALECGLOBAL'] ?? null,
            total_ec_scan_kpl: r['TOTALECSCANKPL'] ?? null,
            total_ec_scan_non_kpl: r['TOTALECSCANNONKPL'] ?? null,
            total_ec_scan_global: r['TOTALECSCANGLOBAL'] ?? null,
            oa: r['OA'] ?? null,
            omzet: r['OMZET'] ?? null,
            ipt: r['IPT'] ?? null,
            project: r['PROJECT'] ?? null,
            scan: r['SCAN'] ?? null,
            scan_kpl: r['SCANKPL'] ?? null,
            scan_non_kpl: r['SCANNONKPL'] ?? null,
            ato: r['ATO'] ?? null,
            noc: r['NOC'] ?? null,
          };
        });

        const { error } = await supabase.from('epr_data').insert(eprRecords);

        if (error) throw error;

        setResult({
          success: true,
          message: 'Data EPR berhasil diupload',
          count: eprRecords.length,
        });
      } else {
        // normalize headers to uppercase alphanumeric keys
        const normalize = (row: any) => {
          const out: Record<string, any> = {};
          Object.keys(row).forEach((k) => {
            const nk = k.toString().replace(/[^a-z0-9]/gi, '').toUpperCase();
            out[nk] = row[k];
          });
          return out;
        };

        const lbpRecords = jsonData.map((row: any) => {
          const r = normalize(row);
          return {
            uploaded_by: user.id,
            nsm_id: r['NSM_ID'] ?? r['NSMID'] ?? r['NSM'] ?? null,
            nsm_nm: r['NSM_NM'] ?? r['NSMNM'] ?? r['NSMNAME'] ?? null,
            rsm_id: r['RSM_ID'] ?? r['RSMID'] ?? null,
            rsm_nm: r['RSM_NM'] ?? r['RSMNM'] ?? null,
            ss_id: r['SS_ID'] ?? r['SSID'] ?? null,
            ss_nm: r['SS_NM'] ?? r['SSNM'] ?? null,
            distributor_id: r['DISTRIBUTOR_ID'] ?? r['DISTRIBUTORID'] ?? r['DISTRIBUTOR'] ?? null,
            distributor_nm: r['DISTRIBUTOR_NM'] ?? r['DISTRIBUTORNM'] ?? null,
            kode_outlet: r['KODE_OUTLET'] ?? r['KODEOUTLET'] ?? null,
            nama_outlet: r['NAMA_OUTLET'] ?? r['NAMAOUTLET'] ?? null,
            prop: r['PROP'] ?? null,
            kab: r['KAB'] ?? null,
            kec: r['KEC'] ?? null,
            kel: r['KEL'] ?? null,
            tanggal_faktur: r['TANGGAL_FAKTUR'] ?? r['TANGGALFAKTUR'] ?? r['TANGGAL'] ?? null,
            kode_spg: r['KODE_SPG'] ?? r['KODESPG'] ?? null,
            nama_spg: r['NAMA_SPG'] ?? r['NAMASPG'] ?? null,
            status_karyawan_name: r['STATUS_KARYAWAN_NAME'] ?? r['STATUSKARYAWANNAME'] ?? null,
            pcode: r['PCODE'] ?? null,
            nama_produk: r['NAMA_PRODUK'] ?? r['NAMAPRODUK'] ?? null,
            qty_pcs: r['QTY_PCS'] ?? r['QTYPCS'] ?? null,
            qty_crt: r['QTY_CRT'] ?? r['QTYCRT'] ?? null,
            qty_dec: r['QTY_DEC'] ?? r['QTYDEC'] ?? null,
            amount: r['AMOUNT'] ?? null,
            channel: r['CHANNEL'] ?? null,
            alamat: r['ALAMAT'] ?? null,
            alamat_gps: r['ALAMAT_GPS'] ?? r['ALAMATGPS'] ?? null,
            div: r['DIV'] ?? null,
            week: r['WEEK'] ?? null,
            periode: r['PERIODE'] ?? r['PERIOD'] ?? null,
            project: r['PROJECT'] ?? null,
            sales_team: r['SALES_TEAM'] ?? r['SALESTEAM'] ?? null,
            call_cycle: r['CALL_CYCLE'] ?? r['CALLCYCLE'] ?? null,
            hari_kunjungan: r['HARI_KUNJUNGAN'] ?? r['HARIKUNJUNGAN'] ?? null,
            subbrand: r['SUBBRAND'] ?? null,
            subbrand_name: r['SUBBRAND_NAME'] ?? r['SUBBRANDNAME'] ?? null,
            barcode: r['BARCODE'] ?? null,
            status_scan: r['STATUS_SCAN'] ?? r['STATUSSCAN'] ?? null,
            last_survey: r['LAST_SURVEY'] ?? r['LASTSURVEY'] ?? null,
          };
        });

        const { error } = await supabase.from('lbp_data').insert(lbpRecords);

        if (error) throw error;

        setResult({
          success: true,
          message: 'Data LBP Master berhasil diupload',
          count: lbpRecords.length,
        });
      }
    } catch (error) {
      setResult({
        success: false,
        message: error instanceof Error ? error.message : 'Terjadi kesalahan saat upload',
      });
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-md p-6">
        <div className="flex items-center gap-3 mb-4">
          <Upload className="text-blue-600" size={24} />
          <h2 className="text-xl font-semibold text-gray-900">Upload File Excel</h2>
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 hover:border-blue-500 transition-colors">
            <label className="cursor-pointer block text-center">
              <FileSpreadsheet className="mx-auto text-gray-400 mb-3" size={48} />
              <span className="text-sm font-medium text-gray-700 block mb-2">
                Upload File LBP Master
              </span>
              <input
                type="file"
                accept=".xlsx,.xls"
                onChange={(e) => handleFileUpload(e, 'lbp')}
                className="hidden"
                disabled={uploading}
              />
              <span className="text-xs text-gray-500">
                Klik untuk memilih file Excel
              </span>
            </label>
          </div>
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 hover:border-blue-500 transition-colors">
            <label className="cursor-pointer block text-center">
              <FileSpreadsheet className="mx-auto text-gray-400 mb-3" size={48} />
              <span className="text-sm font-medium text-gray-700 block mb-2">
                Upload File EPR
              </span>
              <input
                type="file"
                accept=".xlsx,.xls"
                onChange={(e) => handleFileUpload(e, 'epr')}
                className="hidden"
                disabled={uploading}
              />
              <span className="text-xs text-gray-500">
                Klik untuk memilih file Excel
              </span>
            </label>
          </div>
        </div>

        {uploading && (
          <div className="mt-4 text-center">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-blue-600 border-t-transparent"></div>
            <p className="mt-2 text-sm text-gray-600">Mengupload file...</p>
          </div>
        )}

        {result && (
          <div
            className={`mt-4 p-4 rounded-lg flex items-start gap-3 ${
              result.success ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'
            }`}
          >
            {result.success ? (
              <CheckCircle size={20} className="flex-shrink-0 mt-0.5" />
            ) : (
              <AlertCircle size={20} className="flex-shrink-0 mt-0.5" />
            )}
            <div>
              <p className="font-medium">{result.message}</p>
              {result.count && (
                <p className="text-sm mt-1">Total: {result.count} baris data</p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
