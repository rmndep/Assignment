'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '../utils/api';
import TaskCard from '../components/TaskCard';
import TaskForm from '../components/TaskForm';
import FilterBar from '../components/FilterBar';

interface Task {
  id: string;
  title: string;
  description: string | null;
  status: string;
}

export default function DashboardPage() {
  const router = useRouter();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const [showForm, setShowForm] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  useEffect(() => {
    fetchTasks();
  }, [searchTerm, statusFilter]); // Debounce usually recommended, but simple for now

  const fetchTasks = async () => {
    setLoading(true);
    try {
      const queryParams = new URLSearchParams();
      if (searchTerm) queryParams.append('search', searchTerm);
      if (statusFilter) queryParams.append('status', statusFilter);

      const res = await api(`/tasks?${queryParams.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setTasks(data.data);
      } else {
        // unauthorized handled by api util
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (title: string, description: string) => {
    try {
      const res = await api('/tasks', {
        method: 'POST',
        body: JSON.stringify({ title, description }),
      });
      if (res.ok) {
        setShowForm(false);
        fetchTasks();
      }
    } catch (error) {
      console.error(error);
    }
  };

  const handleUpdate = async (title: string, description: string) => {
    if (!editingTask) return;
    try {
      const res = await api(`/tasks/${editingTask.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ title, description }),
      });
      if (res.ok) {
        setEditingTask(null);
        setShowForm(false);
        fetchTasks();
      }
    } catch (error) {
      console.error(error);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const res = await api(`/tasks/${id}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        fetchTasks();
      }
    } catch (error) {
      console.error(error);
    }
  };

  const handleToggle = async (id: string) => {
    try {
      const res = await api(`/tasks/${id}/toggle`, {
        method: 'PATCH',
      });
      if (res.ok) {
        fetchTasks(); // Or optimistic update
      }
    } catch (error) {
      console.error(error);
    }
  };

  const startEdit = (task: Task) => {
    setEditingTask(task);
    setShowForm(true);
  };

  const handleLogout = () => {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    router.push('/login');
  };

  return (
    <div className="container" style={{ padding: '40px 24px' }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '40px' }}>
        <h1 style={{ fontSize: '2rem', fontWeight: '800', background: 'linear-gradient(to right, var(--primary), var(--secondary))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
          Task Master
        </h1>
        <button className="btn" onClick={handleLogout} style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
          Logout
        </button>
      </header>

      <div style={{ marginBottom: '32px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <h2 style={{ fontSize: '1.5rem' }}>Your Tasks</h2>
          {!showForm && (
            <button className="btn btn-primary" onClick={() => { setEditingTask(null); setShowForm(true); }}>
              + New Task
            </button>
          )}
        </div>

        <FilterBar
          search={searchTerm}
          onSearchChange={setSearchTerm}
          statusFilter={statusFilter}
          onStatusChange={setStatusFilter}
        />
      </div>

      {showForm && (
        <div style={{ marginBottom: '32px' }}>
          <TaskForm
            initialData={editingTask && { title: editingTask.title, description: editingTask.description || '' }}
            onSubmit={editingTask ? handleUpdate : handleCreate}
            onCancel={() => { setShowForm(false); setEditingTask(null); }}
          />
        </div>
      )}

      {loading ? (
        <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-secondary)' }}>Loading...</div>
      ) : tasks.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px', background: 'var(--surface)', borderRadius: 'var(--radius)', border: '1px dashed var(--border)' }}>
          <p style={{ marginBottom: '16px', color: 'var(--text-secondary)' }}>No tasks found.</p>
          {!showForm && <button className="btn btn-primary" onClick={() => setShowForm(true)}>Create your first task</button>}
        </div>
      ) : (
        <div style={{ display: 'grid', gap: '16px' }}>
          {tasks.map(task => (
            <TaskCard
              key={task.id}
              task={task}
              onToggle={handleToggle}
              onDelete={handleDelete}
              onEdit={startEdit}
            />
          ))}
        </div>
      )}
    </div>
  );
}
