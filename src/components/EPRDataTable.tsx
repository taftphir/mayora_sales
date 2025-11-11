import { useEffect, useRef, useState } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { FileText, Trash2, RefreshCw, Filter } from 'lucide-react';

type FieldValue = string | number | boolean | null;

interface EPRData {
  id: string;
  created_at: string;
  uploaded_by?: string | null;

  spv?: FieldValue;
  rsm?: FieldValue;
  ss?: FieldValue;
  distributor_id?: FieldValue;
  distributor_nm?: FieldValue;
  spg_id?: FieldValue;
  spg_nm?: FieldValue;
  is_enable?: FieldValue;
  year?: FieldValue;
  period?: FieldValue;
  hke?: FieldValue;
  hka?: FieldValue;
  cb_cover?: FieldValue;
  cb_kpl?: FieldValue;

  target_call?: FieldValue;
  target_call_kpl?: FieldValue;
  target_call_non_kpl?: FieldValue;
  real_call_kpl?: FieldValue;
  real_call_non_kpl?: FieldValue;

  total_ec_kpl?: FieldValue;
  total_ec_non_kpl?: FieldValue;
  total_ec_global?: FieldValue;
  total_ec_scan_kpl?: FieldValue;
  total_ec_scan_non_kpl?: FieldValue;
  total_ec_scan_global?: FieldValue;

  oa?: FieldValue;
  omzet?: FieldValue;
  ipt?: FieldValue;
  project?: FieldValue;
  scan?: FieldValue;
  scan_kpl?: FieldValue;
  scan_non_kpl?: FieldValue;
  ato?: FieldValue;
  noc?: FieldValue;

  user_profiles?: {
    id: string;
    full_name: string;
  };
}

// --- add this constant to avoid inline cast/parsing issues ---
const detailFields: (keyof EPRData)[] = [
  'spv','rsm','ss','distributor_id','distributor_nm','spg_id','spg_nm',
  'is_enable','year','period','hke','hka','cb_cover','cb_kpl',
  'target_call','target_call_kpl','target_call_non_kpl',
  'real_call_kpl','real_call_non_kpl','total_ec_kpl','total_ec_non_kpl','total_ec_global',
  'total_ec_scan_kpl','total_ec_scan_non_kpl','total_ec_scan_global',
  'oa','omzet','ipt','project','scan','scan_kpl','scan_non_kpl','ato','noc'
];

export function EPRDataTable() {
  const { isAdmin, user } = useAuth();
  const [data, setData] = useState<EPRData[]>([]);
  const [loading, setLoading] = useState(true);

  // multi selection
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const allSelected = selectedIds.length > 0 && selectedIds.length === data.length;

  // draft (input) filters - user edits these
  const [filterText, setFilterText] = useState('');
  const [filterUploader, setFilterUploader] = useState<string | null>(null);
  const [dateFrom, setDateFrom] = useState<string | null>(null);
  const [dateTo, setDateTo] = useState<string | null>(null);

  // applied filters - used by fetchData only after "Terapkan" clicked
  const [appliedFilterText, setAppliedFilterText] = useState('');
  const [appliedFilterUploader, setAppliedFilterUploader] = useState<string | null>(null);
  const [appliedDateFrom, setAppliedDateFrom] = useState<string | null>(null);
  const [appliedDateTo, setAppliedDateTo] = useState<string | null>(null);
  const [appliedFilters, setAppliedFilters] = useState<FilterRule[]>([]);

  // sort state (sorting still applied immediately on header click)
  const [sortBy, setSortBy] = useState<'created_at' | 'spv' | 'distributor_nm' | 'year' | 'spg_nm'>('created_at');
  const [sortAsc, setSortAsc] = useState<boolean>(false);

  const [uploaderOptions, setUploaderOptions] = useState<{ id: string; full_name: string }[]>([]);

  // detail modal state & helpers
  const [detailOpen, setDetailOpen] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<EPRData | null>(null);
  const modalRef = useRef<HTMLDivElement | null>(null);
  const openDetail = (row: EPRData) => {
    setSelectedRecord(row);
    setDetailOpen(true);
  };
  const closeDetail = () => {
    setDetailOpen(false);
    setSelectedRecord(null);
  };

  // dynamic filters
  type FieldKey =
    | 'no' | 'nama_customer' | 'pic' | 'produk'
    | 'spv' | 'rsm' | 'ss'
    | 'distributor_id' | 'distributor_nm' | 'spg_id' | 'spg_nm'
    | 'is_enable' | 'year' | 'period' | 'hke' | 'hka'
    | 'cb_cover' | 'cb_kpl'
    | 'target_call' | 'target_call_kpl' | 'target_call_non_kpl'
    | 'real_call_kpl' | 'real_call_non_kpl'
    | 'total_ec_kpl' | 'total_ec_non_kpl' | 'total_ec_global'
    | 'total_ec_scan_kpl' | 'total_ec_scan_non_kpl' | 'total_ec_scan_global'
    | 'oa' | 'omzet' | 'ipt' | 'project' | 'scan' | 'scan_kpl' | 'scan_non_kpl' | 'ato' | 'noc'
    | 'created_at' | 'uploaded_by';
  type Op = 'ilike' | 'eq' | 'gte' | 'lte' | 'in';
  interface FilterRule {
    id: string;
    field: FieldKey;
    op: Op;
    value: string;
  }
  const [filters, setFilters] = useState<FilterRule[]>([]);

  const addFilter = () => {
    setFilters((s) => [
      ...s,
      { id: String(Date.now() + Math.random()), field: 'nama_customer', op: 'ilike', value: '' },
    ]);
  };
  const updateFilter = (id: string, patch: Partial<FilterRule>) => {
    setFilters((s) => s.map((f) => (f.id === id ? { ...f, ...patch } : f)));
  };
  const removeFilter = (id: string) => setFilters((s) => s.filter((f) => f.id !== id));

  // fetch list of uploaders (for admin filter dropdown)
  useEffect(() => {
    const fetchUploaders = async () => {
      if (!isAdmin) return;
      const { data: profiles, error } = await supabase.from('user_profiles').select('id, full_name').order('full_name');
      if (error) {
        console.error('fetch uploader profiles error:', error);
      } else if (profiles) {
        setUploaderOptions(profiles);
      }
    };
    fetchUploaders();
  }, [isAdmin]);
  
  const fetchData = async () => {
    setLoading(true);

    if (!isAdmin && !user?.id) {
      setData([]);
      setSelectedIds([]);
      setLoading(false);
      return;
    }

    // build query with applied filters (not the draft inputs)
    let query: any = supabase.from('epr_data').select('*');

    if (!isAdmin) {
      query = query.eq('uploaded_by', user!.id);
    }

    if (isAdmin && appliedFilterUploader) {
      query = query.eq('uploaded_by', appliedFilterUploader);
    }

    // use appliedFilterText for text search
    if (appliedFilterText && appliedFilterText.trim() !== '') {
      const q = appliedFilterText.trim().replace(/%/g, '\\%');
      query = query.or(
        `distributor_id.ilike.%${q}%,distributor_nm.ilike.%${q}%,spg_id.ilike.%${q}%,spg_nm.ilike.%${q}%`,
        { foreignTable: '' } as any
      );
    }

    // date range using appliedDateFrom / appliedDateTo
    if (appliedDateFrom) {
      query = query.gte('created_at', `${appliedDateFrom}T00:00:00Z`);
    }
    if (appliedDateTo) {
      query = query.lte('created_at', `${appliedDateTo}T23:59:59Z`);
    }

    // apply dynamic filter rules (appliedFilters)
    if (appliedFilters && appliedFilters.length > 0) {
      appliedFilters.forEach((rule) => {
        const { field, op, value } = rule;
        if (!value) return;
        if (op === 'ilike') {
          query = query.ilike(field, `%${value}%`);
        } else if (op === 'eq') {
          query = query.eq(field, value);
        } else if (op === 'gte') {
          query = query.gte(field, value);
        } else if (op === 'lte') {
          query = query.lte(field, value);
        } else if (op === 'in') {
          // assume comma separated
          const vals = value.split(',').map((s) => s.trim()).filter(Boolean);
          if (vals.length) query = query.in(field, vals);
        }
      });
    }

    // sorting
    query = query.order(sortBy, { ascending: sortAsc });
    if (sortBy !== 'created_at') {
      query = query.order('created_at', { ascending: false });
    }

    const { data: eprData, error } = await query;

    if (error) {
      console.error('fetch epr_data error:', error);
      setLoading(false);
      return;
    }

    if (!eprData || eprData.length === 0) {
      setData([]);
      setSelectedIds([]);
      setLoading(false);
      return;
    }

    const uploaderIds = Array.from(
      new Set(eprData.map((r: any) => r.uploaded_by).filter(Boolean))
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

    const merged = eprData.map((row: any) => ({
      ...row,
      user_profiles: profiles.find((p) => p.id === row.uploaded_by) ?? undefined,
    }));

    setData(merged);
    setSelectedIds([]);
    setLoading(false);
  };

  // fetch on mount and when applied filters / sort change
  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAdmin, user?.id, appliedFilterText, appliedFilterUploader, appliedDateFrom, appliedDateTo, JSON.stringify(appliedFilters), sortBy, sortAsc]);

  // apply button handler: copy drafts to applied states then fetch
  const applyFilters = () => {
    setAppliedFilterText(filterText);
    setAppliedFilterUploader(filterUploader);
    setAppliedDateFrom(dateFrom);
    setAppliedDateTo(dateTo);
    setAppliedFilters(filters);
    // fetchData will run via useEffect because applied states changed,
    // but call explicitly to make UX immediate
    fetchData();
  };

  // sort by header click
  const handleSort = (col: 'created_at' | 'spv' | 'distributor_nm' | 'year' | 'spg_nm') => {
    if (sortBy === col) {
      setSortAsc((s) => !s);
    } else {
      setSortBy(col);
      // keep previous default (descending) on new column
      setSortAsc(false);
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

  const handleDelete = async (id: string) => {
    if (!confirm('Apakah Anda yakin ingin menghapus data ini?')) return;

    const { error } = await supabase.from('epr_data').delete().eq('id', id);

    if (!error) {
      fetchData();
    }
  };

  // baru: hapus multiple
  const handleDeleteSelected = async () => {
    if (selectedIds.length === 0) return;
    if (!confirm(`Hapus ${selectedIds.length} data terpilih?`)) return;

    const { error } = await supabase.from('epr_data').delete().in('id', selectedIds);

    if (error) {
      console.error('delete multiple epr_data error:', error);
      return;
    }

    // refresh dan reset selection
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
      {/* <div className="flex items-center justify-between mb-4"> */}
        {/* <div className="flex items-center gap-3">
          <FileText className="text-blue-600" size={24} />
          <h2 className="text-xl font-semibold text-gray-900">Data EPR</h2>
        </div> */}

        {/* <div className="flex items-center gap-2">
        </div>
      </div> */}

      {/* Filter & Sort controls */}
      <div className="flex flex-col md:flex-row md:items-center md:gap-4 mb-4">
        <input
          type="text"
          value={filterText}
          onChange={(e) => setFilterText(e.target.value)}
          placeholder="Cari distributor_id / distributor_nm / spg_id / spg_nm..."
          className="border rounded px-3 py-2 w-full md:w-64"
        />
{/* 
        <div className="flex gap-2 mt-2 md:mt-0">
          <input
            type="date"
            value={dateFrom ?? ''}
            onChange={(e) => setDateFrom(e.target.value || null)}
            className="border rounded px-3 py-2"
            title="Dari tanggal"
          />
          <input
            type="date"
            value={dateTo ?? ''}
            onChange={(e) => setDateTo(e.target.value || null)}
            className="border rounded px-3 py-2"
            title="Sampai tanggal"
          />
        </div> */}

        {isAdmin && (
          <select
            value={filterUploader ?? ''}
            onChange={(e) => setFilterUploader(e.target.value || null)}
            className="border rounded px-3 py-2 ml-0 md:ml-4"
          >
            <option value="">Semua uploader</option>
            {uploaderOptions.map((u) => (
              <option key={u.id} value={u.id}>
                {u.full_name}
              </option>
            ))}
          </select>
        )}

        {/* Ganti tombol Refresh dengan Terapkan untuk menerapkan filter */}
        <button
          onClick={() => applyFilters()}
          className="flex items-center gap-2 px-4 py-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
        >
          <Filter size={18} />
          Terapkan
        </button>
        {selectedIds.length > 0 && (
          <button
            onClick={handleDeleteSelected}
            className="flex items-right gap-2 px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
            title={`Hapus ${selectedIds.length} data terpilih`}
          >
            <Trash2 size={18} />
            Hapus Terpilih ({selectedIds.length})
          </button>
        )}
        {/* NOTE: sort now controlled by clicking table headers */}
      </div>

      {data.length === 0 ? (
        <div className="text-center py-12 text-gray-500">
          <FileText size={48} className="mx-auto mb-4 opacity-50" />
          <p>Belum ada data EPR</p>
        </div>
      ) : (
        <>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-4 py-3">
                    <input
                      type="checkbox"
                      checked={allSelected}
                      onChange={toggleSelectAll}
                      aria-label="select all"
                    />
                  </th>
                  {/* Removed columns: No / Tanggal / Nama Customer */}
                  <th
                    className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider cursor-pointer select-none"
                    onClick={() => handleSort('spv')}
                  >
                    SPV {sortBy === 'spv' && <span className="ml-1">{sortAsc ? '▲' : '▼'}</span>}
                  </th>
                  <th
                    className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider cursor-pointer select-none"
                    onClick={() => handleSort('distributor_nm')}
                  >
                    Distributor {sortBy === 'distributor_nm' && <span className="ml-1">{sortAsc ? '▲' : '▼'}</span>}
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">SPG</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">Year</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">Period</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">OA</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">Omzet</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">IPT</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">Project</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">Scan</th>
                  {isAdmin && (
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">Diupload Oleh</th>
                  )}
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {data.map((row) => (
                  <tr
                    key={row.id}
                    className="hover:bg-gray-50 cursor-pointer"
                    onClick={() => openDetail(row)}
                    role="button"
                  >
                    <td className="px-4 py-3">
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(row.id)}
                        onChange={(e) => { e.stopPropagation(); toggleSelect(row.id); }}
                        onClick={(e) => e.stopPropagation()}
                        aria-label={`select-${row.id}`}
                      />
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-900">{row.spv}</td>
                    <td className="px-4 py-3 text-sm text-gray-900">{row.distributor_nm}</td>
                    <td className="px-4 py-3 text-sm text-gray-900">{row.spg_nm}</td>
                    <td className="px-4 py-3 text-sm text-gray-900">{row.year}</td>
                    <td className="px-4 py-3 text-sm text-gray-900">{row.period}</td>
                    <td className="px-4 py-3 text-sm text-gray-900">{row.oa}</td>
                    <td className="px-4 py-3 text-sm text-gray-900">{row.omzet}</td>
                    <td className="px-4 py-3 text-sm text-gray-900">{row.ipt}</td>
                    <td className="px-4 py-3 text-sm text-gray-900">{row.project}</td>
                    <td className="px-4 py-3 text-sm text-gray-900">{row.scan}</td>
                    {isAdmin && (
                      <td className="px-4 py-3 text-sm text-gray-900">
                        {row.user_profiles?.full_name}
                      </td>
                    )}
                    <td className="px-4 py-3 text-sm">
                      {/* stopPropagation pada tombol agar click row tetap membuka detail */}
                      <button
                        onClick={(e) => { e.stopPropagation(); handleDelete(row.id); }}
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

          {detailOpen && selectedRecord && (
            <div className="fixed inset-0 z-50 flex items-center justify-center">
              <div className="fixed inset-0 bg-black opacity-40" onClick={closeDetail} />
              <div
                ref={modalRef}
                tabIndex={-1}
                role="dialog"
                aria-modal="true"
                aria-labelledby="epr-detail-title"
                className="bg-white rounded-lg shadow-lg max-w-3xl w-full z-50 p-6 max-h-[80vh] overflow-auto"
              >
                <div className="flex justify-between items-center mb-4">
                  <h3 id="epr-detail-title" className="text-lg font-semibold">Detail EPR</h3>
                  <button onClick={closeDetail} className="text-gray-600 hover:text-gray-900">✕</button>
                </div>

                <div className="grid grid-cols-2 gap-4 text-sm">

                  {/* tampilkan semua field dinamis */}
                  {detailFields.map((k) => (
                    <div key={k}>
                      <div className="text-xs text-gray-500">{k}</div>
                      <div>{(selectedRecord as any)[k] ?? '-'}</div>
                    </div>
                  ))}

                  {/* Nama pengupload (tampilkan nama jika tersedia, fallback ke id) */}
                  <div>
                    <div className="text-xs text-gray-500">Diupload oleh</div>
                    <div>{selectedRecord.user_profiles?.full_name ?? selectedRecord.uploaded_by ?? '-'}</div>
                  </div>
                  {/* untuk admin saja: tampilkan created_at dan id di akhir */}
                  {isAdmin && (
                    <>
                      <div>
                        <div className="text-xs text-gray-500">Created At</div>
                        <div>{selectedRecord.created_at}</div>
                      </div>
                      <div>
                        <div className="text-xs text-gray-500">ID</div>
                        <div className="font-mono break-all">{selectedRecord.id}</div>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
