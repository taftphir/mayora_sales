import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { FileUpload } from './FileUpload';
import { EPRDataTable } from './EPRDataTable';
import { LBPDataTable } from './LBPDataTable';
import { LogOut, Upload, FileText, FileSpreadsheet, Shield } from 'lucide-react';

export function Dashboard() {
  const { user, profile, signOut, isAdmin } = useAuth();
  const [activeTab, setActiveTab] = useState<'upload' | 'epr' | 'lbp'>('upload');

  const handleSignOut = async () => {
    try {
      await signOut();
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-3">
              <FileSpreadsheet className="text-blue-600" size={32} />
              <div>
                <h1 className="text-xl font-bold text-gray-900">Upload Manager</h1>
                <p className="text-xs text-gray-500">EPR & LBP Data Management</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-right">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-medium text-gray-900">{profile?.full_name}</p>
                  {isAdmin && (
                    <Shield size={16} className="text-blue-600" title="Admin" />
                  )}
                </div>
                <p className="text-xs text-gray-500">{user?.email}</p>
              </div>
              <button
                onClick={handleSignOut}
                className="flex items-center gap-2 px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
              >
                <LogOut size={18} />
                Keluar
              </button>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6">
          <div className="border-b border-gray-200">
            <nav className="flex gap-8">
              <button
                onClick={() => setActiveTab('upload')}
                className={`flex items-center gap-2 py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                  activeTab === 'upload'
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <Upload size={18} />
                Upload File
              </button>
              <button
                onClick={() => setActiveTab('lbp')}
                className={`flex items-center gap-2 py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                  activeTab === 'lbp'
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <FileSpreadsheet size={18} />
                Data LBP Master
              </button>
              <button
                onClick={() => setActiveTab('epr')}
                className={`flex items-center gap-2 py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                  activeTab === 'epr'
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <FileText size={18} />
                Data EPR
              </button>
            </nav>
          </div>
        </div>

        <div>
          {activeTab === 'upload' && <FileUpload />}
          {activeTab === 'epr' && <EPRDataTable />}
          {activeTab === 'lbp' && <LBPDataTable />}
        </div>
      </div>
    </div>
  );
}
