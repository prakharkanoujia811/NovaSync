import React from 'react';
import { X, AlertTriangle } from 'lucide-react';

const ConfirmationModal = ({ isOpen, title, message, onConfirm, onCancel }) => {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-300">
            <div
                className="glass-card w-full max-w-md p-6 shadow-2xl animate-in zoom-in-95 duration-300 bg-nova-card border border-nova-border"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="flex justify-between items-start mb-4">
                    <div className="p-3 rounded-xl bg-amber-500/10 text-amber-500 border border-amber-500/20">
                        <AlertTriangle size={24} />
                    </div>
                    <button
                        onClick={onCancel}
                        className="text-nova-text-muted hover:text-nova-text-main transition-colors p-1"
                    >
                        <X size={20} />
                    </button>
                </div>

                <div className="mb-8">
                    <h3 className="text-xl font-bold text-nova-text-main mb-2">{title || 'Confirm Action'}</h3>
                    <p className="text-nova-text-muted text-sm leading-relaxed">
                        {message || 'Are you sure you want to proceed? This action might be irreversible.'}
                    </p>
                </div>

                <div className="flex gap-3">
                    <button
                        onClick={onCancel}
                        className="flex-1 px-4 py-2.5 rounded-xl border border-nova-border text-nova-text-main hover:bg-nova-bg/50 transition-colors text-sm font-medium"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={onConfirm}
                        className="flex-1 px-4 py-2.5 rounded-xl bg-gradient-to-r from-red-500 to-rose-600 text-white hover:opacity-90 shadow-lg shadow-red-500/20 transition-all text-sm font-medium"
                    >
                        Delete
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ConfirmationModal;
