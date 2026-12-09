import { useState, useCallback } from 'react';
import { ConfirmationContext } from './ConfirmationContext';
import ConfirmationModal from '../components/ConfirmationModal';

export const ConfirmationProvider = ({ children }) => {
    const [modalState, setModalState] = useState({
        isOpen: false,
        title: '',
        message: '',
        onConfirm: () => { },
        onCancel: () => { },
    });

    const confirm = useCallback(({ title, message }) => {
        return new Promise((resolve) => {
            setModalState({
                isOpen: true,
                title,
                message,
                onConfirm: () => {
                    setModalState((prev) => ({ ...prev, isOpen: false }));
                    resolve(true);
                },
                onCancel: () => {
                    setModalState((prev) => ({ ...prev, isOpen: false }));
                    resolve(false);
                },
            });
        });
    }, []);

    return (
        <ConfirmationContext.Provider value={confirm}>
            {children}
            <ConfirmationModal
                isOpen={modalState.isOpen}
                title={modalState.title}
                message={modalState.message}
                onConfirm={modalState.onConfirm}
                onCancel={modalState.onCancel}
            />
        </ConfirmationContext.Provider>
    );
};
