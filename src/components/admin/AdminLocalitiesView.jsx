import { useCallback, useEffect, useState } from 'react';
import { MapPin, Plus, Search, Power, AlertCircle } from 'lucide-react';
import { adminApi } from '../../services/adminService';
import Button from '../common/Button';

export default function AdminLocalitiesView() {
  const [localities, setLocalities] = useState([]);
  const [query, setQuery] = useState('');
  const [error, setError] = useState('');
  const [form, setForm] = useState({ name: '', nameHi: '', landmark: '', tag: 'Patna Locality', lat: '', lng: '' });

  const load = useCallback(async () => {
    setError('');
    try {
      const res = await adminApi.listLocalities(query);
      setLocalities(res.localities || []);
    } catch (err) {
      setError(err.message);
    }
  }, [query]);

  useEffect(() => {
    load();
  }, [load]);

  const handleAdd = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.name.trim()) {
      setError('Locality name is required.');
      return;
    }
    try {
      await adminApi.addLocality(form);
      setForm({ name: '', nameHi: '', landmark: '', tag: 'Patna Locality', lat: '', lng: '' });
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleToggle = async (id) => {
    try {
      await adminApi.toggleLocality(id);
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#0B2A44]">
          Patna Locality Management
        </h1>
        <p className="text-sm text-slate-600">
          Active localities are served dynamically from <code className="rounded bg-white px-1.5 py-0.5 text-xs">/api/public/localities</code> for room search.
        </p>
      </div>

      {error && (
        <div role="alert" className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-semibold text-rose-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Add Locality Form */}
      <form onSubmit={handleAdd} className="rounded-2xl border border-[#DCE6EE] bg-white p-5 shadow-soft">
        <h2 className="flex items-center gap-2 text-sm font-extrabold text-[#0B2A44]">
          <Plus className="h-4 w-4 text-[#14A38B]" />
          Add New Patna Locality
        </h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <input
            type="text"
            placeholder="Locality Name (English) *"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="input-field"
          />
          <input
            type="text"
            placeholder="Display Name (Hindi)"
            value={form.nameHi}
            onChange={(e) => setForm({ ...form, nameHi: e.target.value })}
            className="input-field"
          />
          <input
            type="text"
            placeholder="Nearby Landmark"
            value={form.landmark}
            onChange={(e) => setForm({ ...form, landmark: e.target.value })}
            className="input-field"
          />
          <input
            type="number"
            step="any"
            placeholder="Latitude (e.g., 25.591)"
            value={form.lat}
            onChange={(e) => setForm({ ...form, lat: e.target.value })}
            className="input-field"
          />
          <input
            type="number"
            step="any"
            placeholder="Longitude (e.g., 85.134)"
            value={form.lng}
            onChange={(e) => setForm({ ...form, lng: e.target.value })}
            className="input-field"
          />
          <Button type="submit" variant="primary" size="md">
            <Plus className="h-4 w-4" />
            Add Locality
          </Button>
        </div>
      </form>

      {/* Search */}
      <div className="relative max-w-sm">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search Patna localities..."
          className="input-field pl-9"
        />
      </div>

      {/* Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {localities.map((loc) => (
          <div
            key={loc.id}
            className={`rounded-2xl border p-4 shadow-soft ${
              loc.active ? 'border-[#DCE6EE] bg-white' : 'border-slate-200 bg-slate-50 opacity-75'
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-[#14A38B]" />
                <div>
                  <p className="text-sm font-extrabold text-[#0B2A44]">{loc.name}</p>
                  <p className="text-[11px] text-slate-500">{loc.nameHi}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => handleToggle(loc.id)}
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                  loc.active
                    ? 'bg-[#E6F6F3] text-[#0E7A68]'
                    : 'bg-slate-200 text-slate-600'
                }`}
              >
                <Power className="h-3 w-3" />
                {loc.active ? 'Active' : 'Inactive'}
              </button>
            </div>
            <p className="mt-2 text-xs text-slate-600">{loc.landmark || 'Patna area'}</p>
            <p className="mt-1 font-mono text-[10px] text-slate-400">
              {loc.coords?.lat?.toFixed(4)}, {loc.coords?.lng?.toFixed(4)}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
