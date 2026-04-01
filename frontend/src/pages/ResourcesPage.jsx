import React, { useContext, useEffect, useState } from 'react';
import { AppContext } from '../App';
import { api } from '../api';

export default function ResourcesPage() {
  const { user } = useContext(AppContext);
  const [resources, setResources] = useState([]);
  const [filter, setFilter] = useState('');

  useEffect(() => { load(); }, []);
  const load = async () => setResources(await api('/resources', {}, user.email));

  const filtered = resources.filter(r =>
    !filter || [r.name, r.type, r.location, r.status].join(' ').toLowerCase().includes(filter.toLowerCase())
  );

  return (
    <div>
      <h1>Resources Catalogue</h1>
      <input placeholder="Filter by name, type, location..." value={filter} onChange={(e) => setFilter(e.target.value)} />
      <div className="grid">
        {filtered.map(r => (
          <div className="card" key={r.id}>
            <h3>{r.name}</h3>
            <p><strong>Type:</strong> {r.type}</p>
            <p><strong>Capacity:</strong> {r.capacity}</p>
            <p><strong>Location:</strong> {r.location}</p>
            <p><strong>Status:</strong> {r.status}</p>
            <p><strong>Available:</strong> {r.availabilityWindow}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
