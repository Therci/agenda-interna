import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { 
  Plus, 
  Search, 
  Edit, 
  Trash2, 
  MapPin, 
  Users,
  Building
} from 'lucide-react';
import axios from 'axios';
import { toast } from 'react-toastify';

const Auditoriums = () => {
  const { user } = useAuth();
  const [auditoriums, setAuditoriums] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingAuditorium, setEditingAuditorium] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    capacity: '',
    location: '',
    description: ''
  });

  useEffect(() => {
    fetchAuditoriums();
  }, []);

  const fetchAuditoriums = async () => {
    try {
      const response = await axios.get('/api/auditoriums');
      setAuditoriums(response.data);
    } catch (error) {
      toast.error('Erro ao carregar auditórios');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingAuditorium) {
        await axios.put(`/api/auditoriums/${editingAuditorium.id}`, formData);
        toast.success('Auditório atualizado com sucesso!');
      } else {
        await axios.post('/api/auditoriums', formData);
        toast.success('Auditório criado com sucesso!');
      }
      setShowModal(false);
      setEditingAuditorium(null);
      setFormData({
        name: '',
        capacity: '',
        location: '',
        description: ''
      });
      fetchAuditoriums();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Erro ao salvar auditório');
    }
  };

  const handleEdit = (auditorium) => {
    setEditingAuditorium(auditorium);
    setFormData({
      name: auditorium.name,
      capacity: auditorium.capacity.toString(),
      location: auditorium.location,
      description: auditorium.description || ''
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Tem certeza que deseja deletar este auditório?')) {
      try {
        await axios.delete(`/api/auditoriums/${id}`);
        toast.success('Auditório deletado com sucesso!');
        fetchAuditoriums();
      } catch (error) {
        toast.error(error.response?.data?.message || 'Erro ao deletar auditório');
      }
    }
  };

  const filteredAuditoriums = auditoriums.filter(auditorium =>
    auditorium.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    auditorium.location.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="md:flex md:items-center md:justify-between">
        <div className="flex-1 min-w-0">
          <h2 className="text-2xl font-bold leading-7 text-gray-900 dark:text-white sm:text-3xl sm:truncate">
            Auditórios
          </h2>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Gerencie os auditórios disponíveis para eventos
          </p>
        </div>
        {user?.role === 'admin' && (
          <div className="mt-4 flex md:mt-0 md:ml-4">
            <button
              type="button"
              onClick={() => setShowModal(true)}
              className="btn btn-primary"
            >
              <Plus className="h-4 w-4" />
              Novo Auditório
            </button>
          </div>
        )}
      </div>

      {/* Search */}
      <div className="card">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
          <input
            type="text"
            placeholder="Buscar auditórios..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="form-input pl-10"
          />
        </div>
      </div>

      {/* Auditoriums Grid */}
      {filteredAuditoriums.length === 0 ? (
        <div className="card">
          <div className="text-center py-8">
            <Building className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900 dark:text-white">
              Nenhum auditório encontrado
            </h3>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              {searchTerm 
                ? 'Tente ajustar os termos de busca'
                : 'Comece criando um novo auditório'
              }
            </p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredAuditoriums.map((auditorium) => (
            <div key={auditorium.id} className="card">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                    {auditorium.name}
                  </h3>
                  
                  <div className="space-y-2">
                    <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                      <Users className="h-4 w-4 mr-2" />
                      {auditorium.capacity} lugares
                    </div>
                    
                    <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                      <MapPin className="h-4 w-4 mr-2" />
                      {auditorium.location}
                    </div>
                    
                    {auditorium.description && (
                      <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
                        {auditorium.description}
                      </p>
                    )}
                  </div>
                </div>
                
                {user?.role === 'admin' && (
                  <div className="flex space-x-2 ml-4">
                    <button
                      onClick={() => handleEdit(auditorium)}
                      className="btn btn-sm btn-secondary"
                    >
                      <Edit className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(auditorium.id)}
                      className="btn btn-sm btn-error"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Auditorium Modal */}
      {showModal && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h3 className="modal-title">
                {editingAuditorium ? 'Editar Auditório' : 'Novo Auditório'}
              </h3>
              <button
                onClick={() => {
                  setShowModal(false);
                  setEditingAuditorium(null);
                  setFormData({
                    name: '',
                    capacity: '',
                    location: '',
                    description: ''
                  });
                }}
                className="modal-close"
              >
                ×
              </button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="space-y-4">
                  <div className="form-group">
                    <label className="form-label">Nome *</label>
                    <input
                      type="text"
                      required
                      className="form-input"
                      value={formData.name}
                      onChange={(e) => setFormData({...formData, name: e.target.value})}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Capacidade *</label>
                    <input
                      type="number"
                      required
                      min="1"
                      className="form-input"
                      value={formData.capacity}
                      onChange={(e) => setFormData({...formData, capacity: e.target.value})}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Localização *</label>
                    <input
                      type="text"
                      required
                      className="form-input"
                      value={formData.location}
                      onChange={(e) => setFormData({...formData, location: e.target.value})}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Descrição</label>
                    <textarea
                      className="form-textarea"
                      value={formData.description}
                      onChange={(e) => setFormData({...formData, description: e.target.value})}
                      placeholder="Descrição opcional do auditório..."
                    />
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false);
                    setEditingAuditorium(null);
                    setFormData({
                      name: '',
                      capacity: '',
                      location: '',
                      description: ''
                    });
                  }}
                  className="btn btn-secondary"
                >
                  Cancelar
                </button>
                <button type="submit" className="btn btn-primary">
                  {editingAuditorium ? 'Atualizar' : 'Criar'} Auditório
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Auditoriums;

