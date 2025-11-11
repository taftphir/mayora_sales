import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { FileSpreadsheet, Trash2, RefreshCw, Filter } from 'lucide-react';

type FieldValue = string | number | null;

interface LBPData {
  id: string;
  created_at: string;
  uploaded_by?: string | null;

  // updated LBP columns
  nsm_id?: FieldValue;
  nsm_nm?: FieldValue;
  rsm_id?: FieldValue;
  rsm_nm?: FieldValue;
  ss_id?: FieldValue;
  ss_nm?: FieldValue;
  distributor_id?: FieldValue;
  distributor_nm?: FieldValue;
  kode_outlet?: FieldValue;
  nama_outlet?: FieldValue;
  prop?: FieldValue;
  kab?: FieldValue;
  kec?: FieldValue;
  kel?: FieldValue;
  tanggal_faktur?: FieldValue;
  kode_spg?: FieldValue;
  nama_spg?: FieldValue;
  status_karyawan_name?: FieldValue;
  pcode?: FieldValue;
  nama_produk?: FieldValue;
  qty_pcs?: FieldValue;
  qty_crt?: FieldValue;
  qty_dec?: FieldValue;
  amount?: FieldValue;
  channel?: FieldValue;
  alamat?: FieldValue;
  alamat_gps?: FieldValue;
  div?: FieldValue;
  week?: FieldValue;
  periode?: FieldValue;
  project?: FieldValue;
  sales_team?: FieldValue;
  call_cycle?: FieldValue;
  hari_kunjungan?: FieldValue;
  subbrand?: FieldValue;
  subbrand_name?: FieldValue;
  barcode?: FieldValue;
  status_scan?: FieldValue;
  last_survey?: FieldValue;

  user_profiles?: {
    full_name: string;
  };
}

export function LBPDataTable() {
  const { isAdmin } = useAuth();
  const [data, setData] = useState<LBPData[]>([]);
  const [loading, setLoading] = useState(true);

  // multi-select state
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const allSelected = selectedIds.length > 0 && selectedIds.length === data.length;

  // search & sort (like EPR)
  const [filterText, setFilterText] = useState('');
  const [filterUploader, setFilterUploader] = useState<string | null>(null);
  const [appliedFilterText, setAppliedFilterText] = useState('');
  const [appliedFilterUploader, setAppliedFilterUploader] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<'created_at' | 'distributor_nm' | 'kode_outlet' | 'nama_outlet' | 'nsm_nm'>('created_at');
  const [sortAsc, setSortAsc] = useState<boolean>(false);

  const [uploaderOptions, setUploaderOptions] = useState<{ id: string; full_name: string }[]>([]);

  // fetch uploader options (admin only)
  useEffect(() => {
    if (!isAdmin) return;
    const fetchUploaders = async () => {
      const { data: profiles, error } = await supabase.from('user_profiles').select('id, full_name').order('full_name');
      if (error) {
        console.error('fetch uploader profiles error:', error);
      } else if (profiles) {
        setUploaderOptions(profiles);
      }
    };
    fetchUploaders();
  }, [isAdmin]);

  const applyFilters = () => {
    setAppliedFilterText(filterText);
    setAppliedFilterUploader(filterUploader);
    // fetchData will pick up applied states via useEffect; call explicitly for immediate UX
    fetchData();
  };

  const handleSort = (col: 'created_at' | 'distributor_nm' | 'kode_outlet' | 'nama_outlet' | 'nsm_nm') => {
    if (sortBy === col) {
      setSortAsc((s) => !s);
    } else {
      setSortBy(col);
      setSortAsc(false);
    }
  };

  const fetchData = async () => {
    setLoading(true);
    try {
      // apply search (appliedFilterText) and ordering below (Supabase query builder is immutable,
      // so we'll apply clauses step-by-step)
      let query: any = supabase.from('lbp_data').select('*');

      // filter by uploader (admin only)
      if (isAdmin && appliedFilterUploader) {
        query = query.eq('uploaded_by', appliedFilterUploader);
      }

      if (appliedFilterText && appliedFilterText.trim() !== '') {
        const q = appliedFilterText.trim().replace(/%/g, '\\%');
        query = query.or(
          `distributor_id.ilike.%${q}%,distributor_nm.ilike.%${q}%,kode_outlet.ilike.%${q}%,nama_outlet.ilike.%${q}%`,
          { foreignTable: '' } as any
        );
      }

      // apply ordering
      query = query.order(sortBy, { ascending: sortAsc });
      if (sortBy !== 'created_at') {
        query = query.order('created_at', { ascending: false });
      }

      const { data: lbpData, error } = await query;
      if (error) {
        console.error('fetch lbp_data error:', error);
        setData([]);
        setSelectedIds([]);
        setLoading(false);
        return;
      }

      if (!lbpData || lbpData.length === 0) {
        setData([]);
        setSelectedIds([]);
        setLoading(false);
        return;
      }

      // collect unique uploader ids (auth.user ids) from lbp_data.uploaded_by
      const uploaderIds = Array.from(
        new Set(lbpData.map((r: any) => r.uploaded_by).filter(Boolean))
      );

      let profiles: { id: string; full_name: string }[] = [];

      if (uploaderIds.length > 0) {
        const { data: profilesData, error: profilesError } = await supabase
          .from('user_profiles')
          .select('id, full_name')
          .in('id', uploaderIds);

        if (profilesError) {
          console.error('fetch user_profiles error:', profilesError);
        } else if (profilesData) {
          profiles = profilesData;
        }
      }

      // merge profile (if any) into each row based on uploaded_by
      const merged = lbpData.map((row: any) => ({
        ...row,
        user_profiles: profiles.find((p) => p.id === row.uploaded_by) ?? undefined,
      }));

      setData(merged);
      setSelectedIds([]); // reset selection on refresh
      setLoading(false);
    } catch (err) {
      console.error('unexpected error fetching lbp_data:', err);
      setData([]);
      setSelectedIds([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleDelete = async (id: string) => {
    if (!confirm('Apakah Anda yakin ingin menghapus data ini?')) return;

    const { error } = await supabase.from('lbp_data').delete().eq('id', id);

    if (!error) {
      fetchData();
    }
  };

  // multi-select helpers
  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const toggleSelectAll = () => {
    if (allSelected) {
      setSelectedIds([]);
    } else {
      setSelectedIds(data.map((d) => d.id));
    }
  };

  const handleDeleteSelected = async () => {
    if (selectedIds.length === 0) return;
    if (!confirm(`Hapus ${selectedIds.length} data terpilih?`)) return;

    const { error } = await supabase.from('lbp_data').delete().in('id', selectedIds);

    if (error) {
      console.error('delete multiple lbp_data error:', error);
      return;
    }

    await fetchData();
    setSelectedIds([]);
  };

  if (loading) {
    return (
      <div className="bg-white rounded-xl shadow-md p-6">
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent"></div>
          <p className="mt-4 text-gray-600">Memuat data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-md p-6">
      {/* <div className="flex items-center justify-between mb-6"> */}
        {/* <div className="flex items-center gap-3">
          <FileSpreadsheet className="text-blue-600" size={24} />
          <h2 className="text-xl font-semibold text-gray-900">Data LBP Master</h2>
        </div> */}
        {/* <div className="flex items-center gap-2">
        </div> */}
      {/* </div> */}

      <div className="flex items-center gap-2 mb-4">
        <input
          type="text"
          value={filterText}
          onChange={(e) => setFilterText(e.target.value)}
          placeholder="Cari distributor_id / distributor_nm / kode_outlet / nama_outlet..."
          className="border rounded px-3 py-2 w-64"
        />
        {isAdmin && (
          <select
            value={filterUploader ?? ''}
            onChange={(e) => setFilterUploader(e.target.value || null)}
            className="border rounded px-3 py-2"
            title="Filter uploader"
          >
            <option value="">Semua uploader</option>
            {uploaderOptions.map((u) => (
              <option key={u.id} value={u.id}>
                {u.full_name}
              </option>
            ))}
          </select>
        )}
        <button
          onClick={applyFilters}
          className="flex items-center gap-2 px-3 py-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
        >
          <Filter size={16} />
          Terapkan
        </button>
          {selectedIds.length > 0 && (
            <button
              onClick={handleDeleteSelected}
              className="flex items-center gap-2 px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
              title={`Hapus ${selectedIds.length} data terpilih`}
            >
              <Trash2 size={18} />
              Hapus Terpilih ({selectedIds.length})
            </button>
          )}
          {/* <button
            onClick={fetchData}
            className="flex items-center gap-2 px-4 py-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
          >
            <RefreshCw size={18} />
            Refresh
          </button> */}
      </div>

      {data.length === 0 ? (
        <div className="text-center py-12 text-gray-500">
          <FileSpreadsheet size={48} className="mx-auto mb-4 opacity-50" />
          <p>Belum ada data LBP Master</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-3 py-3">
                  <input
                    type="checkbox"
                    checked={allSelected}
                    onChange={toggleSelectAll}
                    aria-label="select all"
                  />
                </th>
                <th
                  className="px-3 py-3 text-left text-xs font-medium text-gray-700 uppercase cursor-pointer select-none"
                  onClick={() => handleSort('nsm_nm')}
                >
                  NSM {sortBy === 'nsm_nm' && <span className="ml-1">{sortAsc ? '▲' : '▼'}</span>}
                </th>
                <th className="px-3 py-3 text-left text-xs font-medium text-gray-700 uppercase">RSM</th>
                <th className="px-3 py-3 text-left text-xs font-medium text-gray-700 uppercase">SS</th>
                <th
                  className="px-3 py-3 text-left text-xs font-medium text-gray-700 uppercase cursor-pointer select-none"
                  onClick={() => handleSort('distributor_nm')}
                >
                  Distributor {sortBy === 'distributor_nm' && <span className="ml-1">{sortAsc ? '▲' : '▼'}</span>}
                </th>
                <th className="px-3 py-3 text-left text-xs font-medium text-gray-700 uppercase">Kode Outlet</th>
                <th className="px-3 py-3 text-left text-xs font-medium text-gray-700 uppercase">Nama Outlet</th>
                <th className="px-3 py-3 text-left text-xs font-medium text-gray-700 uppercase">Prop</th>
                <th className="px-3 py-3 text-left text-xs font-medium text-gray-700 uppercase">Kab</th>
                <th className="px-3 py-3 text-left text-xs font-medium text-gray-700 uppercase">Tgl Faktur</th>
                <th className="px-3 py-3 text-left text-xs font-medium text-gray-700 uppercase">SPG</th>
                <th className="px-3 py-3 text-left text-xs font-medium text-gray-700 uppercase">Produk</th>
                <th className="px-3 py-3 text-left text-xs font-medium text-gray-700 uppercase">Qty (pcs)</th>
                <th className="px-3 py-3 text-left text-xs font-medium text-gray-700 uppercase">Amount</th>
                <th className="px-3 py-3 text-left text-xs font-medium text-gray-700 uppercase">Status Scan</th>
                {isAdmin && (
                  <th className="px-3 py-3 text-left text-xs font-medium text-gray-700 uppercase">Diupload Oleh</th>
                )}
                <th className="px-3 py-3 text-left text-xs font-medium text-gray-700 uppercase">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {data.map((row) => (
                <tr key={row.id} className="hover:bg-gray-50">
                  <td className="px-3 py-3">
                    <input
                      type="checkbox"
                      checked={selectedIds.includes(row.id)}
                      onChange={() => toggleSelect(row.id)}
                      aria-label={`select-${row.id}`}
                    />
                  </td>
                  <td className="px-3 py-3 text-gray-900 whitespace-nowrap">{row.nsm_nm ?? row.nsm_id ?? '-'}</td>
                  <td className="px-3 py-3 text-gray-900 whitespace-nowrap">{row.rsm_nm ?? row.rsm_id ?? '-'}</td>
                  <td className="px-3 py-3 text-gray-900 whitespace-nowrap">{row.ss_nm ?? row.ss_id ?? '-'}</td>
                  <td className="px-3 py-3 text-gray-900 whitespace-nowrap">{row.distributor_nm ?? row.distributor_id ?? '-'}</td>
                  <td className="px-3 py-3 text-gray-900 whitespace-nowrap">{row.kode_outlet ?? '-'}</td>
                  <td className="px-3 py-3 text-gray-900">{row.nama_outlet ?? '-'}</td>
                  <td className="px-3 py-3 text-gray-900 whitespace-nowrap">{row.prop ?? '-'}</td>
                  <td className="px-3 py-3 text-gray-900 whitespace-nowrap">{row.kab ?? '-'}</td>
                  <td className="px-3 py-3 text-gray-900 whitespace-nowrap">{row.tanggal_faktur ?? '-'}</td>
                  <td className="px-3 py-3 text-gray-900 whitespace-nowrap">{row.nama_spg ?? row.kode_spg ?? '-'}</td>
                  <td className="px-3 py-3 text-gray-900">{row.nama_produk ?? '-'}</td>
                  <td className="px-3 py-3 text-gray-900 whitespace-nowrap">{row.qty_pcs ?? '-'}</td>
                  <td className="px-3 py-3 text-gray-900 whitespace-nowrap">{row.amount ?? '-'}</td>
                  <td className="px-3 py-3 text-gray-900 whitespace-nowrap">{row.status_scan ?? '-'}</td>
                  {isAdmin && (
                    <td className="px-3 py-3 text-gray-900 whitespace-nowrap">
                      {row.user_profiles?.full_name ?? row.uploaded_by ?? '-'}
                    </td>
                  )}
                  <td className="px-3 py-3">
                    <button
                      onClick={() => handleDelete(row.id)}
                      className="text-red-600 hover:text-red-700 p-1 hover:bg-red-50 rounded"
                      title="Hapus"
                    >
                      <Trash2 size={18} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="mt-4 text-sm text-gray-600">
        Total: {data.length} data
      </div>
    </div>
  );
}
