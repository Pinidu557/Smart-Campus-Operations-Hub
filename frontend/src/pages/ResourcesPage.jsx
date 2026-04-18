import React, { useContext, useEffect, useState } from "react";
import { AppContext } from "../App";
import { api } from "../api";

export default function ResourcesPage() {
  const { user } = useContext(AppContext);
  const [resources, setResources] = useState([]);
  const [filter, setFilter] = useState("");
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    name: "",
    type: "",
    capacity: 1,
    location: "",
    availabilityWindow: "",
    status: "ACTIVE",
  });

  useEffect(() => {
    load();
  }, []);
  const load = async () =>
    setResources(await api("/resources"));

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    try {
      const payload = {
        ...form,
        capacity: Number(form.capacity),
      };
      await api(
        "/resources",
        { method: "POST", body: JSON.stringify(payload) }
      );
      setForm({
        name: "",
        type: "",
        capacity: 1,
        location: "",
        availabilityWindow: "",
        status: "ACTIVE",
      });
      await load();
    } catch (err) {
      setError(err.message || "Failed to add resource");
    }
  };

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
      <form className="card" onSubmit={submit}>
        <h3>Add Resource</h3>
        <div className="grid two">
          <input
            placeholder="Name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            required
          />
          <input
            placeholder="Type"
            value={form.type}
            onChange={(e) => setForm({ ...form, type: e.target.value })}
            required
          />
          <input
            type="number"
            min="1"
            placeholder="Capacity"
            value={form.capacity}
            onChange={(e) => setForm({ ...form, capacity: e.target.value })}
            required
          />
          <input
            placeholder="Location"
            value={form.location}
            onChange={(e) => setForm({ ...form, location: e.target.value })}
            required
          />
          <input
            type="date"
            placeholder="Availability Window"
            value={form.availabilityWindow}
            min={new Date().toISOString().split('T')[0]}
            onChange={(e) =>
              setForm({ ...form, availabilityWindow: e.target.value })
            }
            required
          />
          <select
            value={form.status}
            onChange={(e) => setForm({ ...form, status: e.target.value })}
            required
          >
            <option value="ACTIVE">ACTIVE</option>
            <option value="OUT_OF_SERVICE">OUT_OF_SERVICE</option>
          </select>
        </div>
        <div className="row gap" style={{ marginTop: "0.75rem" }}>
          <button type="submit">Add Resource</button>
          {error ? <span className="error">{error}</span> : null}
        </div>
      </form>
      <div style={{ height: "1rem" }} />
      <input
        placeholder="Filter by name, type, location..."
        value={filter}
        onChange={(e) => setFilter(e.target.value)}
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
              <strong>Status:</strong> {r.status}
            </p>
            <p>
              <strong>Available:</strong> {r.availabilityWindow}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
