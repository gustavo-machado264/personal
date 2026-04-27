import { useState, useEffect, useMemo } from 'react';
import { 
  Users, 
  UserPlus, 
  LayoutDashboard, 
  Search, 
  Download, 
  LogOut, 
  ChevronRight,
  TrendingUp,
  AlertCircle,
  CheckCircle2,
  Filter,
  MoreVertical,
  Trash2,
  Edit2,
  ArrowUpDown,
  Dumbbell,
  Activity
} from 'lucide-react';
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
  Cell 
} from 'recharts';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { motion, AnimatePresence } from 'motion/react';
import { supabase, type Student } from './lib/supabase';
import { cn } from './lib/utils';

// --- Components ---

const Card = ({ children, className, title, subtitle }: { children: React.ReactNode, className?: string, title?: string, subtitle?: string }) => (
  <div className={cn("bg-white border border-slate-200 rounded-lg overflow-hidden shadow-sm", className)}>
    {(title || subtitle) && (
      <div className="px-5 py-3 border-b border-slate-100 bg-slate-50/50">
        {title && <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-500">{title}</h3>}
        {subtitle && <p className="text-[10px] text-slate-400 mt-0.5">{subtitle}</p>}
      </div>
    )}
    <div className="p-5">
      {children}
    </div>
  </div>
);

const Button = ({ children, onClick, variant = 'primary', className, icon: Icon, disabled }: { children: React.ReactNode, onClick?: () => void, variant?: 'primary' | 'secondary' | 'danger' | 'ghost', className?: string, icon?: any, disabled?: boolean }) => {
  const variants = {
    primary: "bg-emerald-600 text-white hover:bg-emerald-700 shadow-sm shadow-emerald-200",
    secondary: "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50 hover:text-slate-900",
    danger: "bg-red-500 text-white hover:bg-red-600",
    ghost: "bg-transparent text-slate-500 hover:bg-slate-100 hover:text-slate-900"
  };

  return (
    <button 
      onClick={onClick} 
      disabled={disabled}
      className={cn(
        "flex items-center justify-center gap-2 px-3 py-1.5 rounded-md font-semibold transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed text-xs uppercase tracking-wide",
        variants[variant],
        className
      )}
    >
      {Icon && <Icon size={14} />}
      {children}
    </button>
  );
};

const Input = ({ label, placeholder, value, onChange, type = "text", className, error }: { label?: string, placeholder?: string, value: string, onChange: (val: string) => void, type?: string, className?: string, error?: string }) => (
  <div className={cn("flex flex-col gap-1 w-full", className)}>
    {label && <label className="text-[10px] font-bold uppercase tracking-widest text-slate-500 px-0.5">{label}</label>}
    <input 
      type={type}
      placeholder={placeholder}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={cn(
        "bg-slate-50 border border-slate-200 rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:bg-white transition-all font-medium placeholder:text-slate-400",
        error && "border-red-500",
      )}
    />
    {error && <span className="text-[10px] text-red-600 px-1">{error}</span>}
  </div>
);

// --- Main App ---

type View = 'dashboard' | 'list' | 'register';

export default function App() {
  const [currentView, setCurrentView] = useState<View>('dashboard');
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  // Fetch Data
  const fetchStudents = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('students')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setStudents(data || []);
    } catch (error) {
      console.error('Error fetching students:', error);
      // Fallback/Mock data for demonstration if DB not set up
      if (!process.env.SUPABASE_URL) {
        setStudents([
          { id: '1', name: 'Ana Silva', email: 'ana.silva@email.com', registration_number: '2023001', course: 'Engenharia', status: 'active', created_at: new Date().toISOString() },
          { id: '2', name: 'Bruno Santos', email: 'bruno.s@email.com', registration_number: '2023002', course: 'Medicina', status: 'active', created_at: new Date().toISOString() },
          { id: '3', name: 'Carla Oliveira', email: 'carla.o@email.com', registration_number: '2023003', course: 'Design', status: 'inactive', created_at: new Date().toISOString() },
          { id: '4', name: 'Diego Ferreira', email: 'diego.f@email.com', registration_number: '2023004', course: 'Engenharia', status: 'active', created_at: new Date().toISOString() },
          { id: '5', name: 'Elena Souza', email: 'elena.s@email.com', registration_number: '2023005', course: 'Direito', status: 'suspended', created_at: new Date().toISOString() },
        ]);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  const filteredStudents = useMemo(() => {
    return students.filter(s => 
      s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.registration_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.course.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [students, searchTerm]);

  // Handle Export
  const handleExport = () => {
    const headers = ['ID', 'Nome', 'Email', 'Matrícula', 'Curso', 'Status', 'Data Cadastro'];
    const csvContent = [
      headers.join(','),
      ...filteredStudents.map(s => [
        s.id,
        s.name,
        s.email,
        s.registration_number,
        s.course,
        s.status,
        format(new Date(s.created_at), 'yyyy-MM-dd')
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `alunos_export_${format(new Date(), 'yyyyMMdd_HHmm')}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="min-h-screen bg-[#F1F5F9] text-slate-900 flex font-sans selection:bg-emerald-100 selection:text-emerald-900">
      {/* Sidebar */}
      <aside className={cn(
        "bg-slate-900 text-white transition-all duration-300 flex flex-col border-r border-slate-800",
        isSidebarOpen ? "w-64" : "w-20"
      )}>
        <div className="p-6 pb-10 flex items-center gap-3">
          <div className="w-8 h-8 rounded bg-emerald-500 flex items-center justify-center text-slate-900">
            <Dumbbell size={18} strokeWidth={3} />
          </div>
          {isSidebarOpen && <h1 className="font-bold text-lg tracking-tight">FitPro Manager</h1>}
        </div>

        <nav className="flex-1 px-3 flex flex-col gap-1">
          {isSidebarOpen && <div className="px-3 mb-2 text-[10px] uppercase tracking-widest text-slate-500 font-bold">Gestão Fitness</div>}
          <NavItem 
            icon={LayoutDashboard} 
            label="Dashboard" 
            active={currentView === 'dashboard'} 
            collapsed={!isSidebarOpen}
            onClick={() => setCurrentView('dashboard')}
          />
          <NavItem 
            icon={Users} 
            label="Meus Alunos" 
            active={currentView === 'list'} 
            collapsed={!isSidebarOpen}
            onClick={() => setCurrentView('list')}
          />
          <NavItem 
            icon={UserPlus} 
            label="Novo Aluno" 
            active={currentView === 'register'} 
            collapsed={!isSidebarOpen}
            onClick={() => setCurrentView('register')}
          />
        </nav>

        <div className="p-4 border-t border-slate-800">
          <button 
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="w-full h-10 flex items-center justify-center gap-2 hover:bg-slate-800 rounded-md transition-colors text-slate-400"
          >
            <ChevronRight className={cn("transition-transform duration-300", isSidebarOpen && "rotate-180")} />
            {isSidebarOpen && <span className="text-[10px] uppercase tracking-widest font-bold">Recolher</span>}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        {/* Header */}
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6 shrink-0 shadow-sm z-10">
          <div className="flex flex-col">
            <h2 className="text-sm font-bold text-slate-900 border-l-2 border-emerald-500 pl-3 leading-none py-1 uppercase tracking-tight">
              {currentView === 'dashboard' && 'Visão Geral'}
              {currentView === 'list' && 'Gestão de Alunos'}
              {currentView === 'register' && 'Cadastrar Aluno'}
            </h2>
            <p className="text-[10px] uppercase tracking-wider text-slate-400 font-bold mt-1 pl-3">
              Sistema Interno • v2.4.1
            </p>
          </div>

          <div className="flex items-center gap-4">
            <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-[10px] font-bold text-slate-500 border border-slate-200">
              AD
            </div>
          </div>
        </header>

        {/* View Content */}
        <div className="flex-1 overflow-y-auto p-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentView}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              {currentView === 'dashboard' && <DashboardView students={students} />}
              {currentView === 'list' && (
                <ListView 
                  students={students} 
                  searchTerm={searchTerm} 
                  setSearchTerm={setSearchTerm} 
                  onExport={handleExport}
                  onRefresh={fetchStudents}
                  onNavigate={setCurrentView}
                />
              )}
              {currentView === 'register' && <RegisterView onBack={() => setCurrentView('list')} onRefresh={fetchStudents} />}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}

function NavItem({ icon: Icon, label, active, collapsed, onClick }: { icon: any, label: string, active: boolean, collapsed: boolean, onClick: () => void }) {
  return (
    <button 
      onClick={onClick}
      className={cn(
        "flex items-center gap-3 h-10 rounded-md transition-all px-3",
        active 
          ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" 
          : "text-slate-400 hover:text-slate-100 hover:bg-slate-800",
        collapsed && "justify-center px-0"
      )}
    >
      <Icon size={18} />
      {!collapsed && <span className="text-sm font-medium">{label}</span>}
    </button>
  );
}

// --- View: Dashboard ---

function DashboardView({ students }: { students: Student[] }) {
  const stats = useMemo(() => {
    const active = students.filter(s => s.status === 'active').length;
    const inactive = students.filter(s => s.status === 'inactive').length;
    const courses = students.reduce((acc, curr) => {
      acc[curr.course] = (acc[curr.course] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const courseData = Object.entries(courses).map(([name, value]) => ({ name, value }));
    const statusData = [
      { name: 'Ativo', value: active },
      { name: 'Inativo', value: inactive },
      { name: 'Suspenso', value: students.length - active - inactive }
    ];

    return { total: students.length, active, inactive, courseData, statusData };
  }, [students]);

  const COLORS = ['#10b981', '#059669', '#334155', '#94a3b8']; // Emerald & Slate tones

  return (
    <div className="flex flex-col gap-6">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <StatsCard label="Total Alunos" value={stats.total} icon={Users} />
        <StatsCard label="Alunos Ativos" value={stats.active} icon={CheckCircle2} color="text-emerald-600" />
        <StatsCard label="Alunos Inativos" value={stats.inactive} icon={AlertCircle} color="text-red-500" />
        <StatsCard label="Novas Matrículas" value={`+${Math.floor(stats.total / 10)}`} icon={TrendingUp} />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title="Distribuição por Objetivo">
          <div className="h-64 w-full mt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.courseData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 9, fontWeight: 600, fill: '#64748b' }} 
                />
                <YAxis 
                   axisLine={false} 
                   tickLine={false} 
                   tick={{ fontSize: 9, fontWeight: 600, fill: '#64748b' }} 
                />
                <Tooltip 
                  cursor={{ fill: '#f1f5f9' }}
                  contentStyle={{ border: '1px solid #e2e8f0', borderRadius: '6px', fontSize: '10px', fontWeight: 600 }}
                />
                <Bar dataKey="value" fill="#10b981" radius={[2, 2, 0, 0]} barSize={32} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card title="Status dos Planos">
          <div className="h-64 w-full mt-2 flex items-center justify-center relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={stats.statusData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {stats.statusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
               <span className="text-xl font-bold text-slate-900 leading-none">{stats.total}</span>
               <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-1">Alunos</span>
            </div>
          </div>
        </Card>
      </div>

      <Card title="Relatórios de Evolução">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 mt-2">
          <ReportLink title="Medidas Corporais" description="Evolução de peso e circunferências." />
          <ReportLink title="Cargas e Performance" description="Análise de força e progressão de treino." />
          <ReportLink title="Frequência Semanal" description="Controle de treinos realizados." />
        </div>
      </Card>
    </div>
  );
}

function StatsCard({ label, value, icon: Icon, color = "text-slate-900" }: { label: string, value: string | number, icon: any, color?: string }) {
  return (
    <Card className="hover:border-slate-300 transition-colors cursor-default">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-md bg-slate-50 flex items-center justify-center border border-slate-100">
          <Icon className={color} size={20} />
        </div>
        <div>
          <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider leading-none mb-1.5">{label}</p>
          <p className={cn("text-xl font-bold tracking-tight leading-none", color)}>{value}</p>
        </div>
      </div>
    </Card>
  );
}

function ReportLink({ title, description }: { title: string, description: string }) {
  return (
    <div className="p-3 border border-slate-100 rounded-md bg-slate-50/50 hover:bg-slate-100/80 transition-colors cursor-pointer group flex items-start gap-3">
      <div className="mt-0.5 p-1.5 rounded bg-white border border-slate-200 text-slate-400 group-hover:text-emerald-500 transition-colors">
        <ArrowUpDown size={12} />
      </div>
      <div>
        <h4 className="font-bold text-[12px] text-slate-700 leading-tight">{title}</h4>
        <p className="text-[10px] text-slate-400 leading-tight mt-1">{description}</p>
      </div>
    </div>
  );
}

// --- View: List ---

function ListView({ students, searchTerm, setSearchTerm, onExport, onRefresh, onNavigate }: { students: Student[], searchTerm: string, setSearchTerm: (s: string) => void, onExport: () => void, onRefresh: () => void, onNavigate: (view: View) => void }) {
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;

  // Filter logic
  const filtered = useMemo(() => {
    return students.filter(s => {
      const matchesSearch = s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          s.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          s.registration_number.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = statusFilter === 'all' ? true : s.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [students, searchTerm, statusFilter]);

  // Pagination logic
  const totalPages = Math.ceil(filtered.length / itemsPerPage);
  const paginatedItems = filtered.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  useEffect(() => {
    setCurrentPage(1); // Reset to page 1 on filter/search change
  }, [searchTerm, statusFilter]);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
          <input 
            type="text"
            placeholder="Pesquisar por nome, email ou ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-white border border-slate-200 rounded-md pl-9 pr-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/10 focus:border-emerald-500/50 transition-all placeholder:text-slate-400"
          />
        </div>

        <div className="flex gap-2 shrink-0">
          <div className="flex bg-white border border-slate-200 rounded-md p-1">
            {['all', 'active', 'inactive'].map((f) => (
              <button
                key={f}
                onClick={() => setStatusFilter(f)}
                className={cn(
                  "px-3 py-1 text-[10px] font-bold uppercase tracking-wider rounded transition-all",
                  statusFilter === f ? "bg-slate-900 text-emerald-400" : "text-slate-400 hover:text-slate-600"
                )}
              >
                {f === 'all' ? 'Todos' : f === 'active' ? 'Ativos' : 'Inativos'}
              </button>
            ))}
          </div>
          <Button variant="secondary" icon={Download} onClick={onExport}>Exportar</Button>
          <Button variant="primary" icon={UserPlus} onClick={() => onNavigate('register')}>Novo Aluno</Button>
        </div>
      </div>

      <div className="bg-white rounded-lg border border-slate-200 shadow-sm overflow-hidden flex flex-col">
        <div className="overflow-x-auto min-h-[400px]">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 sticky top-0 z-10">
                <th className="px-4 py-3 text-[10px] font-bold text-slate-500 uppercase tracking-wider">Aluno</th>
                <th className="px-4 py-3 text-[10px] font-bold text-slate-500 uppercase tracking-wider">Identificador</th>
                <th className="px-4 py-3 text-[10px] font-bold text-slate-500 uppercase tracking-wider">Objetivo</th>
                <th className="px-4 py-3 text-[10px] font-bold text-slate-500 uppercase tracking-wider text-center">Status</th>
                <th className="px-4 py-3 text-[10px] font-bold text-slate-500 uppercase tracking-wider">Cadastro</th>
                <th className="px-4 py-3 text-right"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paginatedItems.length > 0 ? (
                paginatedItems.map((student) => (
                  <tr key={student.id} className="hover:bg-slate-50 transition-colors group">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-7 h-7 rounded bg-slate-900 text-emerald-400 flex items-center justify-center text-[10px] font-bold shrink-0">
                          {student.name.substring(0, 2).toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-slate-900 truncate">{student.name}</p>
                          <p className="text-[10px] text-slate-400 font-medium truncate">{student.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-[11px] font-bold text-slate-500 font-mono">#{student.registration_number}</td>
                    <td className="px-4 py-3 text-xs font-semibold text-slate-600">{student.course}</td>
                    <td className="px-4 py-3 text-center">
                      <StatusBadge status={student.status} />
                    </td>
                    <td className="px-4 py-3 text-[10px] font-bold text-slate-400 uppercase">
                      {format(new Date(student.created_at), "dd MMM yyyy", { locale: ptBR })}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button className="p-1.5 hover:bg-slate-200 rounded-md transition-colors text-slate-400 hover:text-slate-700 opacity-0 group-hover:opacity-100">
                        <MoreVertical size={14} />
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="px-4 py-16 text-center text-slate-400">
                    <div className="flex flex-col items-center gap-2 opacity-30">
                      <Users size={40} />
                      <p className="text-[10px] font-bold uppercase tracking-widest">Nenhum registro encontrado</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        
        {/* Table Footer / Pagination */}
        <div className="bg-slate-50 border-t border-slate-200 px-4 py-3 flex items-center justify-between">
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">
            {filtered.length} Registros • Página {currentPage} de {totalPages || 1}
          </span>
          <div className="flex gap-1">
            <button 
              onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
              disabled={currentPage === 1}
              className="px-3 py-1 bg-white border border-slate-200 rounded text-[10px] font-bold text-slate-600 hover:bg-slate-100 disabled:opacity-30 disabled:cursor-not-allowed transition-colors uppercase tracking-tight"
            >
              Anterior
            </button>
            <button 
              onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
              disabled={currentPage === totalPages || totalPages === 0}
              className="px-3 py-1 bg-white border border-slate-200 rounded text-[10px] font-bold text-slate-600 hover:bg-slate-100 disabled:opacity-30 disabled:cursor-not-allowed transition-colors uppercase tracking-tight"
            >
              Próximo
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: Student['status'] }) {
  const styles = {
    active: "bg-emerald-100 text-emerald-700 border-emerald-200",
    inactive: "bg-slate-100 text-slate-600 border-slate-200",
    suspended: "bg-red-100 text-red-700 border-red-200"
  };

  const labels = {
    active: "ATIVO",
    inactive: "INATIVO",
    suspended: "SUSPENSO"
  };

  return (
    <span className={cn("px-2 py-0.5 rounded-full text-[9px] font-bold tracking-wider border", styles[status])}>
      {labels[status]}
    </span>
  );
}

// --- View: Register ---

function RegisterView({ onBack, onRefresh }: { onBack: () => void, onRefresh: () => void }) {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    registration_number: '',
    course: '',
    status: 'active' as Student['status']
  });
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    
    try {
      if (!process.env.SUPABASE_URL) {
        // Simulation mode
        await new Promise(r => setTimeout(r, 1000));
        console.log('Simulated save:', formData);
      } else {
        const { error } = await supabase
          .from('students')
          .insert([formData]);
        if (error) throw error;
      }

      setSuccess(true);
      onRefresh();
      setTimeout(() => {
        onBack();
      }, 2000);
    } catch (error) {
      console.error('Error saving student:', error);
      alert('Erro ao salvar aluno. Verifique a conexão com o Supabase.');
    } finally {
      setSubmitting(false);
    }
  };

  if (success) {
    return (
      <div className="max-w-md mx-auto mt-20 text-center animate-in fade-in slide-in-from-bottom-4 duration-500">
        <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-6 border border-emerald-200">
          <CheckCircle2 size={32} />
        </div>
        <h3 className="text-xl font-bold text-slate-900 mb-2">CADASTRO REALIZADO</h3>
        <p className="text-slate-400 text-xs font-bold uppercase tracking-widest">O registro foi processado com sucesso.</p>
        <div className="flex flex-col gap-4 mt-8">
          <p className="text-[9px] uppercase tracking-widest text-slate-400 animate-pulse font-bold">Redirecionando para o banco de dados...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      <Card title="NOVO ALUNO / ATLETA" subtitle="Insira as informações do novo cliente para acompanhamento">
        <form onSubmit={handleSubmit} className="flex flex-col gap-5 mt-2">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <Input 
              label="Nome Completo" 
              placeholder="Ex: Beatriz Oliveira Santos" 
              value={formData.name} 
              onChange={(val) => setFormData({...formData, name: val})}
              className="md:col-span-2"
            />
            <Input 
              label="E-mail de Contato" 
              type="email"
              placeholder="cliente@email.com" 
              value={formData.email} 
              onChange={(val) => setFormData({...formData, email: val})}
            />
            <Input 
              label="CPF ou ID" 
              placeholder="Ex: 028.455..." 
              value={formData.registration_number} 
              onChange={(val) => setFormData({...formData, registration_number: val})}
            />
            <div className="flex flex-col gap-1 w-full">
              <label className="text-[10px] font-bold uppercase tracking-widest text-slate-500 px-0.5">Objetivo Principal</label>
              <select 
                value={formData.course}
                onChange={(e) => setFormData({...formData, course: e.target.value})}
                className="bg-slate-50 border border-slate-200 rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/10 focus:border-emerald-500/50 appearance-none font-medium text-slate-700"
              >
                <option value="">Selecione o objetivo</option>
                <option value="Hipertrofia">Hipertrofia</option>
                <option value="Emagrecimento">Emagrecimento</option>
                <option value="Definição Muscular">Definição Muscular</option>
                <option value="Performance">Performance / Atleta</option>
                <option value="Saúde e Bem-estar">Saúde e Bem-estar</option>
                <option value="Reabilitação">Reabilitação</option>
              </select>
            </div>
            <div className="flex flex-col gap-1 w-full">
              <label className="text-[10px] font-bold uppercase tracking-widest text-slate-500 px-0.5">Status Administrativo</label>
              <div className="flex gap-2">
                {(['active', 'inactive', 'suspended'] as const).map((status) => (
                  <button
                    key={status}
                    type="button"
                    onClick={() => setFormData({...formData, status: status})}
                    className={cn(
                      "flex-1 py-1.5 text-[9px] uppercase tracking-wider font-bold rounded-md border transition-all",
                      formData.status === status 
                        ? "bg-slate-900 text-emerald-400 border-slate-900" 
                        : "bg-white text-slate-400 border-slate-200 hover:border-slate-300"
                    )}
                  >
                    {status === 'active' ? 'Ativo' : status === 'inactive' ? 'Inativo' : 'Suspenso'}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex gap-3 mt-4 justify-end">
            <Button variant="ghost" onClick={onBack}>Descartar</Button>
            <Button disabled={submitting || !formData.name || !formData.email} className="px-8">
              {submitting ? 'VALIDANDO...' : 'EXECUTAR CADASTRO'}
            </Button>
          </div>
        </form>
      </Card>

      <div className="mt-6 p-4 bg-slate-900 rounded-lg border border-slate-800 flex gap-4 items-center">
        <div className="w-10 h-10 bg-slate-800 rounded flex items-center justify-center shrink-0 text-emerald-500">
          <Edit2 size={20} />
        </div>
        <div>
          <h4 className="text-[11px] font-bold text-white uppercase tracking-wider">Integridade de Dados</h4>
          <p className="text-[10px] text-slate-400 leading-tight mt-0.5">Ao executar o cadastro, os dados serão sincronizados instantaneamente com o banco de dados Supabase em conformidade com as normas institucionais.</p>
        </div>
      </div>
    </div>
  );
}
