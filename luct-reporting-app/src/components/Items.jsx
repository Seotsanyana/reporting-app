import React, { useState, useEffect } from 'react';
import { itemsAPI } from './services/api';
import ErrorBoundary from './ErrorBoundary';
import './Items.css';

const Items = () => {
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [showForm, setShowForm] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        price: ''
    });
    const [editingId, setEditingId] = useState(null);

    // Fetch all items on component mount
    useEffect(() => {
        fetchItems();
    }, []);

    const fetchItems = async () => {
        try {
            setLoading(true);
            const data = await itemsAPI.getItems();
            setItems(data);
            setError(null);
        } catch (err) {
            setError('Failed to fetch items');
            console.error('Error fetching items:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editingId) {
                // Update existing item
                await itemsAPI.updateItem(editingId, formData);
                setEditingId(null);
            } else {
                // Create new item
                await itemsAPI.createItem(formData);
            }

            // Reset form and refresh items
            setFormData({ name: '', description: '', price: '' });
            setShowForm(false);
            fetchItems();
        } catch (err) {
            setError('Failed to save item');
            console.error('Error saving item:', err);
        }
    };

    const handleEdit = (item) => {
        setFormData({
            name: item.name,
            description: item.description || '',
            price: item.price || ''
        });
        setEditingId(item.id);
        setShowForm(true);
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this item?')) {
            try {
                await itemsAPI.deleteItem(id);
                fetchItems();
            } catch (err) {
                setError('Failed to delete item');
                console.error('Error deleting item:', err);
            }
        }
    };

    const handleCancel = () => {
        setFormData({ name: '', description: '', price: '' });
        setEditingId(null);
    };

    if (loading) {
        return <div className="loading">Loading items...</div>;
    }

    return (
        <ErrorBoundary>
            <div className="items-container">
                <div className="items-header">
                    <h2>Items Management</h2>
                    <button
                        className="add-button"
                        onClick={() => setShowForm(true)}
                    >
                        Add New Item
                    </button>
                </div>

                {error && (
                    <div className="error-banner">
                        <span>{error}</span>
                        <button onClick={() => setError(null)} className="dismiss-error">×</button>
                    </div>
                )}

                {/* Form for creating/editing items */}
                {showForm && (
                    <form onSubmit={handleSubmit} className="item-form">
                        <h3>{editingId ? 'Edit Item' : 'Add New Item'}</h3>

                        <div className="form-group">
                            <label htmlFor="name">Name *</label>
                            <input
                                type="text"
                                id="name"
                                name="name"
                                value={formData.name}
                                onChange={handleInputChange}
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="description">Description</label>
                            <textarea
                                id="description"
                                name="description"
                                value={formData.description}
                                onChange={handleInputChange}
                                rows="3"
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="price">Price</label>
                            <input
                                type="number"
                                id="price"
                                name="price"
                                value={formData.price}
                                onChange={handleInputChange}
                                step="0.01"
                                min="0"
                            />
                        </div>

                        <div className="form-actions">
                            <button type="submit">
                                {editingId ? 'Update Item' : 'Add Item'}
                            </button>
                            <button type="button" onClick={() => {
                                setShowForm(false);
                                handleCancel();
                            }}>
                                Cancel
                            </button>
                        </div>
                    </form>
                )}

                {/* Items list */}
                <div className="items-list">
                    <h3>Items List ({items.length})</h3>

                    {items.length === 0 ? (
                        <p>No items found. Add your first item above!</p>
                    ) : (
                        <div className="items-grid">
                            {items.map(item => (
                                <div key={item.id} className="item-card">
                                    <h4>{item.name}</h4>
                                    {item.description && <p>{item.description}</p>}
                                    {item.price && <p className="price">${parseFloat(item.price).toFixed(2)}</p>}
                                    <p className="created-date">
                                        Created: {new Date(item.created_at).toLocaleDateString()}
                                    </p>
                                    <div className="item-actions">
                                        <button onClick={() => handleEdit(item)}>Edit</button>
                                        <button onClick={() => handleDelete(item.id)} className="delete-btn">
                                            Delete
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </ErrorBoundary>
    );
};

export default Items;
