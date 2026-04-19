import React, { useContext, useEffect, useState } from "react";
import { AppContext } from "../App";
import { api } from "../api";
import { Link } from "react-router-dom";

export default function ResourcesPage() {
  const { user } = useContext(AppContext);
  const [resources, setResources] = useState([]);
  const [filter, setFilter] = useState("");

  useEffect(() => {
    load();
  }, []);
  
  const load = async () =>
    setResources(await api("/resources"));

  const filtered = resources.filter(
    (r) =>
      !filter ||
      [r.name, r.type, r.location, r.status]
        .join(" ")
        .toLowerCase()
        .includes(filter.toLowerCase()),
  );

  return (
    <div>
      <h1>Resources Catalogue</h1>
      <p>Browse available resources and make bookings for your campus needs.</p>
      
      <input
        placeholder="Filter by name, type, location..."
        value={filter}
        onChange={(e) => setFilter(e.target.value)}
        style={{ marginBottom: "1rem" }}
      />
      
      <div className="grid">
        {filtered.map((r) => (
          <div className="card" key={r.id}>
            <h3>{r.name}</h3>
            <p>
              <strong>Type:</strong> {r.type}
            </p>
            <p>
              <strong>Capacity:</strong> {r.capacity}
            </p>
            <p>
              <strong>Location:</strong> {r.location}
            </p>
            <p>
              <strong>Status:</strong> 
              <span style={{ 
                color: r.status === 'ACTIVE' ? '#28a745' : '#dc3545',
                fontWeight: 'bold'
              }}>
                {r.status}
              </span>
            </p>
            <p>
              <strong>Available:</strong> {r.availabilityWindow}
            </p>
            {r.status === 'ACTIVE' && (
              <Link 
                to="/bookings" 
                className="button"
                style={{ 
                  display: 'inline-block', 
                  marginTop: '0.75rem',
                  textDecoration: 'none',
                  backgroundColor: '#007bff',
                  color: 'white',
                  padding: '0.5rem 1rem',
                  borderRadius: '4px',
                  textAlign: 'center'
                }}
              >
                Book This Resource
              </Link>
            )}
          </div>
        ))}
      </div>
      
      {filtered.length === 0 && (
        <div style={{ textAlign: 'center', padding: '2rem', color: '#666' }}>
          <p>No resources found matching your filter.</p>
        </div>
      )}
    </div>
  );
}
