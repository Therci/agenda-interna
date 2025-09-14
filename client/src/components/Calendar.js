import React, { useState, useEffect } from 'react';
import { Calendar as BigCalendar, momentLocalizer } from 'react-big-calendar';
import moment from 'moment';
import 'react-big-calendar/lib/css/react-big-calendar.css';
import { Plus, Filter, Download } from 'lucide-react';
import axios from 'axios';
import { toast } from 'react-toastify';
import 'moment/locale/pt-br';

moment.locale('pt-br');
const localizer = momentLocalizer(moment);

const Calendar = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [view, setView] = useState('month');
  const [filterStatus, setFilterStatus] = useState('all');

  useEffect(() => {
    fetchEvents();
  }, [filterStatus]);

  const fetchEvents = async () => {
    try {
      const params = new URLSearchParams();
      if (filterStatus !== 'all') {
        params.append('status', filterStatus);
      }

      const response = await axios.get(`/api/events?${params}`);
      const formattedEvents = response.data.map(event => ({
        id: event.id,
        title: event.title,
        start: new Date(event.start_date),
        end: new Date(event.end_date),
        resource: {
          ...event,
          status: event.status,
          auditorium: event.auditorium_name,
          createdBy: event.created_by_name
        }
      }));
      setEvents(formattedEvents);
    } catch (error) {
      toast.error('Erro ao carregar eventos');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectSlot = ({ start, end }) => {
    // Aqui você pode abrir um modal para criar um novo evento
    console.log('Criar evento:', { start, end });
  };

  const handleSelectEvent = (event) => {
    // Aqui você pode abrir um modal para visualizar/editar o evento
    console.log('Evento selecionado:', event);
  };

  const getEventStyle = (event) => {
    const status = event.resource?.status;
    let backgroundColor = '#3b82f6'; // azul padrão

    switch (status) {
      case 'agendado':
        backgroundColor = '#3b82f6'; // azul
        break;
      case 'em_andamento':
        backgroundColor = '#f59e0b'; // amarelo
        break;
      case 'concluido':
        backgroundColor = '#10b981'; // verde
        break;
      case 'cancelado':
        backgroundColor = '#ef4444'; // vermelho
        break;
      default:
        backgroundColor = '#3b82f6';
    }

    return {
      style: {
        backgroundColor,
        borderRadius: '4px',
        opacity: 0.8,
        color: 'white',
        border: '0px',
        display: 'block'
      }
    };
  };

  const CustomEvent = ({ event }) => {
    return (
      <div className="p-1">
        <div className="font-medium text-sm truncate">{event.title}</div>
        {event.resource?.auditorium && (
          <div className="text-xs opacity-90 truncate">
            {event.resource.auditorium}
          </div>
        )}
      </div>
    );
  };

  const CustomToolbar = (toolbar) => {
    const goToBack = () => {
      toolbar.onNavigate('PREV');
    };

    const goToNext = () => {
      toolbar.onNavigate('NEXT');
    };

    const goToCurrent = () => {
      toolbar.onNavigate('TODAY');
    };

    const changeView = (viewName) => {
      toolbar.onView(viewName);
    };

    return (
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-2">
          <button
            onClick={goToBack}
            className="btn btn-secondary btn-sm"
          >
            ←
          </button>
          <button
            onClick={goToCurrent}
            className="btn btn-secondary btn-sm"
          >
            Hoje
          </button>
          <button
            onClick={goToNext}
            className="btn btn-secondary btn-sm"
          >
            →
          </button>
        </div>

        <div className="flex items-center space-x-2">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            {toolbar.label}
          </h2>
        </div>

        <div className="flex items-center space-x-2">
          <select
            value={view}
            onChange={(e) => changeView(e.target.value)}
            className="form-select"
            style={{ width: 'auto' }}
          >
            <option value="month">Mês</option>
            <option value="week">Semana</option>
            <option value="day">Dia</option>
            <option value="agenda">Agenda</option>
          </select>
        </div>
      </div>
    );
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
            Calendário de Eventos
          </h2>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Visualize e gerencie todos os eventos da agenda
          </p>
        </div>
        <div className="mt-4 flex space-x-3 md:mt-0 md:ml-4">
          <div className="flex items-center space-x-2">
            <Filter className="h-4 w-4 text-gray-500" />
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="form-select"
              style={{ width: 'auto' }}
            >
              <option value="all">Todos os Status</option>
              <option value="agendado">Agendado</option>
              <option value="em_andamento">Em Andamento</option>
              <option value="concluido">Concluído</option>
              <option value="cancelado">Cancelado</option>
            </select>
          </div>
          <button
            type="button"
            className="btn btn-primary"
          >
            <Plus className="h-4 w-4" />
            Novo Evento
          </button>
          <button
            type="button"
            className="btn btn-secondary"
          >
            <Download className="h-4 w-4" />
            Exportar
          </button>
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-4 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
        <div className="flex items-center space-x-2">
          <div className="w-4 h-4 bg-blue-500 rounded"></div>
          <span className="text-sm text-gray-700 dark:text-gray-300">Agendado</span>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-4 h-4 bg-yellow-500 rounded"></div>
          <span className="text-sm text-gray-700 dark:text-gray-300">Em Andamento</span>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-4 h-4 bg-green-500 rounded"></div>
          <span className="text-sm text-gray-700 dark:text-gray-300">Concluído</span>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-4 h-4 bg-red-500 rounded"></div>
          <span className="text-sm text-gray-700 dark:text-gray-300">Cancelado</span>
        </div>
      </div>

      {/* Calendar */}
      <div className="card">
        <div style={{ height: '600px' }}>
          <BigCalendar
            localizer={localizer}
            events={events}
            startAccessor="start"
            endAccessor="end"
            style={{ height: '100%' }}
            onSelectSlot={handleSelectSlot}
            onSelectEvent={handleSelectEvent}
            selectable
            components={{
              event: CustomEvent,
              toolbar: CustomToolbar
            }}
            eventPropGetter={getEventStyle}
            views={['month', 'week', 'day', 'agenda']}
            view={view}
            onView={setView}
            onNavigate={setSelectedDate}
            date={selectedDate}
            messages={{
              next: 'Próximo',
              previous: 'Anterior',
              today: 'Hoje',
              month: 'Mês',
              week: 'Semana',
              day: 'Dia',
              agenda: 'Agenda',
              date: 'Data',
              time: 'Hora',
              event: 'Evento',
              noEventsInRange: 'Não há eventos neste período',
              showMore: total => `+${total} mais`
            }}
            culture="pt-BR"
          />
        </div>
      </div>
    </div>
  );
};

export default Calendar;

