import React, { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import CustomerForm from './components/CustomerForm';
import LiveProfileCard from './components/LiveProfileCard';
import DatasetPanel from './components/DatasetPanel';
import { T1B_INITIAL_RECORDS, calculateT1BAffinity } from './data/t1bDataset';

const STORAGE_KEY = 'marketing_ml_t1b_captured_v1';

const INITIAL_FORM = {
  Edad: 24,
  Producto_frecuente: '',
  Genero: '',
  Nivel_educativo: '',
  Tipo_cliente: '',
};

export default function App() {
  const [activeTab, setActiveTab] = useState('capture');
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [includeBase, setIncludeBase] = useState(true);
  const [lastSavedRecord, setLastSavedRecord] = useState(null);
  const [stampCount, setStampCount] = useState(0);

  const [newRecords, setNewRecords] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newRecords));
    } catch {
      // Ignore storage quota errors
    }
  }, [newRecords]);

  const affinity = useMemo(
    () => calculateT1BAffinity(formData, [...newRecords, ...T1B_INITIAL_RECORDS]),
    [formData, newRecords]
  );

  const handleSaveCustomer = () => {
    const record = {
      id: `new-${Date.now()}`,
      Edad: Number(formData.Edad),
      Producto_frecuente: formData.Producto_frecuente.trim(),
      Genero: formData.Genero,
      Nivel_educativo: formData.Nivel_educativo,
      Tipo_cliente: formData.Tipo_cliente,
      source: 'WEB',
      createdAt: new Date().toISOString(),
    };

    setNewRecords((prev) => [record, ...prev]);
    setLastSavedRecord(record);
    setStampCount((c) => c + 1);
    setFormData((prev) => ({
      ...INITIAL_FORM,
      Edad: prev.Edad,
    }));
  };

  const handleResetForm = () => {
    setFormData(INITIAL_FORM);
    setLastSavedRecord(null);
  };

  const handleDeleteRecord = (id) => {
    setNewRecords((prev) => prev.filter((r) => r.id !== id));
  };

  const handleClearNewRecords = () => {
    setNewRecords([]);
    setLastSavedRecord(null);
  };

  const totalDisplayCount = (includeBase ? T1B_INITIAL_RECORDS.length : 0) + newRecords.length;

  const navItems = [
    { id: 'capture', label: 'Registrar perfil' },
    { id: 'dataset', label: `Base de datos (${totalDisplayCount})` },
    { id: 'python', label: 'Código para Python' },
  ];

  return (
    <div className="studio-layout">
      <LiveProfileCard
        formData={formData}
        affinity={affinity}
        newRecordsCount={newRecords.length}
        totalWithBase={T1B_INITIAL_RECORDS.length + newRecords.length}
        stampCount={stampCount}
      />

      <main className="workbench-column">
        <header className="workbench-nav">
          <nav className="nav-links" aria-label="Vistas del proyecto">
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`nav-item-btn ${isActive ? 'is-active' : ''}`}
                  onClick={() => setActiveTab(item.id)}
                >
                  {isActive && (
                    <motion.span
                      layoutId="workbenchNavPill"
                      className="nav-active-pill"
                      transition={{ type: 'spring', stiffness: 440, damping: 34 }}
                    />
                  )}
                  {item.label}
                </button>
              );
            })}
          </nav>
        </header>

        <AnimatePresence mode="wait">
          {activeTab === 'capture' && (
            <motion.div
              key="view-capture"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.16 }}
            >
              <CustomerForm
                formData={formData}
                setFormData={setFormData}
                onSubmitRecord={handleSaveCustomer}
                onResetForm={handleResetForm}
                lastSavedRecord={lastSavedRecord}
                onOpenDataset={() => setActiveTab('dataset')}
              />
            </motion.div>
          )}

          {activeTab === 'dataset' && (
            <motion.div
              key="view-dataset"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.16 }}
            >
              <DatasetPanel
                newRecords={newRecords}
                baseRecords={T1B_INITIAL_RECORDS}
                includeBase={includeBase}
                setIncludeBase={setIncludeBase}
                onDeleteRecord={handleDeleteRecord}
                onClearNewRecords={handleClearNewRecords}
                onGoToCapture={() => setActiveTab('capture')}
              />
            </motion.div>
          )}

          {activeTab === 'python' && (
            <motion.div
              key="view-python"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.16 }}
            >
              <DatasetPanel
                newRecords={newRecords}
                baseRecords={T1B_INITIAL_RECORDS}
                includeBase={includeBase}
                setIncludeBase={setIncludeBase}
                onDeleteRecord={handleDeleteRecord}
                onClearNewRecords={handleClearNewRecords}
                onGoToCapture={() => setActiveTab('capture')}
                onlyPythonView
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
