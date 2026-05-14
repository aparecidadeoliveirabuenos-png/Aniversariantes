import React, { useState } from 'react';
import { BirthdayStatus, NewBirthday } from '../types';
import { Plus, X } from 'lucide-react';
import { cn } from '../lib/utils';

interface BirthdayFormProps {
  onAdd: (birthday: NewBirthday) => void;
  isOpen: boolean;
  onClose: () => void;
}

export const BirthdayForm: React.FC<BirthdayFormProps> = ({ onAdd, isOpen, onClose }) => {
  const [name, setName] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [status, setStatus] = useState<BirthdayStatus>('não iniciado');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !birthDate) return;

    onAdd({
      name,
      birth_date: birthDate,
      status,
    });

    setName('');
    setBirthDate('');
    setStatus('não iniciado');
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div 
        className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-200"
        id="birthday-form-container"
      >
        <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50">
          <h2 className="text-xl font-semibold text-gray-800">Novo Aniversariante</h2>
          <button 
            onClick={onClose}
            className="p-2 hover:bg-gray-200 rounded-full transition-colors"
            id="close-form-btn"
          >
            <X size={20} className="text-gray-500" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Nome</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
              placeholder="Ex: João Silva"
              id="input-name"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Data de Nascimento</label>
            <input
              type="date"
              required
              value={birthDate}
              onChange={(e) => setBirthDate(e.target.value)}
              className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
              id="input-date"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Status do Preparativo</label>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              {(['não iniciado', 'em andamento', 'concluido'] as BirthdayStatus[]).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setStatus(s)}
                  className={cn(
                    "px-3 py-2 rounded-lg text-xs font-medium border transition-all capitalize",
                    status === s 
                      ? "bg-indigo-600 border-indigo-600 text-white shadow-md" 
                      : "bg-white border-gray-200 text-gray-600 hover:border-indigo-300"
                  )}
                  id={`status-btn-${s.replace(' ', '-')}`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div className="pt-4">
            <button
              type="submit"
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 rounded-xl transition-all shadow-lg hover:shadow-indigo-200 flex items-center justify-center gap-2"
              id="submit-form-btn"
            >
              <Plus size={20} />
              Adicionar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
