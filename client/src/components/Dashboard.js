import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { 
  Calendar, 
  Users, 
  Building, 
  TrendingUp, 
  Clock, 
  CheckCircle,
  AlertCircle,
  Plus
} from 'lucide-react';
import axios from 'axios';
import { toast } from 'react-toastify';

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    total_users: 0,
    total_auditoriums: 0,
    total_events: 0,
    active_events: 0,
    total_notifications: 0,
    unread_notifications: 0
  });
  const [upcomingEvents, setUpcomingEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [statsRes, eventsRes] = await Promise.all([
        axios.get('/api/reports/statistics'),
        axios.get('/api/reports/upcoming-events?days=7')
      ]);

      setStats(statsRes.data);
      setUpcomingEvents(eventsRes.data);
    } catch (error) {
      toast.error('Erro ao carregar dados do dashboard');
    } finally {
      setLoading(false);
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
            Bem-vindo, {user?.name}!
          </h2>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Aqui está um resumo da sua agenda de eventos
          </p>
        </div>
        <div className="mt-4 flex md:mt-0 md:ml-4">
          <button
            type="button"
            className="btn btn-primary"
          >
            <Plus className="h-4 w-4" />
            Novo Evento
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <div className="card">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <Calendar className="h-8 w-8 text-blue-600" />
            </div>
            <div className="ml-5 w-0 flex-1">
              <dl>
                <dt className="text-sm font-medium text-gray-500 dark:text-gray-400 truncate">
                  Total de Eventos
                </dt>
                <dd className="text-lg font-medium text-gray-900 dark:text-white">
                  {stats.total_events}
                </dd>
              </dl>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <CheckCircle className="h-8 w-8 text-green-600" />
            </div>
            <div className="ml-5 w-0 flex-1">
              <dl>
                <dt className="text-sm font-medium text-gray-500 dark:text-gray-400 truncate">
                  Eventos Ativos
                </dt>
                <dd className="text-lg font-medium text-gray-900 dark:text-white">
                  {stats.active_events}
                </dd>
              </dl>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <Building className="h-8 w-8 text-purple-600" />
            </div>
            <div className="ml-5 w-0 flex-1">
              <dl>
                <dt className="text-sm font-medium text-gray-500 dark:text-gray-400 truncate">
                  Auditórios
                </dt>
                <dd className="text-lg font-medium text-gray-900 dark:text-white">
                  {stats.total_auditoriums}
                </dd>
              </dl>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <Users className="h-8 w-8 text-indigo-600" />
            </div>
            <div className="ml-5 w-0 flex-1">
              <dl>
                <dt className="text-sm font-medium text-gray-500 dark:text-gray-400 truncate">
                  Usuários
                </dt>
                <dd className="text-lg font-medium text-gray-900 dark:text-white">
                  {stats.total_users}
                </dd>
              </dl>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Upcoming Events */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title flex items-center">
              <Clock className="h-5 w-5 mr-2 text-blue-600" />
              Próximos Eventos
            </h3>
          </div>
          <div className="card-body">
            {upcomingEvents.length === 0 ? (
              <p className="text-gray-500 dark:text-gray-400 text-center py-4">
                Nenhum evento próximo
              </p>
            ) : (
              <div className="space-y-4">
                {upcomingEvents.slice(0, 5).map((event) => (
                  <div key={event.id} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                    <div className="flex-1">
                      <h4 className="text-sm font-medium text-gray-900 dark:text-white">
                        {event.title}
                      </h4>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {formatDate(event.start_date)}
                      </p>
                      {event.auditorium_name && (
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          {event.auditorium_name}
                        </p>
                      )}
                    </div>
                    <span className={`badge ${getStatusColor(event.status)}`}>
                      {getStatusText(event.status)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title flex items-center">
              <TrendingUp className="h-5 w-5 mr-2 text-green-600" />
              Ações Rápidas
            </h3>
          </div>
          <div className="card-body">
            <div className="space-y-3">
              <button className="w-full btn btn-primary">
                <Calendar className="h-4 w-4" />
                Ver Calendário
              </button>
              <button className="w-full btn btn-secondary">
                <Building className="h-4 w-4" />
                Gerenciar Auditórios
              </button>
              {user?.role === 'admin' && (
                <>
                  <button className="w-full btn btn-secondary">
                    <Users className="h-4 w-4" />
                    Gerenciar Usuários
                  </button>
                  <button className="w-full btn btn-secondary">
                    <TrendingUp className="h-4 w-4" />
                    Ver Relatórios
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Notifications */}
      {stats.unread_notifications > 0 && (
        <div className="card">
          <div className="flex items-center">
            <AlertCircle className="h-5 w-5 text-yellow-500 mr-3" />
            <div className="flex-1">
              <p className="text-sm text-gray-900 dark:text-white">
                Você tem {stats.unread_notifications} notificação(ões) não lida(s)
              </p>
            </div>
            <button className="btn btn-sm btn-primary">
              Ver Notificações
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;

