# Guía Rápida: Odoo 18 Local, Diagnóstico y Logs (Dataset T1B)

Esta guía resume los comandos exactos para levantar, actualizar, diagnosticar y revisar logs de **Odoo 18** en tu equipo local con Windows PowerShell.

---

## 1. Resumen de tu entorno local actual

| Componente | Valor configurado |
| :--- | :--- |
| **Odoo** | v18.0 en `D:\odoo\odoo-bin` |
| **Archivo de configuración** | `D:\odoo\odoo.conf` |
| **Entorno virtual Python** | `.\.venv\Scripts\python.exe` (Python 3.12) |
| **Base de datos PostgreSQL** | `marketing_ml_db` (servicio `postgresql-x64-18`, puerto `5432`) |
| **Usuario / Clave BD** | `odoo` / `odoo` |
| **Puerto HTTP de Odoo** | `8069` |
| **Módulo del proyecto** | `marketing_ml_predictor` (`addons/marketing_ml_predictor`, enlazado vía `D:\odoo_t1b_addons` para evitar tildes en `odoo.conf`) |

---

## 2. Levantar el servidor localmente

Abre una terminal PowerShell en la raíz del proyecto (`TrabajoMarketingML`) y ejecuta:

### Arranque normal
```powershell
.\.venv\Scripts\python.exe "D:\odoo\odoo-bin" -c "D:\odoo\odoo.conf" -d marketing_ml_db
```

### Arranque en modo desarrollo (recarga automática de Python y vistas XML)
Útil mientras desarrollas para no reiniciar manualmente tras cada cambio:
```powershell
.\.venv\Scripts\python.exe "D:\odoo\odoo-bin" -c "D:\odoo\odoo.conf" -d marketing_ml_db --dev=reload,xml
```

### Actualizar el módulo tras cambios en modelos, permisos o vistas
Si agregas/modificas campos en `models/` o archivos `.xml`/`.csv`, ejecuta una actualización del módulo:
```powershell
# Actualiza el módulo y deja el servidor corriendo
.\.venv\Scripts\python.exe "D:\odoo\odoo-bin" -c "D:\odoo\odoo.conf" -d marketing_ml_db -u marketing_ml_predictor

# Solo actualiza el módulo y se detiene al terminar (ideal para verificar errores)
.\.venv\Scripts\python.exe "D:\odoo\odoo-bin" -c "D:\odoo\odoo.conf" -d marketing_ml_db -u marketing_ml_predictor --stop-after-init
```

### Detener el servidor
- En la misma terminal donde corre Odoo: presiona **`Ctrl + C`**.
- Si quedó colgado en segundo plano, libéralo desde otra terminal:
```powershell
Get-NetTCPConnection -LocalPort 8069 -ErrorAction SilentlyContinue | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force }
```

---

## 3. URLs principales para usar y probar

Con el servidor levantado en el puerto `8069`:

- **Formulario lado cliente (generar datos T1B):** `http://localhost:8069/t1b`
- **Exportar dataset en CSV (exacto para `T1B.ipynb`):** `http://localhost:8069/t1b/export.csv`
- **Exportar dataset en JSON (diccionario `data` para `T1B.ipynb`):** `http://localhost:8069/t1b/export.json`
- **Backend de Odoo (ver tabla `Dataset T1B → Registros`):** `http://localhost:8069/web`

### Cómo consumir los datos desde `T1B.ipynb` (siguiente etapa)
```python
import pandas as pd

# Opción A: leer directamente desde el servidor local de Odoo
df = pd.read_csv("http://localhost:8069/t1b/export.csv")

# Opción B: leer un archivo descargado desde /t1b/export.csv
# df = pd.read_csv("t1b_dataset.csv")
```

---

## 4. Comandos de Logs

### Guardar logs en archivo (`odoo.log` está ignorado en `.gitignore`)
```powershell
.\.venv\Scripts\python.exe "D:\odoo\odoo-bin" -c "D:\odoo\odoo.conf" -d marketing_ml_db --logfile=odoo.log
```

### Ver logs en tiempo real desde otra terminal (equivalente a `tail -f`)
```powershell
Get-Content .\odoo.log -Wait -Tail 50
```

### Buscar solo errores, advertencias o tracebacks en el log
```powershell
Select-String -Path .\odoo.log -Pattern "ERROR|CRITICAL|WARNING|Traceback"
```

### Activar logs detallados solo para nuestro módulo (sin ruido de otros módulos)
```powershell
.\.venv\Scripts\python.exe "D:\odoo\odoo-bin" -c "D:\odoo\odoo.conf" -d marketing_ml_db --log-handler=odoo.addons.marketing_ml_predictor:DEBUG
```

### Ver consultas SQL y trazas HTTP (diagnóstico profundo)
```powershell
.\.venv\Scripts\python.exe "D:\odoo\odoo-bin" -c "D:\odoo\odoo.conf" -d marketing_ml_db --log-level=debug_sql
```

---

## 5. Comandos de Diagnóstico Rápido

### 1) Verificar si PostgreSQL está corriendo
```powershell
Get-Service postgresql-x64-18
```
Si está detenido (`Stopped`), inícialo en PowerShell como Administrador:
```powershell
Start-Service postgresql-x64-18
```

### 2) Verificar si el puerto 8069 está escuchando y qué proceso lo usa
```powershell
Get-NetTCPConnection -LocalPort 8069 -ErrorAction SilentlyContinue | Select-Object LocalAddress, LocalPort, State, OwningProcess
```

### 3) Probar los endpoints desde PowerShell (sin abrir navegador)
```powershell
# Verificar que /t1b responde HTTP 200
(Invoke-WebRequest -Uri "http://localhost:8069/t1b" -UseBasicParsing).StatusCode

# Ver contenido actual del CSV generado
(Invoke-WebRequest -Uri "http://localhost:8069/t1b/export.csv" -UseBasicParsing).Content

# Ver contenido actual del JSON generado
(Invoke-WebRequest -Uri "http://localhost:8069/t1b/export.json" -UseBasicParsing).Content
```

### 4) Consultar cuántos registros hay en `t1b_cliente` directo en PostgreSQL
```powershell
@'
import psycopg2
conn = psycopg2.connect(host="localhost", port=5432, user="odoo", password="odoo", dbname="marketing_ml_db")
cur = conn.cursor()
cur.execute("SELECT id, edad, producto_frecuente, genero, nivel_educativo, tipo_cliente, origen FROM t1b_cliente ORDER BY id DESC LIMIT 10;")
for row in cur.fetchall():
    print(row)
conn.close()
'@ | .\.venv\Scripts\python.exe -
```

### 5) Abrir la consola interactiva de Odoo (`shell`) para pruebas ORM
```powershell
.\.venv\Scripts\python.exe "D:\odoo\odoo-bin" shell -c "D:\odoo\odoo.conf" -d marketing_ml_db
```
Dentro de la consola interactiva puedes ejecutar, por ejemplo:
```python
env['t1b.cliente'].search_count([])
env['t1b.cliente'].search([]).read(['edad', 'producto_frecuente', 'genero', 'nivel_educativo', 'tipo_cliente'])
```

### 6) Verificar estado de módulos instalados en la base de datos
```powershell
@'
import psycopg2
conn = psycopg2.connect(host="localhost", port=5432, user="odoo", password="odoo", dbname="marketing_ml_db")
cur = conn.cursor()
cur.execute("SELECT name, state FROM ir_module_module WHERE name IN ('marketing_ml_predictor', 'website', 'base');")
print(cur.fetchall())
conn.close()
'@ | .\.venv\Scripts\python.exe -
```

---

## 6. Errores comunes y solución inmediata

| Síntoma | Causa probable | Solución |
| :--- | :--- | :--- |
| `Address already in use (8069)` | Ya hay otra instancia de Odoo corriendo | Mata el proceso del puerto `8069` o usa `--http-port=8070` |
| `could not connect to server: Connection refused (5432)` | Servicio de PostgreSQL detenido | Ejecuta `Start-Service postgresql-x64-18` (como Admin) |
| Cambios en XML/Python no se reflejan | Faltó actualizar el módulo | Ejecuta con `-u marketing_ml_predictor` |
| Error `404` en `/t1b` | Se abrió otra base de datos en Odoo | Asegúrate de pasar `-d marketing_ml_db` al iniciar |
| Error `400 Bad Request` al enviar formulario | Token CSRF expirado tras reiniciar el servidor | Recarga la página `/t1b` (F5) y vuelve a enviar |
