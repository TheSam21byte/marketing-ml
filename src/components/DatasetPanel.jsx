import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  formatNivelEducativo,
  generateCSVContent,
  generatePythonNotebookCode,
  tipoClienteToNumeric,
} from '../data/t1bDataset';

export default function DatasetPanel({
  newRecords,
  baseRecords,
  includeBase,
  setIncludeBase,
  onDeleteRecord,
  onClearNewRecords,
  onGoToCapture,
  onlyPythonView = false,
}) {
  const [filterType, setFilterType] = useState('all');
  const [copiedPython, setCopiedPython] = useState(false);

  const combinedRecords = useMemo(() => {
    return includeBase ? [...newRecords, ...baseRecords] : [...newRecords];
  }, [newRecords, baseRecords, includeBase]);

  const filteredRecords = useMemo(() => {
    if (filterType === 'new') return combinedRecords.filter((r) => r.source !== 'T1B');
    if (filterType === 'Estudio') return combinedRecords.filter((r) => r.Tipo_cliente === 'Estudio');
    if (filterType === 'Diversión') return combinedRecords.filter((r) => r.Tipo_cliente === 'Diversión');
    return combinedRecords;
  }, [combinedRecords, filterType]);

  const stats = useMemo(() => {
    const total = combinedRecords.length;
    if (!total) {
      return {
        total: 0,
        avgAge: '—',
        ageSpan: 'Sin datos',
        estudioPct: 0,
        topProduct: '—',
        topProductCount: 0,
      };
    }

    const ages = combinedRecords.map((r) => Number(r.Edad));
    const avgAge = (ages.reduce((a, b) => a + b, 0) / total).toFixed(1);
    const minAge = Math.min(...ages);
    const maxAge = Math.max(...ages);

    const estudioCount = combinedRecords.filter((r) => r.Tipo_cliente === 'Estudio').length;
    const estudioPct = Math.round((estudioCount / total) * 100);

    const counts = {};
    combinedRecords.forEach((r) => {
      counts[r.Producto_frecuente] = (counts[r.Producto_frecuente] || 0) + 1;
    });
    const sortedProducts = Object.entries(counts).sort((a, b) => b[1] - a[1]);

    return {
      total,
      avgAge: `${avgAge} años`,
      ageSpan: `De ${minAge} a ${maxAge} años`,
      estudioPct,
      topProduct: sortedProducts[0]?.[0] || '—',
      topProductCount: sortedProducts[0]?.[1] || 0,
    };
  }, [combinedRecords]);

  const pythonCode = useMemo(() => generatePythonNotebookCode(combinedRecords), [combinedRecords]);

  const handleCopyPython = async () => {
    try {
      await navigator.clipboard.writeText(pythonCode);
      setCopiedPython(true);
      setTimeout(() => setCopiedPython(false), 2200);
    } catch {
      setCopiedPython(false);
    }
  };

  const downloadFile = (content, filename, mimeType) => {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadCSV = (numericTarget = true) => {
    const csv = generateCSVContent(combinedRecords, numericTarget);
    downloadFile(
      csv,
      numericTarget ? 'muestra_t1b_codificada.csv' : 'muestra_t1b_etiquetas.csv',
      'text/csv;charset=utf-8;'
    );
  };

  const handleDownloadJSON = () => {
    const clean = combinedRecords.map(
      ({ Edad, Producto_frecuente, Genero, Nivel_educativo, Tipo_cliente }) => ({
        Edad,
        Producto_frecuente,
        Genero,
        Nivel_educativo,
        Tipo_cliente,
        Tipo_cliente_codigo: tipoClienteToNumeric(Tipo_cliente),
      })
    );
    downloadFile(JSON.stringify(clean, null, 2), 'muestra_t1b.json', 'application/json');
  };

  if (onlyPythonView) {
    return (
      <div>
        <div className="question-top" style={{ marginBottom: '1rem' }}>
          <div>
            <h2 className="question-label" style={{ fontSize: '1.4rem' }}>
              Diccionario para el notebook T1B
            </h2>
            <p className="question-hint" style={{ marginTop: '0.3rem' }}>
              Reemplaza el bloque <code style={{ fontFamily: 'var(--font-code)' }}>data = &#123;...&#125;</code> en la primera celda de tu archivo Jupyter o Colab.
            </p>
          </div>

          <button
            type="button"
            className="primary-wine-btn"
            onClick={handleCopyPython}
            disabled={!combinedRecords.length}
          >
            {copiedPython ? 'Diccionario copiado' : 'Copiar diccionario Python'}
          </button>
        </div>

        <label className="checkbox-row">
          <input
            type="checkbox"
            checked={includeBase}
            onChange={(e) => setIncludeBase(e.target.checked)}
          />
          Combinar con los 20 casos originales de T1B.ipynb ({combinedRecords.length} filas)
        </label>

        <pre className="python-block">{pythonCode}</pre>
      </div>
    );
  }

  return (
    <div>
      <div className="metrics-strip">
        <div className="metric-cell">
          <div className="metric-caption">Tamaño de muestra</div>
          <div className="metric-number">{stats.total}</div>
          <div className="metric-note">{newRecords.length} añadidos aquí</div>
        </div>

        <div className="metric-cell">
          <div className="metric-caption">Edad media</div>
          <div className="metric-number">{stats.avgAge}</div>
          <div className="metric-note">{stats.ageSpan}</div>
        </div>

        <div className="metric-cell">
          <div className="metric-caption">Perfil Estudio</div>
          <div className="metric-number">{stats.estudioPct}%</div>
          <div className="metric-note">{100 - stats.estudioPct}% Diversión</div>
        </div>

        <div className="metric-cell">
          <div className="metric-caption">Compra más repetida</div>
          <div className="metric-number" style={{ fontSize: '1.4rem' }}>
            {stats.topProduct}
          </div>
          <div className="metric-note">{stats.topProductCount} menciones</div>
        </div>
      </div>

      <div className="table-toolbar">
        <div className="filter-bar">
          {[
            { id: 'all', label: `Todos (${combinedRecords.length})` },
            { id: 'new', label: `Nuevos (${newRecords.length})` },
            { id: 'Estudio', label: 'Estudio' },
            { id: 'Diversión', label: 'Diversión' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              className={`filter-tab ${filterType === item.id ? 'is-active' : ''}`}
              onClick={() => setFilterType(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="export-actions">
          <button
            type="button"
            className="outline-action-btn"
            onClick={() => handleDownloadCSV(true)}
            disabled={!combinedRecords.length}
          >
            Descargar CSV (1 y 0)
          </button>
          <button
            type="button"
            className="outline-action-btn"
            onClick={() => handleDownloadCSV(false)}
            disabled={!combinedRecords.length}
          >
            Descargar CSV (texto)
          </button>
          <button
            type="button"
            className="outline-action-btn"
            onClick={handleDownloadJSON}
            disabled={!combinedRecords.length}
          >
            Descargar JSON
          </button>
          {newRecords.length > 0 && (
            <button
              type="button"
              className="quiet-text-btn"
              onClick={onClearNewRecords}
            >
              Borrar nuevos
            </button>
          )}
        </div>
      </div>

      <label className="checkbox-row">
        <input
          type="checkbox"
          checked={includeBase}
          onChange={(e) => setIncludeBase(e.target.checked)}
        />
        Incluir los 20 registros originales de T1B.ipynb en la vista y en las descargas
      </label>

      <div className="records-table-wrap">
        <table className="records-table">
          <thead>
            <tr>
              <th>Fila</th>
              <th>Origen</th>
              <th>Edad</th>
              <th>Producto frecuente</th>
              <th>Género</th>
              <th>Nivel educativo</th>
              <th>Tipo de cliente</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            <AnimatePresence initial={false}>
              {filteredRecords.length === 0 ? (
                <tr>
                  <td colSpan={8} style={{ padding: '2.5rem 0.75rem', color: 'var(--stone-grey)' }}>
                    Todavía no hay registros en esta vista.{' '}
                    <button type="button" className="quiet-text-btn" onClick={onGoToCapture}>
                      Registrar un nuevo perfil
                    </button>
                  </td>
                </tr>
              ) : (
                filteredRecords.map((row, idx) => {
                  const isNew = row.source !== 'T1B';
                  return (
                    <motion.tr
                      key={row.id}
                      initial={isNew ? { opacity: 0, backgroundColor: 'rgba(143, 27, 46, 0.22)' } : false}
                      animate={{ opacity: 1, backgroundColor: 'rgba(0, 0, 0, 0)' }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.25 }}
                    >
                      <td style={{ color: 'var(--ash-muted)' }}>{idx + 1}</td>
                      <td>
                        <span className={`origin-tag ${isNew ? 'is-new' : ''}`}>
                          {isNew ? 'Nuevo' : 'Base T1B'}
                        </span>
                      </td>
                      <td>{row.Edad} años</td>
                      <td style={{ fontWeight: 500 }}>{row.Producto_frecuente}</td>
                      <td>{row.Genero}</td>
                      <td>{formatNivelEducativo(row.Nivel_educativo)}</td>
                      <td>
                        <span
                          className={`segment-pill ${
                            row.Tipo_cliente === 'Estudio' ? 'is-study' : 'is-leisure'
                          }`}
                        >
                          {row.Tipo_cliente} ({tipoClienteToNumeric(row.Tipo_cliente)})
                        </span>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        {isNew && (
                          <button
                            type="button"
                            className="row-delete-btn"
                            onClick={() => onDeleteRecord(row.id)}
                          >
                            Eliminar
                          </button>
                        )}
                      </td>
                    </motion.tr>
                  );
                })
              )}
            </AnimatePresence>
          </tbody>
        </table>
      </div>
    </div>
  );
}
