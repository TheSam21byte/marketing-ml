import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { formatNivelEducativo } from '../data/t1bDataset';

export default function LiveProfileCard({
  formData,
  affinity,
  newRecordsCount,
  totalWithBase,
  stampCount,
}) {
  const rows = [
    { key: 'Edad', label: 'Edad', value: formData.Edad ? `${formData.Edad} años` : null },
    { key: 'Producto_frecuente', label: 'Producto frecuente', value: formData.Producto_frecuente || null },
    { key: 'Genero', label: 'Género', value: formData.Genero || null },
    {
      key: 'Nivel_educativo',
      label: 'Nivel educativo',
      value: formData.Nivel_educativo ? formatNivelEducativo(formData.Nivel_educativo) : null,
    },
    {
      key: 'Tipo_cliente',
      label: 'Tipo de cliente',
      value: formData.Tipo_cliente || null,
    },
  ];

  const filledCount = rows.filter((r) => Boolean(r.value)).length;
  const hasAnyPredictor = Boolean(
    formData.Producto_frecuente || formData.Genero || formData.Nivel_educativo
  );

  return (
    <aside className="wine-poster-column">
      <div className="poster-intro">
        <h1>Perfiles de consumo</h1>
        <p className="poster-lead">
          Levantamiento de datos para el modelo de clasificación T1B según hábitos de compra, formación y edad.
        </p>
      </div>

      <motion.div
        key={stampCount}
        className="dossier-sheet"
        initial={stampCount > 0 ? { scale: 0.97, y: 4 } : false}
        animate={{ scale: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 420, damping: 28 }}
      >
        <div className="dossier-head">
          <span className="dossier-title">Ficha en curso</span>
          <span className="dossier-counter">{filledCount} de 5 campos</span>
        </div>

        <ul className="dossier-list">
          {rows.map((item) => (
            <li key={item.key} className="dossier-row">
              <span className="dossier-field-name">{item.label}</span>
              <div className="dossier-value-slot">
                <AnimatePresence mode="popLayout" initial={false}>
                  {item.value ? (
                    <motion.span
                      key={item.value}
                      className="dossier-field-val"
                      initial={{ y: 13, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      exit={{ y: -13, opacity: 0 }}
                      transition={{ type: 'spring', stiffness: 460, damping: 32 }}
                    >
                      {item.value}
                    </motion.span>
                  ) : (
                    <motion.span
                      key="empty"
                      className="dossier-field-empty"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                    >
                      Pendiente
                    </motion.span>
                  )}
                </AnimatePresence>
              </div>
            </li>
          ))}
        </ul>

        {hasAnyPredictor && (
          <div className="dossier-affinity">
            <div className="affinity-caption">
              <span>Tendencia en muestra base</span>
              <span>
                {affinity.estudioProb >= 50
                  ? `${affinity.estudioProb}% Estudio`
                  : `${affinity.diversionProb}% Diversión`}
              </span>
            </div>
            <div className="affinity-track">
              <motion.div
                className="affinity-fill"
                initial={false}
                animate={{ width: `${affinity.estudioProb}%` }}
                transition={{ type: 'spring', stiffness: 260, damping: 30 }}
              />
            </div>
          </div>
        )}
      </motion.div>

      <div className="poster-footer">
        <span>Muestra acumulada</span>
        <span>
          {newRecordsCount} nuevos ({totalWithBase} en total)
        </span>
      </div>
    </aside>
  );
}
