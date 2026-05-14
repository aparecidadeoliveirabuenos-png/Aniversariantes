import { useEffect, useState, useCallback } from 'react';
import { supabase } from './lib/supabase';
import { Birthday, BirthdayStatus, NewBirthday } from './types';
import { BirthdayForm } from './components/BirthdayForm';
import { BirthdayList } from './components/BirthdayList';
import { Plus, Cake, Search, Filter } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from './lib/utils';

export default function App() {
  const [birthdays, setBirthdays] = useState<Birthday[]>([]);
  const [filteredBirthdays, setFilteredBirthdays] = useState<Birthday[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | BirthdayStatus>('all');

  const fetchBirthdays = useCallback(async () => {
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from('birthdays')
        .select('*')
        .order('birth_date', { ascending: true });

      if (error) throw error;
      setBirthdays(data || []);
    } catch (err) {
      console.error('Erro ao buscar aniversariantes:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBirthdays();
  }, [fetchBirthdays]);

  useEffect(() => {
    let result = birthdays;

    if (searchTerm) {
      result = result.filter(b => 
        b.name.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (statusFilter !== 'all') {
      result = result.filter(b => b.status === statusFilter);
    }

    setFilteredBirthdays(result);
  }, [birthdays, searchTerm, statusFilter]);

  const handleAddBirthday = async (newBirthday: NewBirthday) => {
    try {
      const { data, error } = await supabase
        .from('birthdays')
        .insert([newBirthday])
        .select();

      if (error) throw error;
      if (data) {
        setBirthdays(prev => [...prev, data[0]]);
      }
    } catch (err) {
      console.error('Erro ao adicionar aniversariante:', err);
    }
  };

  const handleDeleteBirthday = async (id: string) => {
    if (!confirm('Tem certeza que deseja excluir este registro?')) return;
    
    try {
      const { error } = await supabase
        .from('birthdays')
        .delete()
        .eq('id', id);

      if (error) throw error;
      setBirthdays(prev => prev.filter(b => b.id !== id));
    } catch (err) {
      console.error('Erro ao excluir aniversariante:', err);
    }
  };

  const handleUpdateStatus = async (id: string, status: BirthdayStatus) => {
    try {
      const { error } = await supabase
        .from('birthdays')
        .update({ status })
        .eq('id', id);

      if (error) throw error;
      setBirthdays(prev => prev.map(b => b.id === id ? { ...b, status } : b));
    } catch (err) {
      console.error('Erro ao atualizar status:', err);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F9FD] text-gray-900 font-sans selection:bg-indigo-100 selection:text-indigo-900">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md sticky top-0 z-30 border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center shadow-indigo-100 shadow-xl">
              <Cake className="text-white" size={26} />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-gray-900">Celebra</h1>
              <p className="text-[10px] font-bold text-indigo-500 uppercase tracking-widest leading-none">Gestão de Eventos</p>
            </div>
          </div>

          <button
            onClick={() => setIsFormOpen(true)}
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-2xl font-bold transition-all shadow-lg hover:shadow-indigo-200 flex items-center gap-2"
            id="open-modal-btn"
          >
            <Plus size={20} />
            <span className="hidden sm:inline">Novo Cadastro</span>
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Intro Section */}
        <section className="mb-12">
          <div className="max-w-2xl">
            <h2 className="text-4xl sm:text-5xl font-black text-gray-900 mb-4 leading-tight">
              Organize os aniversários da sua <span className="text-indigo-600">equipe</span>.
            </h2>
            <p className="text-lg text-gray-500 font-medium">
              Acompanhe os preparativos e nunca deixe uma data especial passar em branco.
            </p>
          </div>
        </section>

        {/* Filters and Search */}
        <div className="flex flex-col md:flex-row gap-4 mb-10 items-stretch md:items-center justify-between bg-white p-4 rounded-3xl shadow-sm border border-gray-100">
          <div className="relative flex-1 group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-indigo-500 transition-colors" size={20} />
            <input
              type="text"
              placeholder="Buscar por nome..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-4 py-3 bg-gray-50 rounded-2xl border-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all outline-none"
              id="search-input"
            />
          </div>
          
          <div className="flex items-center gap-2 overflow-x-auto pb-2 md:pb-0 scrollbar-hide">
            <div className="flex items-center gap-2 px-3 mr-2 border-r border-gray-100">
              <Filter size={18} className="text-gray-400" />
              <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Status</span>
            </div>
            
            {(['all', 'não iniciado', 'em andamento', 'concluido'] as const).map((filter) => (
              <button
                key={filter}
                onClick={() => setStatusFilter(filter)}
                className={cn(
                  "px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all uppercase tracking-wide border",
                  statusFilter === filter
                    ? "bg-gray-900 text-white border-gray-900 shadow-md"
                    : "bg-white text-gray-500 border-gray-200 hover:border-indigo-300"
                )}
                id={`filter-btn-${filter.replace(' ', '-')}`}
              >
                {filter === 'all' ? 'Todos' : filter}
              </button>
            ))}
          </div>
        </div>

        {/* Content List */}
        <AnimatePresence mode="wait">
          <motion.div
            key={statusFilter + searchTerm}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.2 }}
          >
            <BirthdayList 
              birthdays={filteredBirthdays} 
              onDelete={handleDeleteBirthday}
              onUpdateStatus={handleUpdateStatus}
              isLoading={isLoading}
            />
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Form Modal */}
      <BirthdayForm 
        isOpen={isFormOpen} 
        onClose={() => setIsFormOpen(false)} 
        onAdd={handleAddBirthday}
      />

      {/* Footer */}
      <footer className="py-12 text-center text-gray-400 text-sm font-medium">
        <p>&copy; 2024 Celebra App. Conectado ao Supabase.</p>
      </footer>
    </div>
  );
}
