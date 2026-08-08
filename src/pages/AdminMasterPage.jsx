import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Users, Building, Layers, PlusCircle, ShieldCheck, CheckCircle2 } from 'lucide-react';

export default function AdminMasterPage() {
  const { user } = useAuth();
  const [usersList, setUsersList] = useState([]);
  const [branches, setBranches] = useState([]);
  const [projects, setProjects] = useState([]);

  const [newBranch, setNewBranch] = useState({ code: '', name: '', state: 'Chhattisgarh' });
  const [newProject, setNewProject] = useState({ code: '', name: '', branch_id: '' });
  const [newUser, setNewUser] = useState({ name: '', email: '', password: 'password123', role: 'purchase_officer', branch_id: '', project_id: '', mobile: '', accessible_pages: [] });
  const [showUserModal, setShowUserModal] = useState(false);
  const [msg, setMsg] = useState(null);

  const PAGE_OPTIONS = [
    { id: 'dashboard', label: 'My Dashboard' },
    { id: 'repository', label: 'All Bills Repository' },
    { id: 'ho_verification', label: 'HO Verification' },
    { id: 'ca_payment', label: 'CA Payment Portal' },
    { id: 'vendor_master', label: 'Central Vendor Master' },
    { id: 'audit_trail', label: 'Immutable Audit Trail' },
    { id: 'admin_settings', label: 'Admin Settings' }
  ];

  const handlePageToggle = (pageId) => {
    setNewUser(prev => ({
      ...prev,
      accessible_pages: prev.accessible_pages.includes(pageId) 
        ? prev.accessible_pages.filter(id => id !== pageId)
        : [...prev.accessible_pages, pageId]
    }));
  };

  useEffect(() => {
    loadMasters();
  }, []);

  const loadMasters = async () => {
    try {
      const [uRes, mRes] = await Promise.all([api.getUsers(), api.getMasters()]);
      if (uRes.success) setUsersList(uRes.users || []);
      if (mRes.success) {
        setBranches(mRes.branches || []);
        setProjects(mRes.projects || []);
      }
    } catch (err) {
      console.error('Failed to load admin masters:', err);
    }
  };

  const handleCreateBranch = async (e) => {
    e.preventDefault();
    if (!newBranch.code || !newBranch.name) return;
    try {
      const res = await api.createBranch(newBranch);
      if (res.success) {
        setNewBranch({ code: '', name: '', state: 'Chhattisgarh' });
        setMsg('Branch created successfully!');
        loadMasters();
      }
    } catch (err) {
      setMsg(err.message);
    }
  };

  const handleCreateProject = async (e) => {
    e.preventDefault();
    if (!newProject.code || !newProject.name) return;
    try {
      const res = await api.createProject(newProject);
      if (res.success) {
        setNewProject({ code: '', name: '', branch_id: '' });
        setMsg('Project created successfully!');
        loadMasters();
      }
    } catch (err) {
      setMsg(err.message);
    }
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    if (!newUser.name || !newUser.email) return;
    try {
      const res = await api.createUser(newUser);
      if (res.success) {
        setNewUser({ name: '', email: '', password: 'password123', role: 'purchase_officer', branch_id: '', project_id: '', mobile: '', accessible_pages: [] });
        setMsg('User created successfully!');
        setShowUserModal(false);
        loadMasters();
      }
    } catch (err) {
      setMsg(err.message);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="bg-white p-5 rounded-lg border border-slate-200 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-black text-slate-900 tracking-tight">
            Admin & System Masters Configuration
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Map users to branch locations and projects • Configure branch serial prefixes for internal bill IDs
          </p>
        </div>
      </div>

      {msg && (
        <div className="p-3 bg-blue-50 text-blue-800 border border-blue-200 rounded text-xs font-semibold">
          {msg}
        </div>
      )}

      {/* Users & Role Assignment Table */}
      <div className="bg-white border border-slate-200 rounded-lg p-5 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
            <Users className="w-4 h-4 text-blue-600" />
            <span>Active Users & Role Mapping ({usersList.length})</span>
          </h3>
          <button 
            onClick={() => setShowUserModal(true)}
            className="btn-primary flex items-center gap-2 py-1.5 px-3 text-xs"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            Add User
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="table-header">
                <th className="py-2.5 px-3">Name & Email</th>
                <th className="py-2.5 px-3">Assigned Role</th>
                <th className="py-2.5 px-3">Branch Scope</th>
                <th className="py-2.5 px-3">Project Scope</th>
                <th className="py-2.5 px-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-mono text-[11px]">
              {usersList.map(u => (
                <tr key={u.id} className="table-row">
                  <td className="py-2.5 px-3 font-sans">
                    <div className="font-bold text-slate-900">{u.name}</div>
                    <div className="text-slate-400 text-[10px]">{u.email} • {u.mobile}</div>
                  </td>
                  <td className="py-2.5 px-3 font-sans">
                    <span className="px-2 py-0.5 rounded bg-blue-50 text-blue-800 font-bold text-[10px]">
                      {u.role.replace(/_/g, ' ').toUpperCase()}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-slate-700 font-sans">{u.branch_name}</td>
                  <td className="py-2.5 px-3 text-slate-700 font-sans">{u.project_name}</td>
                  <td className="py-2.5 px-3">
                    <span className="text-emerald-700 font-bold">Active</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Branches & Projects Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Branch Master */}
        <div className="bg-white border border-slate-200 rounded-lg p-5 shadow-sm space-y-4">
          <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
            <Building className="w-4 h-4 text-emerald-600" />
            <span>Branch Office Master ({branches.length})</span>
          </h3>

          <div className="space-y-2">
            {branches.map(b => (
              <div key={b.id} className="p-2.5 bg-slate-50 rounded border border-slate-200 flex items-center justify-between text-xs">
                <div>
                  <span className="font-bold text-slate-900">{b.name}</span>
                  <span className="text-[10px] text-slate-400 block font-mono">Internal Prefix: {b.code}/26-27/...</span>
                </div>
                <span className="font-mono font-bold px-2 py-0.5 rounded bg-slate-200 text-slate-800 text-[10px]">
                  {b.code}
                </span>
              </div>
            ))}
          </div>

          <form onSubmit={handleCreateBranch} className="pt-3 border-t border-slate-100 flex items-center gap-2">
            <input
              type="text"
              placeholder="Code (e.g. DURG)"
              value={newBranch.code}
              onChange={(e) => setNewBranch({ ...newBranch, code: e.target.value })}
              className="w-24 p-1.5 rounded border border-slate-300 text-xs font-mono font-bold uppercase"
            />
            <input
              type="text"
              placeholder="Branch Name (e.g. Durg Plant)"
              value={newBranch.name}
              onChange={(e) => setNewBranch({ ...newBranch, name: e.target.value })}
              className="flex-1 p-1.5 rounded border border-slate-300 text-xs"
            />
            <button type="submit" className="btn-primary text-xs py-1.5 px-3">
              Add
            </button>
          </form>
        </div>

        {/* Project Master */}
        <div className="bg-white border border-slate-200 rounded-lg p-5 shadow-sm space-y-4">
          <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
            <Layers className="w-4 h-4 text-purple-600" />
            <span>Project Sites Master ({projects.length})</span>
          </h3>

          <div className="space-y-2 max-h-56 overflow-y-auto">
            {projects.map(p => (
              <div key={p.id} className="p-2.5 bg-slate-50 rounded border border-slate-200 flex items-center justify-between text-xs">
                <div>
                  <span className="font-bold text-slate-900">{p.name}</span>
                  <span className="text-[10px] text-slate-400 block font-mono">Code: {p.code}</span>
                </div>
                <span className="text-[10px] text-slate-500 font-mono">
                  Branch ID #{p.branch_id}
                </span>
              </div>
            ))}
          </div>

          <form onSubmit={handleCreateProject} className="pt-3 border-t border-slate-100 flex items-center gap-2">
            <input
              type="text"
              placeholder="Project Code (e.g. PRJ-OXYGEN)"
              value={newProject.code}
              onChange={(e) => setNewProject({ ...newProject, code: e.target.value })}
              className="w-32 p-1.5 rounded border border-slate-300 text-xs font-mono font-bold uppercase"
            />
            <input
              type="text"
              placeholder="Project Title"
              value={newProject.name}
              onChange={(e) => setNewProject({ ...newProject, name: e.target.value })}
              className="flex-1 p-1.5 rounded border border-slate-300 text-xs"
            />
            <button type="submit" className="btn-primary text-xs py-1.5 px-3">
              Add
            </button>
          </form>
        </div>

      </div>

      {/* Add User Modal */}
      {showUserModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
              <h3 className="font-bold text-slate-900">Add New System User</h3>
              <button onClick={() => setShowUserModal(false)} className="text-slate-400 hover:text-slate-600 text-xl leading-none">&times;</button>
            </div>
            <form onSubmit={handleCreateUser} className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Full Name</label>
                <input required type="text" value={newUser.name} onChange={e => setNewUser({...newUser, name: e.target.value})} className="w-full p-2.5 rounded border border-slate-300 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50" placeholder="e.g. John Doe" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Email Address</label>
                  <input required type="email" value={newUser.email} onChange={e => setNewUser({...newUser, email: e.target.value})} className="w-full p-2.5 rounded border border-slate-300 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50" placeholder="name@skallp.in" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Mobile Number</label>
                  <input type="text" value={newUser.mobile} onChange={e => setNewUser({...newUser, mobile: e.target.value})} className="w-full p-2.5 rounded border border-slate-300 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50" placeholder="+91..." />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Role-Based Access Selection</label>
                <select value={newUser.role} onChange={e => setNewUser({...newUser, role: e.target.value})} className="w-full p-2.5 rounded border border-slate-300 text-sm bg-blue-50/50 font-bold text-blue-900 focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 cursor-pointer">
                  <option value="purchase_officer">Purchase Officer (Branch/Plant)</option>
                  <option value="ho_verifier">HO Verifier (Head Office)</option>
                  <option value="ca">CA / Final Approver</option>
                  <option value="admin">System Administrator</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Branch Scope</label>
                  <select value={newUser.branch_id} onChange={e => setNewUser({...newUser, branch_id: e.target.value})} className="w-full p-2.5 rounded border border-slate-300 text-sm">
                    <option value="">Global / Head Office</option>
                    {branches.map(b => (
                      <option key={b.id} value={b.id}>{b.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Project Scope</label>
                  <select value={newUser.project_id} onChange={e => setNewUser({...newUser, project_id: e.target.value})} className="w-full p-2.5 rounded border border-slate-300 text-sm">
                    <option value="">All Projects</option>
                    {projects.map(p => (
                      <option key={p.id} value={p.id}>{p.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-2">Sidebar Page Access (Optional mapping override)</label>
                <div className="grid grid-cols-2 gap-1.5 max-h-36 overflow-y-auto p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs">
                  {PAGE_OPTIONS.map(page => (
                    <label key={page.id} className="flex items-center gap-2 cursor-pointer hover:bg-white p-1.5 rounded transition-colors border border-transparent hover:border-slate-200 hover:shadow-sm">
                      <input 
                        type="checkbox" 
                        checked={newUser.accessible_pages.includes(page.id)}
                        onChange={() => handlePageToggle(page.id)}
                        className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 w-4 h-4 cursor-pointer"
                      />
                      <span className="text-slate-700 font-semibold">{page.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="pt-5 flex justify-end gap-3 border-t border-slate-100">
                <button type="button" onClick={() => setShowUserModal(false)} className="px-4 py-2 rounded text-sm font-semibold text-slate-600 hover:bg-slate-50 transition-colors">Cancel</button>
                <button type="submit" className="btn-primary px-5 py-2 text-sm font-bold shadow-md hover:shadow-lg transition-all">Add User</button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
