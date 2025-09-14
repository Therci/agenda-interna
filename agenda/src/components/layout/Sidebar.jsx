import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { motion } from 'framer-motion';
import { LayoutDashboard, Users, BarChart2, Building, Clapperboard, Settings, Calendar } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { useAuth } from '@/contexts/AuthContext';
import { useData } from '@/contexts/DataContext';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

const navItems = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/calendar', icon: Calendar, label: 'Calendário' },
  { to: '/events', icon: Clapperboard, label: 'Eventos' },
  { to: '/reports', icon: BarChart2, label: 'Estatísticas' },
];

const adminNavItems = [
    { to: '/employees', icon: Users, label: 'Gerenciar Usuários' },
    { to: '/auditoriums', icon: Building, label: 'Gerenciar Auditórios' },
]

const Sidebar = () => {
  const { toast } = useToast();
  const { user } = useAuth();
  const { auditoriums, createEvent, loading } = useData();

  const [open, setOpen] = useState(false);
  const [time, setTime] = useState('');
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    date: '',
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const formDataObj = new FormData(e.target);
    const title = formDataObj.get('title');
    const description = formDataObj.get('description') || '';
    const dateValue = formDataObj.get('date');
    const timeValue = formDataObj.get('time');
    const auditorium_id = formDataObj.get('auditorium_id');

    if (!title || !auditorium_id || !dateValue || !timeValue) {
      toast({
        title: 'Erro!',
        description: 'Preencha todos os campos obrigatórios.',
        variant: 'destructive',
      });
      return;
    }

    // Combine date and time
    const dateTime = new Date(`${dateValue}T${timeValue}`);
    const formattedDate = dateTime.toISOString().slice(0, 19).replace('T', ' ');

    try {
      await createEvent({
        title,
        description,
        date: formattedDate,
        auditorium_id: parseInt(auditorium_id),
      });

      setOpen(false);
      setTime('');
      setFormData({ title: '', description: '', date: '' });
      toast({
        title: 'Sucesso!',
        description: 'Novo evento criado.',
      });
    } catch (error) {
      toast({
        title: 'Erro!',
        description: 'Erro ao criar evento: ' + error.message,
        variant: 'destructive',
      });
    }
  };

  return (
    <motion.div
      initial={{ x: -250 }}
      animate={{ x: 0 }}
      transition={{ duration: 0.5, ease: 'easeInOut' }}
      className="flex flex-col w-64 bg-card text-card-foreground border-r"
    >
      <div className="flex items-center justify-center h-20 border-b">
        <div className="p-2 bg-primary rounded-lg">
          <Calendar className="h-6 w-6 text-primary-foreground" />
        </div>
        <div className="ml-3">
            <p className="text-lg font-bold">Agenda Interna</p>
            <p className="text-sm text-muted-foreground">Sistema de Eventos</p>
        </div>
      </div>
      <nav className="flex-1 px-4 py-6 space-y-2">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `flex items-center px-4 py-2 rounded-lg transition-colors duration-200 text-sm font-medium ${
                isActive
                  ? 'bg-primary/10 text-primary'
                  : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
              }`
            }
          >
            <item.icon className="h-5 w-5 mr-3" />
            <span>{item.label}</span>
          </NavLink>
        ))}

        {user.role === 'admin' && (
            <div className="pt-4">
                <p className="px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Administração</p>
                <div className="mt-2 space-y-2">
                    <Dialog open={open} onOpenChange={setOpen}>
                        <DialogTrigger asChild>
                            <Button className="w-full justify-start">
                                <Users className="h-5 w-5 mr-3" />
                                Criar Evento
                            </Button>
                        </DialogTrigger>
                        <DialogContent className="sm:max-w-[500px] z-[1000]">
                            <DialogHeader>
                                <DialogTitle>Criar Novo Evento</DialogTitle>
                                <DialogDescription>Preencha os detalhes para cadastrar um novo evento.</DialogDescription>
                            </DialogHeader>
                            <form onSubmit={handleSubmit}>
                                <div className="grid gap-4 py-4">
                                    <div className="grid grid-cols-4 items-center gap-4">
                                        <Label htmlFor="title" className="text-right">Título</Label>
                                        <Input
                                            id="title"
                                            name="title"
                                            placeholder="Título do evento"
                                            value={formData.title}
                                            onChange={handleInputChange}
                                            className="col-span-3"
                                            required
                                        />
                                    </div>
                                    <div className="grid grid-cols-4 items-center gap-4">
                                        <Label htmlFor="description" className="text-right">Descrição</Label>
                                        <Input
                                            id="description"
                                            name="description"
                                            placeholder="Descrição do evento"
                                            value={formData.description}
                                            onChange={handleInputChange}
                                            className="col-span-3"
                                        />
                                    </div>
                                    <div className="grid grid-cols-4 items-center gap-4">
                                        <Label htmlFor="date" className="text-right">Data</Label>
                                        <Input
                                            id="date"
                                            name="date"
                                            type="date"
                                            value={formData.date}
                                            onChange={handleInputChange}
                                            className="col-span-3"
                                            required
                                        />
                                    </div>
                                    <div className="grid grid-cols-4 items-center gap-4">
                                        <Label htmlFor="time" className="text-right">Horário</Label>
                                        <Input
                                            id="time"
                                            name="time"
                                            type="time"
                                            value={time}
                                            onChange={(e) => setTime(e.target.value)}
                                            className="col-span-3"
                                            required
                                        />
                                    </div>
                                    <div className="grid grid-cols-4 items-center gap-4">
                                        <Label htmlFor="auditorium_id" className="text-right">Auditório</Label>
                                        <select
                                            id="auditorium_id"
                                            name="auditorium_id"
                                            className="col-span-3 flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                            required
                                        >
                                            <option value="">Selecione um auditório</option>
                                            {auditoriums.map(aud => (
                                                <option key={aud.id} value={aud.id}>
                                                    {aud.name}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                </div>
                                <DialogFooter>
                                    <Button type="submit" disabled={loading}>
                                        {loading ? 'Criando...' : 'Criar Evento'}
                                    </Button>
                                </DialogFooter>
                            </form>
                        </DialogContent>
                    </Dialog>
                    {adminNavItems.map((item) => (
                        <NavLink
                            key={item.to}
                            to={item.to}
                             className={({ isActive }) =>
                                `flex items-center px-4 py-2 rounded-lg transition-colors duration-200 text-sm font-medium ${
                                    isActive
                                    ? 'bg-primary/10 text-primary'
                                    : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
                                }`
                            }
                        >
                            <item.icon className="h-5 w-5 mr-3" />
                            <span>{item.label}</span>
                        </NavLink>
                    ))}
                </div>
            </div>
        )}
      </nav>
      <div className="p-4 border-t">
        <NavLink
            to="/settings"
            className={({ isActive }) =>
              `flex items-center px-4 py-2 rounded-lg transition-colors duration-200 w-full text-sm font-medium ${
                isActive
                  ? 'bg-primary/10 text-primary'
                  : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
              }`
            }
          >
            <Settings className="h-5 w-5 mr-3" />
            <span>Configurações</span>
        </NavLink>
      </div>
    </motion.div>
  );
};

export default Sidebar;