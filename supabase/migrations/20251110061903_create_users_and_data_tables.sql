/*
  # Create Database Schema for File Upload Application

  1. New Tables
    - `user_profiles`
      - `id` (uuid, references auth.users)
      - `full_name` (text)
      - `user_type` (text) - 'admin' or 'user'
      - `created_at` (timestamptz)
    
    - `epr_data`
      - `id` (uuid, primary key)
      - `uploaded_by` (uuid, references auth.users)
      - `no` (text)
      - `tanggal` (text)
      - `nama_customer` (text)
      - `pic` (text)
      - `no_telp` (text)
      - `produk` (text)
      - `keterangan` (text)
      - `created_at` (timestamptz)
    
    - `lbp_data`
      - `id` (uuid, primary key)
      - `uploaded_by` (uuid, references auth.users)
      - `no` (text)
      - `tgl_masuk` (text)
      - `status` (text)
      - `nama_customer` (text)
      - `jenis_unit` (text)
      - `type_unit` (text)
      - `no_rangka` (text)
      - `no_mesin` (text)
      - `nopol` (text)
      - `tahun` (text)
      - `warna` (text)
      - `nama_stnk` (text)
      - `kelengkapan` (text)
      - `analisa_awal` (text)
      - `pic_estimator` (text)
      - `tgl_estimasi` (text)
      - `approved_customer` (text)
      - `pic_workshop` (text)
      - `tgl_mulai_kerja` (text)
      - `tgl_selesai_kerja` (text)
      - `tgl_cuci_body` (text)
      - `tgl_qc` (text)
      - `pic_qc` (text)
      - `tgl_kirim` (text)
      - `keterangan` (text)
      - `created_at` (timestamptz)

  2. Security
    - Enable RLS on all tables
    - Users can only see their own data unless they are admin
    - Only authenticated users can insert data
*/

-- Create user_profiles table
CREATE TABLE IF NOT EXISTS user_profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text NOT NULL,
  user_type text NOT NULL DEFAULT 'user' CHECK (user_type IN ('admin', 'user')),
  created_at timestamptz DEFAULT now()
);

ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;

-- Policies for user_profiles
CREATE POLICY "Users can view own profile"
  ON user_profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON user_profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- Create epr_data table
CREATE TABLE IF NOT EXISTS epr_data (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  uploaded_by uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  no text,
  tanggal text,
  nama_customer text,
  pic text,
  no_telp text,
  produk text,
  keterangan text,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE epr_data ENABLE ROW LEVEL SECURITY;

-- Policies for epr_data
CREATE POLICY "Users can view own EPR data or admin can view all"
  ON epr_data FOR SELECT
  TO authenticated
  USING (
    uploaded_by = auth.uid() 
    OR 
    EXISTS (
      SELECT 1 FROM user_profiles 
      WHERE user_profiles.id = auth.uid() 
      AND user_profiles.user_type = 'admin'
    )
  );

CREATE POLICY "Authenticated users can insert EPR data"
  ON epr_data FOR INSERT
  TO authenticated
  WITH CHECK (uploaded_by = auth.uid());

CREATE POLICY "Users can update own EPR data"
  ON epr_data FOR UPDATE
  TO authenticated
  USING (uploaded_by = auth.uid())
  WITH CHECK (uploaded_by = auth.uid());

CREATE POLICY "Users can delete own EPR data or admin can delete all"
  ON epr_data FOR DELETE
  TO authenticated
  USING (
    uploaded_by = auth.uid()
    OR
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.user_type = 'admin'
    )
  );

-- Create lbp_data table
CREATE TABLE IF NOT EXISTS lbp_data (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  uploaded_by uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  no text,
  tgl_masuk text,
  status text,
  nama_customer text,
  jenis_unit text,
  type_unit text,
  no_rangka text,
  no_mesin text,
  nopol text,
  tahun text,
  warna text,
  nama_stnk text,
  kelengkapan text,
  analisa_awal text,
  pic_estimator text,
  tgl_estimasi text,
  approved_customer text,
  pic_workshop text,
  tgl_mulai_kerja text,
  tgl_selesai_kerja text,
  tgl_cuci_body text,
  tgl_qc text,
  pic_qc text,
  tgl_kirim text,
  keterangan text,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE lbp_data ENABLE ROW LEVEL SECURITY;

-- Policies for lbp_data
CREATE POLICY "Users can view own LBP data or admin can view all"
  ON lbp_data FOR SELECT
  TO authenticated
  USING (
    uploaded_by = auth.uid()
    OR
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.user_type = 'admin'
    )
  );

CREATE POLICY "Authenticated users can insert LBP data"
  ON lbp_data FOR INSERT
  TO authenticated
  WITH CHECK (uploaded_by = auth.uid());

CREATE POLICY "Users can update own LBP data"
  ON lbp_data FOR UPDATE
  TO authenticated
  USING (uploaded_by = auth.uid())
  WITH CHECK (uploaded_by = auth.uid());

CREATE POLICY "Users can delete own LBP data or admin can delete all"
  ON lbp_data FOR DELETE
  TO authenticated
  USING (
    uploaded_by = auth.uid()
    OR
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.user_type = 'admin'
    )
  );