# Marketing ML + Odoo 18 (Dataset T1B)

Proyecto de captura de datos de clientes en **Odoo 18** orientado al notebook [`T1B.ipynb`](T1B.ipynb) (clasificación de `Tipo_cliente`: **Estudio `1`** vs. **Diversión `0`**).

---

## 1. Esquema de Datos (100% alineado con `T1B.ipynb`)

| Columna en `T1B.ipynb` | Campo en Odoo (`t1b.cliente`) | Valores permitidos |
| :--- | :--- | :--- |
| `Edad` | `edad` (`Integer`) | Entero entre `10` y `100` |
| `Producto_frecuente` | `producto_frecuente` (`Selection`) | `Libros`, `Cursos online`, `Laptop`, `Tablet`, `Videojuegos`, `Ropa`, `Conciertos`, `Viajes` |
| `Genero` | `genero` (`Selection`) | `Masculino`, `Femenino` |
| `Nivel_educativo` | `nivel_educativo` (`Selection`) | `Secundaria`, `Tecnico`, `Universitario` |
| `Tipo_cliente` | `tipo_cliente` (`Selection`) | `1` (`Estudio`), `0` (`Diversión`) |

---

## 2. Estructura del Módulo Odoo (Minimalista)

```text
addons/marketing_ml_predictor/
├── __init__.py
├── __manifest__.py                  # Solo depende de `base` y `website` (sin dependencias externas)
├── security/
│   └── ir.model.access.csv          # Permisos de acceso para `t1b.cliente`
├── models/
│   ├── __init__.py
│   └── t1b_cliente.py               # Modelo único con las 5 columnas exactas de T1B.ipynb
├── controllers/
│   ├── __init__.py
│   └── main.py                      # /t1b (formulario), /t1b/export.csv y /t1b/export.json
└── views/
    ├── t1b_cliente_views.xml        # Menú "Dataset T1B" + lista/formulario/búsqueda en backend
    └── website_t1b_form.xml         # Formulario web público Bootstrap en /t1b
```

---

## 3. Arranque rápido en local

```powershell
.\.venv\Scripts\python.exe "D:\odoo\odoo-bin" -c "D:\odoo\odoo.conf" -d marketing_ml_db
```

- **Formulario cliente:** `http://localhost:8069/t1b`
- **Exportar CSV para `T1B.ipynb`:** `http://localhost:8069/t1b/export.csv`
- **Exportar JSON para `T1B.ipynb`:** `http://localhost:8069/t1b/export.json`
- **Backend Odoo:** `http://localhost:8069/web` → Menú **Dataset T1B**

Para todos los comandos de actualización, desarrollo, diagnóstico y logs, consulta [`GUIA_ODOO_LOCAL.md`](GUIA_ODOO_LOCAL.md).
