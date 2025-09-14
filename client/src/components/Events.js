import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { 
  Plus, 
  Search, 
  Filter, 
  Edit, 
  Trash2, 
  Eye, 
  Calendar,
  Clock,
  MapPin,
  User
} from 'lucide-react';
import axios from 'axios';
import { toast } from 'react-toastify';

const Events = () => {
  const { user } = useAuth();
  const [events, setEvents] = useState([]);
  const [auditoriums, setAuditoriums] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showModal, setShowModal] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    start_date: '',
    end_date: '',
    auditorium_id: '',
    status: 'agendado'
  });

  useEffect(() => {
    fetchEvents();
    fetchAuditoriums();
  }, []);

  const fetchEvents = async () => {
    try {
      const response = await axios.get('/api/events');
      setEvents(response.data);
    } catch (error) {
      toast.error('Erro ao carregar eventos');
    } finally {
      setLoading(false);
    }
  };

  const fetchAuditoriums = async () => {
    try {
      const response = await axios.get('/api/auditoriums');
      setAuditoriums(response.data);
    } catch (error) {
      toast.error('Erro ao carregar auditórios');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingEvent) {
        await axios.put(`/api/events/${editingEvent.id}`, formData);
        toast.success('Evento atualizado com sucesso!');
      } else {
        await axios.post('/api/events', formData);
        toast.success('Evento criado com sucesso!');
      }
      setShowModal(false);
      setEditingEvent(null);
      setFormData({
        title: '',
        description: '',
        start_date: '',
        end_date: '',
        auditorium_id: '',
        status: 'agendado'
      });
      fetchEvents();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Erro ao salvar evento');
    }
  };

  const handleEdit = (event) => {
    setEditingEvent(event);
    setFormData({
      title: event.title,
      description: event.description || '',
      start_date: event.start_date.slice(0, 16),
      end_date: event.end_date.slice(0, 16),
      auditorium_id: event.auditorium_id || '',
      status: event.status
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Tem certeza que deseja deletar este evento?')) {
      try {
        await axios.delete(`/api/events/${id}`);
        toast.success('Evento deletado com sucesso!');
        fetchEvents();
      } catch (error) {
        toast.error('Erro ao deletar evento');
      }
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'agendado':
        return 'badge-info';
      case 'em_andamento':
        return 'badge-warning';
      case 'concluido':
        return 'badge-success';
      case 'cancelado':
        return 'badge-error';
      default:
        return 'badge-info';
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'agendado':
        return 'Agendado';
      case 'em_andamento':
        return 'Em Andamento';
      case 'concluido':
        return 'Concluído';
      case 'cancelado':
        return 'Cancelado';
      default:
        return status;
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const filteredEvents = events.filter(event => {
    const matchesSearch = event.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         event.description?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || event.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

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
            Eventos
          </h2>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Gerencie todos os eventos da agenda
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
              Novo Evento
            </button>
          </div>
        )}
      </div>

      {/* Filters */}
      <div className="card">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Buscar eventos..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="form-input pl-10"
              />
            </div>
          </div>
          <div className="flex gap-2">
            <div className="flex items-center space-x-2">
              <Filter className="h-4 w-4 text-gray-500" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="form-select"
              >
                <option value="all">Todos os Status</option>
                <option value="agendado">Agendado</option>
                <option value="em_andamento">Em Andamento</option>
                <option value="concluido">Concluído</option>
                <option value="cancelado">Cancelado</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Events List */}
      <div className="card">
        {filteredEvents.length === 0 ? (
          <div className="text-center py-8">
            <Calendar className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900 dark:text-white">
              Nenhum evento encontrado
            </h3>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              {searchTerm || statusFilter !== 'all' 
                ? 'Tente ajustar os filtros de busca'
                : 'Comece criando um novo evento'
              }
            </p>
          </div>
        ) : (
          <div className="overflow-hidden">
            <table className="table">
              <thead>
                <tr>
                  <th>Título</th>
                  <th>Data/Hora</th>
                  <th>Auditório</th>
                  <th>Status</th>
                  <th>Criado por</th>
                  {user?.role === 'admin' && <th>Ações</th>}
                </tr>
              </thead>
              <tbody>
                {filteredEvents.map((event) => (
                  <tr key={event.id}>
                    <td>
                      <div>
                        <div className="font-medium text-gray-900 dark:text-white">
                          {event.title}
                        </div>
                        {event.description && (
                          <div className="text-sm text-gray-500 dark:text-gray-400 truncate max-w-xs">
                            {event.description}
                          </div>
                        )}
                      </div>
                    </td>
                    <td>
                      <div className="flex items-center text-sm text-gray-900 dark:text-white">
                        <Clock className="h-4 w-4 mr-2 text-gray-400" />
                        <div>
                          <div>{formatDate(event.start_date)}</div>
                          <div className="text-gray-500 dark:text-gray-400">
                            até {formatDate(event.end_date)}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td>
                      {event.auditorium_name ? (
                        <div className="flex items-center text-sm text-gray-900 dark:text-white">
                          <MapPin className="h-4 w-4 mr-2 text-gray-400" />
                          {event.auditorium_name}
                        </div>
                      ) : (
                        <span className="text-gray-500 dark:text-gray-400">-</span>
                      )}
                    </td>
                    <td>
                      <span className={`badge ${getStatusColor(event.status)}`}>
                        {getStatusText(event.status)}
                      </span>
                    </td>
                    <td>
                      <div className="flex items-center text-sm text-gray-900 dark:text-white">
                        <User className="h-4 w-4 mr-2 text-gray-400" />
                        {event.created_by_name}
                      </div>
                    </td>
                    {user?.role === 'admin' && (
                      <td>
                        <div className="flex space-x-2">
                          <button
                            onClick={() => handleEdit(event)}
                            className="btn btn-sm btn-secondary"
                          >
                            <Edit className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(event.id)}
                            className="btn btn-sm btn-error"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Event Modal */}
      {showModal && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h3 className="modal-title">
                {editingEvent ? 'Editar Evento' : 'Novo Evento'}
              </h3>
              <button
                onClick={() => {
                  setShowModal(false);
                  setEditingEvent(null);
                  setFormData({
                    title: '',
                    description: '',
                    start_date: '',
                    end_date: '',
                    auditorium_id: '',
                    status: 'agendado'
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
                    <label className="form-label">Título *</label>
                    <input
                      type="text"
                      required
                      className="form-input"
                      value={formData.title}
                      onChange={(e) => setFormData({...formData, title: e.target.value})}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Descrição</label>
                    <textarea
                      className="form-textarea"
                      value={formData.description}
                      onChange={(e) => setFormData({...formData, description: e.target.value})}
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="form-group">
                      <label className="form-label">Data/Hora Início *</label>
                      <input
                        type="datetime-local"
                        required
                        className="form-input"
                        value={formData.start_date}
                        onChange={(e) => setFormData({...formData, start_date: e.target.value})}
                      />
                    </div>

                    <div className="form-group">
                      <label className="form-label">Data/Hora Fim *</label>
                      <input
                        type="datetime-local"
                        required
                        className="form-input"
                        value={formData.end_date}
                        onChange={(e) => setFormData({...formData, end_date: e.target.value})}
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Auditório</label>
                    <select
                      className="form-select"
                      value={formData.auditorium_id}
                      onChange={(e) => setFormData({...formData, auditorium_id: e.target.value})}
                    >
                      <option value="">Selecione um auditório</option>
                      {auditoriums.map(auditorium => (
                        <option key={auditorium.id} value={auditorium.id}>
                          {auditorium.name} ({auditorium.capacity} lugares)
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Status</label>
                    <select
                      className="form-select"
                      value={formData.status}
                      onChange={(e) => setFormData({...formData, status: e.target.value})}
                    >
                      <option value="agendado">Agendado</option>
                      <option value="em_andamento">Em Andamento</option>
                      <option value="concluido">Concluído</option>
                      <option value="cancelado">Cancelado</option>
                    </select>
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false);
                    setEditingEvent(null);
                    setFormData({
                      title: '',
                      description: '',
                      start_date: '',
                      end_date: '',
                      auditorium_id: '',
                      status: 'agendado'
                    });
                  }}
                  className="btn btn-secondary"
                >
                  Cancelar
                </button>
                <button type="submit" className="btn btn-primary">
                  {editingEvent ? 'Atualizar' : 'Criar'} Evento
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Events;

