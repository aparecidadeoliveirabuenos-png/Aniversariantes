import React from 'react';
import { Birthday, BirthdayStatus } from '../types';
import { Trash2, Calendar, CheckCircle2, Circle, Clock } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { cn } from '../lib/utils';

interface BirthdayListProps {
  birthdays: Birthday[];
  onDelete: (id: string) => void;
  onUpdateStatus: (id: string, status: BirthdayStatus) => void;
  isLoading: boolean;
}

export const BirthdayList: React.FC<BirthdayListProps> = ({ 
  birthdays, 
  onDelete, 
  onUpdateStatus,
  isLoading 
}) => {
  
  const getStatusConfig = (status: BirthdayStatus) => {
    switch (status) {
      case 'concluido':
        return { 
          icon: <CheckCircle2 size={16} />, 
          color: 'text-green-600 bg-green-50 border-green-200',
          next: 'não iniciado' as BirthdayStatus
        };
      case 'em andamento':
        return { 
          icon: <Clock size={16} />, 
          color: 'text-amber-600 bg-amber-50 border-amber-200',
          next: 'concluido' as BirthdayStatus
        };
      default:
        return { 
          icon: <Circle size={16} />, 
          color: 'text-gray-600 bg-gray-50 border-gray-200',
          next: 'em andamento' as BirthdayStatus
        };
    }
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 space-y-4">
        <div className="w-12 h-12 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin"></div>
        <p className="text-gray-500 font-medium animate-pulse">Carregando celebrações...</p>
      </div>
    );
  }

  if (birthdays.length === 0) {
    return (
      <div className="text-center py-20 bg-gray-50 rounded-3xl border-2 border-dashed border-gray-200">
        <div className="bg-white w-20 h-20 rounded-full shadow-sm flex items-center justify-center mx-auto mb-4">
          <Calendar size={32} className="text-gray-300" />
        </div>
        <h3 className="text-xl font-semibold text-gray-700">Nenhum aniversariante encontrado</h3>
        <p className="text-gray-500 mt-2">Comece adicionando seu primeiro aniversariante!</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" id="birthday-grid">
      {birthdays.map((birthday) => {
        const config = getStatusConfig(birthday.status);
        const date = parseISO(birthday.birth_date);
        
        return (
          <div 
            key={birthday.id} 
            className="group bg-white rounded-3xl p-6 shadow-sm hover:shadow-xl transition-all border border-gray-100 relative overflow-hidden"
            id={`birthday-card-${birthday.id}`}
          >
            {/* Top row: Status Badge & Delete */}
            <div className="flex justify-between items-start mb-6">
              <button
                onClick={() => onUpdateStatus(birthday.id, config.next)}
                className={cn(
                  "flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold border transition-all uppercase tracking-wider",
                  config.color
                )}
                title="Clique para mudar o status"
                id={`status-badge-${birthday.id}`}
              >
                {config.icon}
                {birthday.status}
              </button>
              
              <button 
                onClick={() => onDelete(birthday.id)}
                className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"
                id={`delete-btn-${birthday.id}`}
              >
                <Trash2 size={18} />
              </button>
            </div>

            {/* Content */}
            <div className="space-y-4">
              <h3 className="text-2xl font-bold text-gray-900 leading-tight group-hover:text-indigo-600 transition-colors">
                {birthday.name}
              </h3>
              
              <div className="flex items-center gap-3 text-gray-500 bg-gray-50 p-3 rounded-2xl">
                <div className="p-2 bg-white rounded-lg shadow-sm">
                  <Calendar size={18} className="text-indigo-500" />
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] uppercase font-bold text-gray-400 tracking-widest leading-none mb-1">DATA</span>
                  <span className="text-sm font-semibold text-gray-700">
                    {format(date, "dd 'de' MMMM", { locale: ptBR })}
                  </span>
                </div>
              </div>
            </div>

            {/* Subtle background shape */}
            <div className="absolute -right-4 -bottom-4 w-24 h-24 bg-indigo-50/50 rounded-full blur-2xl group-hover:bg-indigo-100 transition-all"></div>
          </div>
        );
      })}
    </div>
  );
};
