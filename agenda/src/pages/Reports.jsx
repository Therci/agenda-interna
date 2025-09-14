import React, { useState } from 'react';
import { Helmet } from 'react-helmet';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { FileText, Download, TrendingUp, Users, Building, Calendar, Filter } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import EventsBarChart from '@/components/charts/EventsBarChart';
import AuditoriumPieChart from '@/components/charts/AuditoriumPieChart';

const Reports = () => {
  const { toast } = useToast();
  const [dateRange, setDateRange] = useState({
    startDate: '',
    endDate: '',
    period: 'all'
  });

  const handleGenerateReport = (reportName, data) => {
    const reportWindow = window.open('', '_blank');
    reportWindow.document.write('<html><head><title>Relatório de ' + reportName + '</title>');
    reportWindow.document.write('<style>body { font-family: sans-serif; padding: 20px; } h1 { color: #FC5923; } table { width: 100%; border-collapse: collapse; } th, td { border: 1px solid #ddd; padding: 8px; text-align: left; } th { background-color: #f2f2f2; }</style>');
    reportWindow.document.write('</head><body>');
    reportWindow.document.write('<h1>Relatório de ' + reportName + '</h1>');
    reportWindow.document.write('<p>Data de Geração: ' + new Date().toLocaleDateString('pt-BR') + '</p>');
    reportWindow.document.write(data);
    reportWindow.document.write('</body></html>');
    reportWindow.document.close();

    toast({
      title: "Relatório Gerado!",
      description: `O relatório "${reportName}" foi aberto em uma nova aba.`,
      variant: "default",
    });
  };

  const generateEventsReport = () => {
    const reportData = `
      <table>
        <thead>
          <tr>
            <th>Nome do Evento</th>
            <th>Data</th>
            <th>Auditório</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Reunião Trimestral</td>
            <td>2025-10-15</td>
            <td>Auditório Principal</td>
          </tr>
          <tr>
            <td>Workshop de React</td>
            <td>2025-10-20</td>
            <td>Sala de Reuniões Alpha</td>
          </tr>
        </tbody>
      </table>
    `;
    handleGenerateReport("Eventos", reportData);
  }

  const generateUsersReport = () => {
     const reportData = `
      <table>
        <thead>
          <tr>
            <th>Nome</th>
            <th>Email</th>
            <th>Cargo</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Admin User</td>
            <td>admin@example.com</td>
            <td>Admin</td>
          </tr>
          <tr>
            <td>Funcionário Padrão</td>
            <td>employee@example.com</td>
            <td>Funcionário</td>
          </tr>
        </tbody>
      </table>
    `;
    handleGenerateReport("Usuários", reportData);
  }

  const generateAuditoriumsReport = () => {
    const reportData = `
      <table>
        <thead>
          <tr>
            <th>Nome do Auditório</th>
            <th>Capacidade</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Auditório Principal</td>
            <td>200</td>
          </tr>
          <tr>
            <td>Sala de Reuniões Alpha</td>
            <td>20</td>
          </tr>
        </tbody>
      </table>
    `;
    handleGenerateReport("Utilização de Auditórios", reportData);
  }

  return (
    <>
      <Helmet>
        <title>Relatórios - Agenda Interna</title>
        <meta name="description" content="Geração de relatórios e estatísticas da agenda interna." />
      </Helmet>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <h1 className="text-3xl font-bold mb-6 text-foreground">Relatórios</h1>

        {/* Filtros */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center">
              <Filter className="mr-2 h-5 w-5" />
              Filtros de Relatório
            </CardTitle>
            <CardDescription>Configure os filtros para personalizar seus relatórios</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-3">
              <div>
                <Label htmlFor="startDate">Data Inicial</Label>
                <Input
                  id="startDate"
                  type="date"
                  value={dateRange.startDate}
                  onChange={(e) => setDateRange(prev => ({ ...prev, startDate: e.target.value }))}
                />
              </div>
              <div>
                <Label htmlFor="endDate">Data Final</Label>
                <Input
                  id="endDate"
                  type="date"
                  value={dateRange.endDate}
                  onChange={(e) => setDateRange(prev => ({ ...prev, endDate: e.target.value }))}
                />
              </div>
              <div>
                <Label htmlFor="period">Período</Label>
                <select
                  id="period"
                  className="w-full h-10 px-3 py-2 text-sm border border-input bg-background rounded-md"
                  value={dateRange.period}
                  onChange={(e) => setDateRange(prev => ({ ...prev, period: e.target.value }))}
                >
                  <option value="all">Todo o período</option>
                  <option value="thisMonth">Este mês</option>
                  <option value="lastMonth">Mês passado</option>
                  <option value="thisYear">Este ano</option>
                  <option value="custom">Período personalizado</option>
                </select>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          <motion.div
            whileHover={{ scale: 1.05 }}
            transition={{ type: "spring", stiffness: 300 }}
          >
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <FileText className="mr-2 h-5 w-5 text-primary" /> Relatório de Eventos
                </CardTitle>
                <CardDescription>Gere um relatório detalhado de todos os eventos registrados.</CardDescription>
              </CardHeader>
              <CardContent className="flex justify-end">
                <Button onClick={generateEventsReport}>
                  <Download className="mr-2 h-4 w-4" /> Gerar Relatório
                </Button>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            whileHover={{ scale: 1.05 }}
            transition={{ type: "spring", stiffness: 300 }}
          >
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Users className="mr-2 h-5 w-5 text-primary" /> Relatório de Usuários
                </CardTitle>
                <CardDescription>Visualize o perfil de acesso e atividades dos usuários.</CardDescription>
              </CardHeader>
              <CardContent className="flex justify-end">
                <Button onClick={generateUsersReport}>
                  <Download className="mr-2 h-4 w-4" /> Gerar Relatório
                </Button>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            whileHover={{ scale: 1.05 }}
            transition={{ type: "spring", stiffness: 300 }}
          >
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Building className="mr-2 h-5 w-5 text-primary" /> Utilização de Auditórios
                </CardTitle>
                <CardDescription>Acompanhe a ocupação e disponibilidade dos auditórios.</CardDescription>
              </CardHeader>
              <CardContent className="flex justify-end">
                <Button onClick={generateAuditoriumsReport}>
                  <Download className="mr-2 h-4 w-4" /> Gerar Relatório
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="mt-8"
        >
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <TrendingUp className="mr-2 h-5 w-5 text-primary" /> Gráficos e Estatísticas
              </CardTitle>
              <CardDescription>Visão geral dos dados da agenda em formato gráfico.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-2 gap-8 h-[350px]">
                <div className="flex flex-col">
                  <h3 className="text-center font-semibold mb-2">Eventos por Mês</h3>
                  <EventsBarChart />
                </div>
                <div className="flex flex-col">
                  <h3 className="text-center font-semibold mb-2">Utilização de Auditórios</h3>
                  <AuditoriumPieChart />
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </motion.div>
    </>
  );
};

export default Reports;