import React, { useState, useEffect } from 'react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line
} from 'recharts';
import { 
  Download, 
  Calendar, 
  TrendingUp, 
  Users, 
  Building,
  Filter
} from 'lucide-react';
import axios from 'axios';
import { toast } from 'react-toastify';

const Reports = () => {
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState({
    start_date: new Date(new Date().setMonth(new Date().getMonth() - 1)).toISOString().split('T')[0],
    end_date: new Date().toISOString().split('T')[0]
  });
  const [eventsByPeriod, setEventsByPeriod] = useState([]);
  const [auditoriumUsage, setAuditoriumUsage] = useState([]);
  const [eventsByUser, setEventsByUser] = useState([]);
  const [statistics, setStatistics] = useState({});
  const [upcomingEvents, setUpcomingEvents] = useState([]);

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4'];

  useEffect(() => {
    fetchReports();
  }, [dateRange]);

  const fetchReports = async () => {
    try {
      setLoading(true);
      const [eventsRes, auditoriumRes, usersRes, statsRes, upcomingRes] = await Promise.all([
        axios.get(`/api/reports/events-by-period?start_date=${dateRange.start_date}&end_date=${dateRange.end_date}`),
        axios.get(`/api/reports/auditorium-usage?start_date=${dateRange.start_date}&end_date=${dateRange.end_date}`),
        axios.get(`/api/reports/events-by-user?start_date=${dateRange.start_date}&end_date=${dateRange.end_date}`),
        axios.get('/api/reports/statistics'),
        axios.get('/api/reports/upcoming-events?days=7')
      ]);

      setEventsByPeriod(eventsRes.data);
      setAuditoriumUsage(auditoriumRes.data);
      setEventsByUser(usersRes.data);
      setStatistics(statsRes.data);
      setUpcomingEvents(upcomingRes.data);
    } catch (error) {
      toast.error('Erro ao carregar relatórios');
    } finally {
      setLoading(false);
    }
  };

  const handleDateChange = (field, value) => {
    setDateRange(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const exportToCSV = (data, filename) => {
    const csvContent = "data:text/csv;charset=utf-8," 
      + data.map(row => Object.values(row).join(",")).join("\n");
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `${filename}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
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
            Relatórios
          </h2>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Análise e estatísticas do sistema
          </p>
        </div>
        <div className="mt-4 flex space-x-3 md:mt-0 md:ml-4">
          <button
            onClick={() => exportToCSV(eventsByPeriod, 'eventos-por-periodo')}
            className="btn btn-secondary"
          >
            <Download className="h-4 w-4" />
            Exportar CSV
          </button>
        </div>
      </div>

      {/* Date Range Filter */}
      <div className="card">
        <div className="flex items-center space-x-4">
          <Filter className="h-5 w-5 text-gray-500" />
          <div className="flex space-x-4">
            <div>
              <label className="form-label">Data Início</label>
              <input
                type="date"
                value={dateRange.start_date}
                onChange={(e) => handleDateChange('start_date', e.target.value)}
                className="form-input"
              />
            </div>
            <div>
              <label className="form-label">Data Fim</label>
              <input
                type="date"
                value={dateRange.end_date}
                onChange={(e) => handleDateChange('end_date', e.target.value)}
                className="form-input"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Statistics Cards */}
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
                  {statistics.total_events || 0}
                </dd>
              </dl>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <TrendingUp className="h-8 w-8 text-green-600" />
            </div>
            <div className="ml-5 w-0 flex-1">
              <dl>
                <dt className="text-sm font-medium text-gray-500 dark:text-gray-400 truncate">
                  Eventos Ativos
                </dt>
                <dd className="text-lg font-medium text-gray-900 dark:text-white">
                  {statistics.active_events || 0}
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
                  {statistics.total_auditoriums || 0}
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
                  {statistics.total_users || 0}
                </dd>
              </dl>
            </div>
          </div>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Events by Period */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Eventos por Período</h3>
          </div>
          <div className="card-body">
            <div style={{ width: '100%', height: '300px' }}>
              <ResponsiveContainer>
                <BarChart data={eventsByPeriod}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="total_events" fill="#3b82f6" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Auditorium Usage */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Uso de Auditórios</h3>
          </div>
          <div className="card-body">
            <div style={{ width: '100%', height: '300px' }}>
              <ResponsiveContainer>
                <PieChart>
                  <Pie
                    data={auditoriumUsage}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, total_events }) => `${name}: ${total_events}`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="total_events"
                  >
                    {auditoriumUsage.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>

      {/* Events by User */}
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Eventos por Usuário</h3>
        </div>
        <div className="card-body">
          <div style={{ width: '100%', height: '400px' }}>
            <ResponsiveContainer>
              <BarChart data={eventsByUser} layout="horizontal">
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" />
                <YAxis dataKey="user_name" type="category" width={100} />
                <Tooltip />
                <Bar dataKey="total_events" fill="#10b981" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Upcoming Events */}
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Próximos Eventos (7 dias)</h3>
        </div>
        <div className="card-body">
          {upcomingEvents.length === 0 ? (
            <p className="text-gray-500 dark:text-gray-400 text-center py-4">
              Nenhum evento próximo
            </p>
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
                  </tr>
                </thead>
                <tbody>
                  {upcomingEvents.map((event) => (
                    <tr key={event.id}>
                      <td className="font-medium text-gray-900 dark:text-white">
                        {event.title}
                      </td>
                      <td>
                        {new Date(event.start_date).toLocaleDateString('pt-BR', {
                          day: '2-digit',
                          month: '2-digit',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </td>
                      <td>{event.auditorium_name || '-'}</td>
                      <td>
                        <span className={`badge ${
                          event.status === 'agendado' ? 'badge-info' :
                          event.status === 'em_andamento' ? 'badge-warning' :
                          event.status === 'concluido' ? 'badge-success' :
                          'badge-error'
                        }`}>
                          {event.status === 'agendado' ? 'Agendado' :
                           event.status === 'em_andamento' ? 'Em Andamento' :
                           event.status === 'concluido' ? 'Concluído' :
                           'Cancelado'}
                        </span>
                      </td>
                      <td>{event.created_by_name}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Reports;

