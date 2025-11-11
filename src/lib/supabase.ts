import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Database = {
  public: {
    Tables: {
      user_profiles: {
        Row: {
          id: string;
          full_name: string;
          user_type: 'admin' | 'user';
          created_at: string;
        };
        Insert: {
          id: string;
          full_name: string;
          user_type?: 'admin' | 'user';
          created_at?: string;
        };
        Update: {
          id?: string;
          full_name?: string;
          user_type?: 'admin' | 'user';
          created_at?: string;
        };
      };
      epr_data: {
        Row: {
          id: string;
          uploaded_by: string;
          no: string | null;
          tanggal: string | null;
          nama_customer: string | null;
          pic: string | null;
          no_telp: string | null;
          produk: string | null;
          keterangan: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          uploaded_by: string;
          no?: string | null;
          tanggal?: string | null;
          nama_customer?: string | null;
          pic?: string | null;
          no_telp?: string | null;
          produk?: string | null;
          keterangan?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          uploaded_by?: string;
          no?: string | null;
          tanggal?: string | null;
          nama_customer?: string | null;
          pic?: string | null;
          no_telp?: string | null;
          produk?: string | null;
          keterangan?: string | null;
          created_at?: string;
        };
      };
      lbp_data: {
        Row: {
          id: string;
          uploaded_by: string;
          no: string | null;
          tgl_masuk: string | null;
          status: string | null;
          nama_customer: string | null;
          jenis_unit: string | null;
          type_unit: string | null;
          no_rangka: string | null;
          no_mesin: string | null;
          nopol: string | null;
          tahun: string | null;
          warna: string | null;
          nama_stnk: string | null;
          kelengkapan: string | null;
          analisa_awal: string | null;
          pic_estimator: string | null;
          tgl_estimasi: string | null;
          approved_customer: string | null;
          pic_workshop: string | null;
          tgl_mulai_kerja: string | null;
          tgl_selesai_kerja: string | null;
          tgl_cuci_body: string | null;
          tgl_qc: string | null;
          pic_qc: string | null;
          tgl_kirim: string | null;
          keterangan: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          uploaded_by: string;
          no?: string | null;
          tgl_masuk?: string | null;
          status?: string | null;
          nama_customer?: string | null;
          jenis_unit?: string | null;
          type_unit?: string | null;
          no_rangka?: string | null;
          no_mesin?: string | null;
          nopol?: string | null;
          tahun?: string | null;
          warna?: string | null;
          nama_stnk?: string | null;
          kelengkapan?: string | null;
          analisa_awal?: string | null;
          pic_estimator?: string | null;
          tgl_estimasi?: string | null;
          approved_customer?: string | null;
          pic_workshop?: string | null;
          tgl_mulai_kerja?: string | null;
          tgl_selesai_kerja?: string | null;
          tgl_cuci_body?: string | null;
          tgl_qc?: string | null;
          pic_qc?: string | null;
          tgl_kirim?: string | null;
          keterangan?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          uploaded_by?: string;
          no?: string | null;
          tgl_masuk?: string | null;
          status?: string | null;
          nama_customer?: string | null;
          jenis_unit?: string | null;
          type_unit?: string | null;
          no_rangka?: string | null;
          no_mesin?: string | null;
          nopol?: string | null;
          tahun?: string | null;
          warna?: string | null;
          nama_stnk?: string | null;
          kelengkapan?: string | null;
          analisa_awal?: string | null;
          pic_estimator?: string | null;
          tgl_estimasi?: string | null;
          approved_customer?: string | null;
          pic_workshop?: string | null;
          tgl_mulai_kerja?: string | null;
          tgl_selesai_kerja?: string | null;
          tgl_cuci_body?: string | null;
          tgl_qc?: string | null;
          pic_qc?: string | null;
          tgl_kirim?: string | null;
          keterangan?: string | null;
          created_at?: string;
        };
      };
    };
  };
};
