import React, { useState, useEffect } from 'react';

interface TaskFormProps {
    onSubmit: (title: string, description: string) => void;
    initialData?: { title: string; description: string } | null;
    onCancel: () => void;
}

const TaskForm: React.FC<TaskFormProps> = ({ onSubmit, initialData, onCancel }) => {
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');

    useEffect(() => {
        if (initialData) {
            setTitle(initialData.title);
            setDescription(initialData.description);
        }
    }, [initialData]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSubmit(title, description);
        setTitle('');
        setDescription('');
    };

    return (
        <div className="card" style={{ marginBottom: '24px' }}>
            <h2 style={{ marginBottom: '16px' }}>{initialData ? 'Edit Task' : 'New Task'}</h2>
            <form onSubmit={handleSubmit}>
                <div style={{ marginBottom: '16px' }}>
                    <label className="label">Title</label>
                    <input
                        className="input"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        required
                        placeholder="What needs to be done?"
                    />
                </div>
                <div style={{ marginBottom: '16px' }}>
                    <label className="label">Description (optional)</label>
                    <textarea
                        className="input"
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder="Add details..."
                        style={{ minHeight: '80px', resize: 'vertical' }}
                    />
                </div>
                <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                    {onCancel && (
                        <button type="button" className="btn" onClick={onCancel} style={{ background: 'transparent', color: 'var(--text-secondary)' }}>
                            Cancel
                        </button>
                    )}
                    <button type="submit" className="btn btn-primary">
                        {initialData ? 'Save Changes' : 'Add Task'}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default TaskForm;
