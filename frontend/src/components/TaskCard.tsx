import React from 'react';

interface Task {
    id: string;
    title: string;
    description: string | null;
    status: string;
}

interface TaskCardProps {
    task: Task;
    onToggle: (id: string) => void;
    onDelete: (id: string) => void;
    onEdit: (task: Task) => void;
}

const TaskCard: React.FC<TaskCardProps> = ({ task, onToggle, onDelete, onEdit }) => {
    const [isConfirming, setIsConfirming] = React.useState(false);

    const handleDeleteClick = () => {
        if (isConfirming) {
            onDelete(task.id);
            setIsConfirming(false); // Reset
        } else {
            setIsConfirming(true);
        }
    };

    return (
        <div className="card" style={{ marginBottom: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
                <h3 style={{ fontSize: '1.1rem', marginBottom: '4px', textDecoration: task.status === 'DONE' ? 'line-through' : 'none', color: task.status === 'DONE' ? 'var(--text-secondary)' : 'var(--text-main)' }}>
                    {task.title}
                </h3>
                {task.description && <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{task.description}</p>}
                <span style={{
                    display: 'inline-block',
                    marginTop: '8px',
                    padding: '4px 8px',
                    borderRadius: '12px',
                    fontSize: '0.75rem',
                    background: task.status === 'DONE' ? '#dcfce7' : '#e0e7ff',
                    color: task.status === 'DONE' ? '#166534' : '#3730a3',
                    fontWeight: '600'
                }}>
                    {task.status}
                </span>
            </div>
            <div style={{ display: 'flex', gap: '8px' }}>
                <button
                    className="btn"
                    onClick={() => onToggle(task.id)}
                    style={{ background: 'var(--surface)', border: '1px solid var(--border)', color: 'var(--text-secondary)' }}
                    title="Toggle Status"
                >
                    {task.status === 'DONE' ? 'Undone' : 'Done'}
                </button>
                <button
                    className="btn"
                    onClick={() => onEdit(task)}
                    style={{ background: 'var(--surface)', border: '1px solid var(--border)', color: 'var(--primary)' }}
                >
                    Edit
                </button>
                <button
                    className="btn"
                    onClick={handleDeleteClick}
                    style={{
                        background: isConfirming ? 'var(--error)' : 'var(--surface)',
                        border: '1px solid var(--border)',
                        color: isConfirming ? '#fff' : 'var(--error)',
                        transition: 'all 0.2s'
                    }}
                >
                    {isConfirming ? 'Confirm?' : 'Delete'}
                </button>
            </div>
        </div>
    );
};

export default TaskCard;
