import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { PlusCircle, MoreHorizontal, Edit, Trash2, User, Shield } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import { Checkbox } from '@/components/ui/checkbox';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { useData } from '@/contexts/DataContext';

const Employees = () => {
  const [employees, setEmployees] = useState([]);
  const [open, setOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState(null);
  const [formData, setFormData] = useState({ name: '', email: '', password: '', isAdmin: false });
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const { fetchUsers, createUser, updateUser, deleteUser } = useData();

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      setLoading(true);
      const users = await fetchUsers();
      setEmployees(users);
    } catch (error) {
      toast({
        title: 'Erro!',
        description: 'Erro ao carregar usuários: ' + error.message,
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.name || !formData.email) {
      toast({
        title: 'Erro!',
        description: 'Preencha todos os campos obrigatórios.',
        variant: 'destructive',
      });
      return;
    }

    try {
      if (editingEmployee) {
        // Update existing employee
        await updateUser(editingEmployee.id, {
          name: formData.name,
          email: formData.email,
          is_admin: formData.isAdmin,
          ...(formData.password && { password: formData.password })
        });
        toast({
          title: 'Sucesso!',
          description: 'Usuário atualizado.',
        });
      } else {
        // Create new employee
        if (!formData.password) {
          toast({
            title: 'Erro!',
            description: 'Senha é obrigatória para novos usuários.',
            variant: 'destructive',
          });
          return;
        }
        await createUser({
          name: formData.name,
          email: formData.email,
          password: formData.password,
          is_admin: formData.isAdmin
        });
        toast({
          title: 'Sucesso!',
          description: 'Novo usuário adicionado.',
        });
      }

      setOpen(false);
      setEditingEmployee(null);
      setFormData({ name: '', email: '', password: '', isAdmin: false });
      loadUsers(); // Refresh the list
    } catch (error) {
      toast({
        title: 'Erro!',
        description: 'Erro ao salvar usuário: ' + error.message,
        variant: 'destructive',
      });
    }
  };

  const handleEdit = (employee) => {
    setEditingEmployee(employee);
    setFormData({
      name: employee.name,
      email: employee.email,
      password: '', // Don't show existing password
      isAdmin: employee.is_admin
    });
    setOpen(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Tem certeza que deseja excluir este usuário?')) {
      try {
        await deleteUser(id);
        toast({
          title: 'Sucesso!',
          description: 'Usuário excluído.',
        });
        loadUsers(); // Refresh the list
      } catch (error) {
        toast({
          title: 'Erro!',
          description: 'Erro ao excluir usuário: ' + error.message,
          variant: 'destructive',
        });
      }
    }
  };

  const openCreateDialog = () => {
    setEditingEmployee(null);
    setFormData({ name: '', email: '', password: '', isAdmin: false });
    setOpen(true);
  };

  return (
    <>
      <Helmet>
        <title>Gerenciar Usuários - Agenda Interna</title>
        <meta name="description" content="Adicionar e gerenciar usuários (funcionários e administradores)." />
      </Helmet>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-3xl font-bold">Gerenciar Usuários</h1>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button onClick={openCreateDialog}>
                <PlusCircle className="mr-2 h-4 w-4" /> Adicionar Usuário
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px]">
              <DialogHeader>
                <DialogTitle>{editingEmployee ? 'Editar Usuário' : 'Adicionar Novo Usuário'}</DialogTitle>
                <DialogDescription>
                  {editingEmployee ? 'Atualize os dados do usuário.' : 'Preencha os detalhes para cadastrar um novo usuário.'}
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmit}>
                <div className="grid gap-4 py-4">
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="name" className="text-right">Nome</Label>
                    <Input
                      id="name"
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      className="col-span-3"
                      required
                    />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="email" className="text-right">Email</Label>
                    <Input
                      id="email"
                      name="email"
                      type="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      className="col-span-3"
                      required
                    />
                  </div>
                  {!editingEmployee && (
                    <div className="grid grid-cols-4 items-center gap-4">
                      <Label htmlFor="password" className="text-right">Senha</Label>
                      <Input
                        id="password"
                        name="password"
                        type="password"
                        value={formData.password}
                        onChange={handleInputChange}
                        className="col-span-3"
                        required={!editingEmployee}
                      />
                    </div>
                  )}
                  <div className="flex items-center space-x-2 col-start-2 col-span-3">
                    <Checkbox
                      id="isAdmin"
                      name="isAdmin"
                      checked={formData.isAdmin}
                      onCheckedChange={(checked) => setFormData(prev => ({ ...prev, isAdmin: checked }))}
                    />
                    <Label htmlFor="isAdmin">Tornar Administrador</Label>
                  </div>
                </div>
                <DialogFooter>
                  <Button type="submit">
                    {editingEmployee ? 'Atualizar' : 'Salvar'}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Lista de Usuários</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-xs text-muted-foreground uppercase bg-accent">
                  <tr>
                    <th scope="col" className="px-6 py-3">Usuário</th>
                    <th scope="col" className="px-6 py-3">Email</th>
                    <th scope="col" className="px-6 py-3">Cargo</th>
                    <th scope="col" className="px-6 py-3"><span className="sr-only">Ações</span></th>
                  </tr>
                </thead>
                <tbody>
                  {employees.length === 0 ? (
                    <tr>
                      <td colSpan="4" className="px-6 py-4 text-center text-muted-foreground">
                        Nenhum usuário encontrado.
                      </td>
                    </tr>
                  ) : (
                    employees.map((employee) => (
                      <tr key={employee.id} className="border-b">
                        <td className="px-6 py-4">
                          <div className="flex items-center space-x-3">
                            <img
                              src={employee.avatar}
                              alt={employee.name}
                              className="w-8 h-8 rounded-full"
                            />
                            <span className="font-medium whitespace-nowrap">{employee.name}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-muted-foreground">{employee.email}</td>
                        <td className="px-6 py-4">
                          <div className="flex items-center space-x-2">
                            {employee.is_admin ? (
                              <>
                                <Shield className="h-4 w-4 text-primary" />
                                <span className="px-2 py-1 rounded-full text-xs font-medium bg-primary/10 text-primary">
                                  Admin
                                </span>
                              </>
                            ) : (
                              <>
                                <User className="h-4 w-4 text-green-600" />
                                <span className="px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300">
                                  Usuário
                                </span>
                              </>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon">
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={() => handleEdit(employee)}>
                                <Edit className="mr-2 h-4 w-4" />
                                Editar
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={() => handleDelete(employee.id)}
                                className="text-red-600"
                              >
                                <Trash2 className="mr-2 h-4 w-4" />
                                Excluir
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </>
  );
};

export default Employees;