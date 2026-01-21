import React from 'react';

interface FilterBarProps {
    search: string;
    onSearchChange: (value: string) => void;
    statusFilter: string;
    onStatusChange: (value: string) => void;
}

const FilterBar: React.FC<FilterBarProps> = ({ search, onSearchChange, statusFilter, onStatusChange }) => {
    return (
        <div style={{ display: 'flex', gap: '16px', marginBottom: '24px', flexWrap: 'wrap' }}>
            <div style={{ flex: 1, minWidth: '200px' }}>
                <input
                    type="text"
                    className="input"
                    placeholder="Search tasks..."
                    value={search}
                    onChange={(e) => onSearchChange(e.target.value)}
                />
            </div>
            <div style={{ minWidth: '150px' }}>
                <select
                    className="input"
                    value={statusFilter}
                    onChange={(e) => onStatusChange(e.target.value)}
                    style={{ cursor: 'pointer' }}
                >
                    <option value="">All Statuses</option>
                    <option value="TODO">To Do</option>
                    <option value="DONE">Done</option>
                </select>
            </div>
        </div>
    );
};

export default FilterBar;
