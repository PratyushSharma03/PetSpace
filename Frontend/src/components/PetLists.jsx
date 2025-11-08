// src/components/PetsList.jsx
import React, { useEffect, useState } from 'react';
import { getPets, createPet } from '../lib/api';

export default function PetsList() {
  const [pets, setPets] = useState([]);
  const [loading, setLoading] = useState(false);
  const [name, setName] = useState('');
  const [species, setSpecies] = useState('');
  const [age, setAge] = useState('');

  const loadPets = async () => {
    try {
      setLoading(true);
      const data = await getPets();
      setPets(data);
    } catch (err) {
      console.error(err);
      alert('Failed to load pets. See console.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadPets(); }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    try {
      const pet = { name, species, age: Number(age || 0) };
      const created = await createPet(pet);
      // If backend returns id + object, add it locally:
      setPets(prev => [created, ...prev]);
      setName(''); setSpecies(''); setAge('');
    } catch (err) {
      console.error(err);
      alert('Failed to create pet.');
    }
  };

  return (
    <div style={{ padding: 20 }}>
      <h2>Pets</h2>

      <form onSubmit={handleAdd} style={{ marginBottom: 16 }}>
        <input placeholder="Name" value={name} onChange={(e)=>setName(e.target.value)} required />
        <input placeholder="Species" value={species} onChange={(e)=>setSpecies(e.target.value)} required />
        <input placeholder="Age" type="number" value={age} onChange={(e)=>setAge(e.target.value)} />
        <button type="submit">Add Pet</button>
      </form>

      <button onClick={loadPets} disabled={loading}>
        {loading ? 'Loading…' : 'Refresh'}
      </button>

      <ul>
        {pets.length === 0 && <li>No pets yet</li>}
        {pets.map((p, i) => (
          <li key={p._id ?? p.id ?? i}>
            <strong>{p.name}</strong> — {p.species} — {p.age}
          </li>
        ))}
      </ul>
    </div>
  );
}
