
import React from 'react';
import { Location, LocationCategory } from '../types';
import { LOCATIONS } from '../data/locations';

interface AdminDashboardProps {
  onClose: () => void;
}

const AdminDashboard: React.FC<AdminDashboardProps> = ({ onClose }) => {
  return (
    <div className="h-full flex flex-col bg-white overflow-hidden animate-in slide-in-from-bottom duration-500 cubic-bezier(0.16, 1, 0.3, 1)">
      {/* Header */}
      <div className="p-6 bg-slate-900 text-white flex justify-between items-center">
        <div>
          <h2 className="text-xl font-black tracking-tight">Admin Console</h2>
          <p className="text-slate-400 text-[10px] font-bold uppercase tracking-widest mt-0.5">Content Management System</p>
        </div>
        <button 
          onClick={onClose}
          className="bg-white/10 p-2 rounded-xl hover:bg-white/20 transition-all"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12"/></svg>
        </button>
      </div>

      {/* Stats Overview */}
      <div className="p-6 grid grid-cols-3 gap-3">
        {[
          { label: 'Spots', value: LOCATIONS.length, color: 'text-blue-600' },
          { label: 'Active', value: '12', color: 'text-green-600' },
          { label: 'Reports', value: '0', color: 'text-amber-600' }
        ].map((stat, i) => (
          <div key={i} className="bg-slate-50 p-4 rounded-3xl border border-slate-100 flex flex-col items-center justify-center">
            <span className={`text-xl font-black ${stat.color}`}>{stat.value}</span>
            <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{stat.label}</span>
          </div>
        ))}
      </div>

      {/* Content List */}
      <div className="flex-1 overflow-y-auto px-6 space-y-4 no-scrollbar pb-10">
        <div className="flex justify-between items-center mb-2">
          <h3 className="text-xs font-black text-slate-400 uppercase tracking-wider">Manage Locations</h3>
          <button className="text-[10px] font-black text-blue-600 uppercase bg-blue-50 px-3 py-1.5 rounded-lg border border-blue-100">Add New Spot</button>
        </div>

        {LOCATIONS.map((loc) => (
          <div key={loc.id} className="bg-white border border-slate-100 rounded-2xl p-4 flex items-center gap-4 shadow-sm hover:border-blue-200 transition-all">
            <div className="w-12 h-12 bg-slate-100 rounded-xl overflow-hidden flex-shrink-0">
              <img src={loc.imageUrls[0]} className="w-full h-full object-cover" alt="" />
            </div>
            <div className="flex-1 min-w-0">
              <h4 className="font-bold text-slate-800 text-sm truncate">{loc.name}</h4>
              <p className="text-[10px] text-slate-400 font-bold uppercase">{loc.category}</p>
            </div>
            <div className="flex gap-2">
              <button className="p-2 text-slate-400 hover:text-blue-600 transition-colors">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/></svg>
              </button>
              <button className="p-2 text-slate-400 hover:text-red-600 transition-colors">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AdminDashboard;
