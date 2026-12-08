import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  PRODUCTOS_FRECUENTES,
  GENEROS,
  NIVELES_EDUCATIVOS,
  TIPOS_CLIENTE,
} from '../data/t1bDataset';

const RULER_AGES = [18, 22, 26, 30, 35, 40, 50, 60];

export default function CustomerForm({
  formData,
  setFormData,
  onSubmitRecord,
  onResetForm,
  lastSavedRecord,
  onOpenDataset,
}) {
  const [isCustomProduct, setIsCustomProduct] = useState(false);
  const [customProductText, setCustomProductText] = useState('');
  const [missingMessage, setMissingMessage] = useState('');

  const updateField = (field, value) => {
    if (missingMessage) setMissingMessage('');
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const clampAge = (val) => {
    const parsed = Number(val);
    if (!parsed || Number.isNaN(parsed)) return 18;
    return Math.max(12, Math.min(99, parsed));
  };

  const sliderMin = 15;
  const sliderMax = 65;
  const numericAge = Number(formData.Edad) || 24;
  const sliderClamped = Math.max(sliderMin, Math.min(sliderMax, numericAge));
  const fillPct = `${((sliderClamped - sliderMin) / (sliderMax - sliderMin)) * 100}%`;

  const handleSubmit = (e) => {
    e.preventDefault();

    const missing = [];
    const ageNum = Number(formData.Edad);
    if (!ageNum || ageNum < 12 || ageNum > 99) missing.push('una edad entre 12 y 99 años');
    if (!formData.Producto_frecuente || !formData.Producto_frecuente.trim()) {
      missing.push('el producto frecuente');
    }
    if (!formData.Genero) missing.push('el género');
    if (!formData.Nivel_educativo) missing.push('el nivel educativo');
    if (!formData.Tipo_cliente) missing.push('el tipo de cliente');

    if (missing.length > 0) {
      const formattedList =
        missing.length === 1
          ? missing[0]
          : `${missing.slice(0, -1).join(', ')} y ${missing[missing.length - 1]}`;
      setMissingMessage(`Para guardar el perfil falta completar ${formattedList}.`);
      return;
    }

    onSubmitRecord();
    setIsCustomProduct(false);
    setCustomProductText('');
  };

  const handleClear = () => {
    setMissingMessage('');
    setIsCustomProduct(false);
    setCustomProductText('');
    onResetForm();
  };

  const slideSpring = { type: 'spring', stiffness: 430, damping: 34 };

  return (
    <form className="survey-form" onSubmit={handleSubmit} noValidate>
      <AnimatePresence>
        {lastSavedRecord && !missingMessage && (
          <motion.div
            className="feedback-notice"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
          >
            <span>
              <strong>Perfil guardado en la muestra:</strong> {lastSavedRecord.Edad} años,{' '}
              {lastSavedRecord.Producto_frecuente}, {lastSavedRecord.Genero},{' '}
              {lastSavedRecord.Tipo_cliente}.
            </span>
            <button type="button" className="quiet-text-btn" onClick={onOpenDataset}>
              Ver en la base de datos
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {missingMessage && (
          <motion.div
            className="feedback-notice is-error"
            role="alert"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
          >
            <span>{missingMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 1. Edad */}
      <section className="question-block">
        <div className="question-top">
          <label className="question-label" htmlFor="edad-input">
            Edad
          </label>
          <span className="question-hint">Rango observado en T1B: 19 a 40 años</span>
        </div>

        <div className="age-workbench">
          <div className="age-readout-bar">
            <div className="age-figure-group" aria-live="polite">
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span
                  key={formData.Edad || 'empty'}
                  className="age-figure"
                  initial={{ y: 10, opacity: 0.35 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: -10, opacity: 0 }}
                  transition={{ duration: 0.14 }}
                >
                  {formData.Edad || '—'}
                </motion.span>
              </AnimatePresence>
              <span className="age-figure-unit">años</span>
            </div>

            <div className="age-adjusters">
              <button
                type="button"
                className="step-square-btn"
                onClick={() => updateField('Edad', clampAge(numericAge - 1))}
                aria-label="Restar un año"
              >
                −
              </button>
              <input
                id="edad-input"
                type="number"
                min="12"
                max="99"
                className="age-number-field"
                value={formData.Edad}
                onChange={(e) =>
                  updateField('Edad', e.target.value === '' ? '' : Number(e.target.value))
                }
                onBlur={() => updateField('Edad', clampAge(formData.Edad))}
              />
              <button
                type="button"
                className="step-square-btn"
                onClick={() => updateField('Edad', clampAge(numericAge + 1))}
                aria-label="Sumar un año"
              >
                +
              </button>
            </div>
          </div>

          <div className="ruler-slider-wrap">
            <input
              type="range"
              min={sliderMin}
              max={sliderMax}
              value={sliderClamped}
              style={{ '--fill-pct': fillPct }}
              className="tactile-range"
              onChange={(e) => updateField('Edad', Number(e.target.value))}
              aria-label="Deslizador de edad"
            />
            <div className="ruler-ticks">
              {RULER_AGES.map((mark) => (
                <button
                  key={mark}
                  type="button"
                  className={`ruler-tick-btn ${numericAge === mark ? 'is-current' : ''}`}
                  onClick={() => updateField('Edad', mark)}
                >
                  {mark}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 2. Producto frecuente */}
      <section className="question-block">
        <div className="question-top">
          <h2 className="question-label">Producto frecuente</h2>
          <span className="question-hint">Compra más habitual del encuestado</span>
        </div>

        <div className="product-tiles" role="radiogroup" aria-label="Producto frecuente">
          {PRODUCTOS_FRECUENTES.map((prod) => {
            const isSelected = !isCustomProduct && formData.Producto_frecuente === prod.value;
            return (
              <button
                key={prod.value}
                type="button"
                role="radio"
                aria-checked={isSelected}
                className={`product-tile ${isSelected ? 'is-selected' : ''}`}
                onClick={() => {
                  setIsCustomProduct(false);
                  updateField('Producto_frecuente', prod.value);
                }}
              >
                {isSelected && (
                  <motion.span
                    layoutId="activeProductFill"
                    className="tile-active-fill"
                    transition={slideSpring}
                  />
                )}
                <span className="tile-name">{prod.label}</span>
                <span className="tile-note">{prod.note}</span>
              </button>
            );
          })}

          <button
            type="button"
            role="radio"
            aria-checked={isCustomProduct}
            className={`product-tile ${isCustomProduct ? 'is-selected' : ''}`}
            onClick={() => {
              setIsCustomProduct(true);
              updateField('Producto_frecuente', customProductText);
            }}
          >
            {isCustomProduct && (
              <motion.span
                layoutId="activeProductFill"
                className="tile-active-fill"
                transition={slideSpring}
              />
            )}
            <span className="tile-name">Otro</span>
            <span className="tile-note">Escribir categoría</span>
          </button>
        </div>

        <AnimatePresence>
          {isCustomProduct && (
            <motion.div
              className="custom-product-box"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2 }}
            >
              <input
                type="text"
                className="clean-text-input"
                placeholder="Especifica el producto frecuente"
                value={customProductText}
                onChange={(e) => {
                  setCustomProductText(e.target.value);
                  updateField('Producto_frecuente', e.target.value);
                }}
                autoFocus
              />
            </motion.div>
          )}
        </AnimatePresence>
      </section>

      {/* 3. Género y 4. Nivel educativo */}
      <div className="demographics-row">
        <section>
          <div className="question-top">
            <h2 className="question-label">Género</h2>
          </div>

          <div className="segmented-group" role="radiogroup" aria-label="Género">
            {GENEROS.map((gen) => {
              const isSelected = formData.Genero === gen.value;
              return (
                <button
                  key={gen.value}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  className={`segment-option ${isSelected ? 'is-selected' : ''}`}
                  onClick={() => updateField('Genero', gen.value)}
                >
                  {isSelected && (
                    <motion.span
                      layoutId="activeGeneroFill"
                      className="tile-active-fill"
                      transition={slideSpring}
                    />
                  )}
                  <span className="segment-option-label">{gen.label}</span>
                </button>
              );
            })}
          </div>
        </section>

        <section>
          <div className="question-top">
            <h2 className="question-label">Nivel educativo</h2>
          </div>

          <div className="segmented-group" role="radiogroup" aria-label="Nivel educativo">
            {NIVELES_EDUCATIVOS.map((niv) => {
              const isSelected = formData.Nivel_educativo === niv.value;
              return (
                <button
                  key={niv.value}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  className={`segment-option ${isSelected ? 'is-selected' : ''}`}
                  onClick={() => updateField('Nivel_educativo', niv.value)}
                >
                  {isSelected && (
                    <motion.span
                      layoutId="activeEducacionFill"
                      className="tile-active-fill"
                      transition={slideSpring}
                    />
                  )}
                  <span className="segment-option-label">{niv.label}</span>
                  <span className="segment-option-meta">{niv.note}</span>
                </button>
              );
            })}
          </div>
        </section>
      </div>

      {/* 5. Tipo de cliente */}
      <section className="question-block">
        <div className="question-top">
          <h2 className="question-label">Tipo de cliente</h2>
          <span className="question-hint">Variable objetivo de clasificación</span>
        </div>

        <div className="segment-choice-pair" role="radiogroup" aria-label="Tipo de cliente">
          {TIPOS_CLIENTE.map((tipo) => {
            const isSelected = formData.Tipo_cliente === tipo.value;
            return (
              <button
                key={tipo.value}
                type="button"
                role="radio"
                aria-checked={isSelected}
                className={`client-class-btn ${isSelected ? 'is-selected' : ''}`}
                onClick={() => updateField('Tipo_cliente', tipo.value)}
              >
                {isSelected && (
                  <motion.span
                    layoutId="activeTipoClienteFill"
                    className="tile-active-fill"
                    transition={slideSpring}
                  />
                )}
                <div className="client-class-top">
                  <span className="client-class-name">{tipo.label}</span>
                  <span className="client-class-code">{tipo.codeLabel}</span>
                </div>
                <p className="client-class-desc">{tipo.description}</p>
              </button>
            );
          })}
        </div>
      </section>

      <div className="submit-bar">
        <button type="submit" className="primary-wine-btn">
          Guardar perfil
        </button>

        <button type="button" className="quiet-text-btn" onClick={handleClear}>
          Vaciar campos
        </button>
      </div>
    </form>
  );
}
