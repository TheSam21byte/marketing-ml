// Datos originales de la primera celda del notebook T1B.ipynb
export const T1B_INITIAL_RECORDS = [
  { id: 't1b-1', Edad: 21, Producto_frecuente: 'Libros', Genero: 'Masculino', Nivel_educativo: 'Universitario', Tipo_cliente: 'Estudio', source: 'T1B' },
  { id: 't1b-2', Edad: 25, Producto_frecuente: 'Cursos online', Genero: 'Femenino', Nivel_educativo: 'Universitario', Tipo_cliente: 'Estudio', source: 'T1B' },
  { id: 't1b-3', Edad: 30, Producto_frecuente: 'Laptop', Genero: 'Masculino', Nivel_educativo: 'Tecnico', Tipo_cliente: 'Estudio', source: 'T1B' },
  { id: 't1b-4', Edad: 19, Producto_frecuente: 'Videojuegos', Genero: 'Masculino', Nivel_educativo: 'Secundaria', Tipo_cliente: 'Diversión', source: 'T1B' },
  { id: 't1b-5', Edad: 22, Producto_frecuente: 'Ropa', Genero: 'Femenino', Nivel_educativo: 'Universitario', Tipo_cliente: 'Diversión', source: 'T1B' },
  { id: 't1b-6', Edad: 28, Producto_frecuente: 'Libros', Genero: 'Femenino', Nivel_educativo: 'Tecnico', Tipo_cliente: 'Estudio', source: 'T1B' },
  { id: 't1b-7', Edad: 35, Producto_frecuente: 'Conciertos', Genero: 'Masculino', Nivel_educativo: 'Secundaria', Tipo_cliente: 'Diversión', source: 'T1B' },
  { id: 't1b-8', Edad: 40, Producto_frecuente: 'Tablet', Genero: 'Masculino', Nivel_educativo: 'Universitario', Tipo_cliente: 'Estudio', source: 'T1B' },
  { id: 't1b-9', Edad: 23, Producto_frecuente: 'Cursos online', Genero: 'Femenino', Nivel_educativo: 'Universitario', Tipo_cliente: 'Estudio', source: 'T1B' },
  { id: 't1b-10', Edad: 27, Producto_frecuente: 'Videojuegos', Genero: 'Masculino', Nivel_educativo: 'Secundaria', Tipo_cliente: 'Diversión', source: 'T1B' },
  { id: 't1b-11', Edad: 20, Producto_frecuente: 'Libros', Genero: 'Femenino', Nivel_educativo: 'Tecnico', Tipo_cliente: 'Estudio', source: 'T1B' },
  { id: 't1b-12', Edad: 32, Producto_frecuente: 'Ropa', Genero: 'Masculino', Nivel_educativo: 'Universitario', Tipo_cliente: 'Diversión', source: 'T1B' },
  { id: 't1b-13', Edad: 29, Producto_frecuente: 'Laptop', Genero: 'Masculino', Nivel_educativo: 'Tecnico', Tipo_cliente: 'Estudio', source: 'T1B' },
  { id: 't1b-14', Edad: 24, Producto_frecuente: 'Viajes', Genero: 'Femenino', Nivel_educativo: 'Universitario', Tipo_cliente: 'Diversión', source: 'T1B' },
  { id: 't1b-15', Edad: 26, Producto_frecuente: 'Conciertos', Genero: 'Masculino', Nivel_educativo: 'Secundaria', Tipo_cliente: 'Diversión', source: 'T1B' },
  { id: 't1b-16', Edad: 38, Producto_frecuente: 'Libros', Genero: 'Femenino', Nivel_educativo: 'Universitario', Tipo_cliente: 'Estudio', source: 'T1B' },
  { id: 't1b-17', Edad: 33, Producto_frecuente: 'Cursos online', Genero: 'Femenino', Nivel_educativo: 'Universitario', Tipo_cliente: 'Estudio', source: 'T1B' },
  { id: 't1b-18', Edad: 22, Producto_frecuente: 'Ropa', Genero: 'Masculino', Nivel_educativo: 'Secundaria', Tipo_cliente: 'Diversión', source: 'T1B' },
  { id: 't1b-19', Edad: 31, Producto_frecuente: 'Videojuegos', Genero: 'Masculino', Nivel_educativo: 'Tecnico', Tipo_cliente: 'Diversión', source: 'T1B' },
  { id: 't1b-20', Edad: 37, Producto_frecuente: 'Viajes', Genero: 'Femenino', Nivel_educativo: 'Universitario', Tipo_cliente: 'Diversión', source: 'T1B' },
];

export const PRODUCTOS_FRECUENTES = [
  { value: 'Libros', label: 'Libros', note: 'Editorial y lectura' },
  { value: 'Cursos online', label: 'Cursos online', note: 'Capacitación digital' },
  { value: 'Laptop', label: 'Laptop', note: 'Equipo portátil' },
  { value: 'Tablet', label: 'Tablet', note: 'Lectura y notas' },
  { value: 'Videojuegos', label: 'Videojuegos', note: 'Consolas y PC' },
  { value: 'Ropa', label: 'Ropa', note: 'Indumentaria' },
  { value: 'Conciertos', label: 'Conciertos', note: 'Música en vivo' },
  { value: 'Viajes', label: 'Viajes', note: 'Turismo y salidas' },
];

export const GENEROS = [
  { value: 'Masculino', label: 'Masculino' },
  { value: 'Femenino', label: 'Femenino' },
];

export const NIVELES_EDUCATIVOS = [
  { value: 'Secundaria', label: 'Secundaria', note: 'Colegio' },
  { value: 'Tecnico', label: 'Técnico', note: 'Instituto superior' },
  { value: 'Universitario', label: 'Universitario', note: 'Pregrado o posgrado' },
];

export const TIPOS_CLIENTE = [
  {
    value: 'Estudio',
    numericCode: 1,
    label: 'Estudio',
    codeLabel: 'Valor 1',
    description: 'Compras orientadas a formación académica, lectura y herramientas de trabajo.',
  },
  {
    value: 'Diversión',
    numericCode: 0,
    label: 'Diversión',
    codeLabel: 'Valor 0',
    description: 'Compras orientadas a ocio, eventos culturales, viajes, moda y entretenimiento.',
  },
];

export function formatNivelEducativo(value) {
  if (value === 'Tecnico') return 'Técnico';
  return value || '—';
}

export function tipoClienteToNumeric(tipo) {
  return tipo === 'Estudio' ? 1 : 0;
}

export function calculateT1BAffinity(formData, referenceRecords = T1B_INITIAL_RECORDS) {
  const estudioRows = referenceRecords.filter((r) => r.Tipo_cliente === 'Estudio');
  const diversionRows = referenceRecords.filter((r) => r.Tipo_cliente === 'Diversión');

  if (!estudioRows.length || !diversionRows.length) {
    return { estudioProb: 50, diversionProb: 50, suggested: 'Estudio' };
  }

  let scoreEstudio = estudioRows.length / referenceRecords.length;
  let scoreDiversion = diversionRows.length / referenceRecords.length;

  if (formData.Producto_frecuente) {
    const pEst = (estudioRows.filter((r) => r.Producto_frecuente === formData.Producto_frecuente).length + 0.5) / (estudioRows.length + 4);
    const pDiv = (diversionRows.filter((r) => r.Producto_frecuente === formData.Producto_frecuente).length + 0.5) / (diversionRows.length + 4);
    scoreEstudio *= pEst;
    scoreDiversion *= pDiv;
  }

  if (formData.Genero) {
    const gEst = (estudioRows.filter((r) => r.Genero === formData.Genero).length + 0.5) / (estudioRows.length + 1);
    const gDiv = (diversionRows.filter((r) => r.Genero === formData.Genero).length + 0.5) / (diversionRows.length + 1);
    scoreEstudio *= gEst;
    scoreDiversion *= gDiv;
  }

  if (formData.Nivel_educativo) {
    const nEst = (estudioRows.filter((r) => r.Nivel_educativo === formData.Nivel_educativo).length + 0.5) / (estudioRows.length + 1.5);
    const nDiv = (diversionRows.filter((r) => r.Nivel_educativo === formData.Nivel_educativo).length + 0.5) / (diversionRows.length + 1.5);
    scoreEstudio *= nEst;
    scoreDiversion *= nDiv;
  }

  if (formData.Edad) {
    const avgEst = estudioRows.reduce((acc, r) => acc + Number(r.Edad), 0) / estudioRows.length;
    const avgDiv = diversionRows.reduce((acc, r) => acc + Number(r.Edad), 0) / diversionRows.length;
    const distEst = Math.exp(-Math.pow(Number(formData.Edad) - avgEst, 2) / (2 * 64));
    const distDiv = Math.exp(-Math.pow(Number(formData.Edad) - avgDiv, 2) / (2 * 64));
    scoreEstudio *= 0.6 + 0.4 * distEst;
    scoreDiversion *= 0.6 + 0.4 * distDiv;
  }

  const total = scoreEstudio + scoreDiversion;
  const estudioProb = Math.round((scoreEstudio / total) * 100);
  const diversionProb = 100 - estudioProb;

  return {
    estudioProb,
    diversionProb,
    suggested: estudioProb >= 50 ? 'Estudio' : 'Diversión',
  };
}

export function generateCSVContent(records, numericTarget = true) {
  const headers = ['Edad', 'Producto_frecuente', 'Genero', 'Nivel_educativo', 'Tipo_cliente'];
  const escapeCell = (val) => {
    const str = String(val ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const rows = records.map((r) => [
    r.Edad,
    r.Producto_frecuente,
    r.Genero,
    r.Nivel_educativo,
    numericTarget ? tipoClienteToNumeric(r.Tipo_cliente) : r.Tipo_cliente,
  ]);

  return '\uFEFF' + [headers.join(','), ...rows.map((row) => row.map(escapeCell).join(','))].join('\n');
}

export function generatePythonNotebookCode(records) {
  const edades = records.map((r) => Number(r.Edad)).join(', ');
  const productos = records.map((r) => `"${r.Producto_frecuente}"`).join(', ');
  const generos = records.map((r) => `"${r.Genero}"`).join(', ');
  const niveles = records.map((r) => `"${r.Nivel_educativo}"`).join(', ');
  const tipos = records.map((r) => tipoClienteToNumeric(r.Tipo_cliente)).join(', ');

  return `data = {
    "Edad": [${edades}],

    "Producto_frecuente": [
        ${productos}
    ],

    "Genero": [
        ${generos}
    ],

    "Nivel_educativo": [
        ${niveles}
    ],

    "Tipo_cliente": [
        ${tipos}
    ]
}`;
}
