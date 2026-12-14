import csv
import io
import json
import logging
import re
from datetime import datetime
from markupsafe import Markup, escape

from odoo import http
from odoo.http import request

from ..models.t1b_cliente import (
    GENEROS,
    NIVELES_EDUCATIVOS,
    NOTEBOOK_PATH,
    PRODUCTOS_FRECUENTES,
    TIPOS_CLIENTE,
)

_logger = logging.getLogger(__name__)


def _simple_markdown_to_html(md_text):
    """Convierte markdown básico de las celdas del notebook en HTML seguro y limpio."""
    lines = md_text.splitlines()
    html_parts = []
    in_list = False

    def _fmt_inline(text):
        escaped = str(escape(text))
        escaped = re.sub(r"`([^`]+)`", r"<code>\1</code>", escaped)
        escaped = re.sub(r"\*\*([^*]+)\*\*", r"<strong>\1</strong>", escaped)
        return escaped

    for line in lines:
        stripped = line.strip()
        if not stripped:
            if in_list:
                html_parts.append("</ul>")
                in_list = False
            continue
        if stripped.startswith("### "):
            if in_list:
                html_parts.append("</ul>")
                in_list = False
            html_parts.append(f"<h4 class='h6 fw-bold mt-2 mb-1'>{_fmt_inline(stripped[4:])}</h4>")
        elif stripped.startswith("## "):
            if in_list:
                html_parts.append("</ul>")
                in_list = False
            html_parts.append(f"<h3 class='h5 fw-bold mt-2 mb-2' style='color:#0D2535;'>{_fmt_inline(stripped[3:])}</h3>")
        elif stripped.startswith("# "):
            if in_list:
                html_parts.append("</ul>")
                in_list = False
            html_parts.append(f"<h2 class='h4 fw-bold mb-2' style='color:#0D2535;'>{_fmt_inline(stripped[2:])}</h2>")
        elif stripped.startswith("- ") or re.match(r"^\d+\.\s+", stripped):
            if not in_list:
                html_parts.append("<ul class='mb-2 ps-3'>")
                in_list = True
            item = stripped[2:] if stripped.startswith("- ") else re.sub(r"^\d+\.\s+", "", stripped)
            html_parts.append(f"<li>{_fmt_inline(item)}</li>")
        else:
            if in_list:
                html_parts.append("</ul>")
                in_list = False
            html_parts.append(f"<p class='mb-1'>{_fmt_inline(stripped)}</p>")

    if in_list:
        html_parts.append("</ul>")

    return Markup("\n".join(html_parts))


def _load_notebook_cells():
    """Lee ml_predict.ipynb desde disco y extrae celdas, código, texto de salida y gráficos PNG."""
    if not NOTEBOOK_PATH.exists():
        return {"exists": False, "cells": [], "updated_at": None, "filename": NOTEBOOK_PATH.name}

    raw = json.loads(NOTEBOOK_PATH.read_text(encoding="utf-8"))
    cells = []
    for idx, cell in enumerate(raw.get("cells", []), start=1):
        cell_type = cell.get("cell_type")
        source = "".join(cell.get("source", []))
        if cell_type == "markdown":
            cells.append(
                {
                    "index": idx,
                    "type": "markdown",
                    "html": _simple_markdown_to_html(source),
                }
            )
        elif cell_type == "code":
            stdout_parts = []
            images = []
            for out in cell.get("outputs", []):
                otype = out.get("output_type")
                if otype == "stream":
                    stdout_parts.append("".join(out.get("text", [])))
                elif otype in ("display_data", "execute_result"):
                    data = out.get("data", {})
                    if "image/png" in data:
                        img_b64 = data["image/png"]
                        if isinstance(img_b64, list):
                            img_b64 = "".join(img_b64)
                        images.append("data:image/png;base64," + img_b64.strip())
                    elif "text/plain" in data:
                        txt = "".join(data["text/plain"])
                        if txt.strip() != "<Figure>":
                            stdout_parts.append(txt)
            cells.append(
                {
                    "index": idx,
                    "type": "code",
                    "execution_count": cell.get("execution_count") or " ",
                    "source": source,
                    "stdout": "".join(stdout_parts).strip(),
                    "images": images,
                }
            )

    updated_at = datetime.fromtimestamp(NOTEBOOK_PATH.stat().st_mtime).strftime("%Y-%m-%d %H:%M:%S")
    return {
        "exists": True,
        "cells": cells,
        "updated_at": updated_at,
        "filename": NOTEBOOK_PATH.name,
    }


class T1BWebsiteController(http.Controller):
    """Formulario público T1B, predictor en vivo para cualquier usuario, visor de notebook y exportación CSV/JSON."""

    @http.route("/evaluacion-cliente", type="http", auth="public", website=True, methods=["GET"])
    def legacy_redirect(self):
        return request.redirect("/t1b")

    # -------------------------------------------------------------------------
    # 1. Captura de datos de entrenamiento (/t1b)
    # -------------------------------------------------------------------------
    @http.route(
        "/t1b",
        type="http",
        auth="public",
        website=True,
        methods=["GET", "POST"],
        csrf=True,
    )
    def t1b_form(self, **post):
        valid_productos = {k for k, _ in PRODUCTOS_FRECUENTES}
        valid_generos = {k for k, _ in GENEROS}
        valid_niveles = {k for k, _ in NIVELES_EDUCATIVOS}
        valid_tipos = {k for k, _ in TIPOS_CLIENTE}

        T1BModel = request.env["t1b.cliente"].sudo()

        if request.httprequest.method == "GET":
            total_records = T1BModel.search_count([])
            last_record = T1BModel.search([], limit=1) if post.get("saved") else None
            return request.render(
                "marketing_ml_predictor.website_t1b_form_template",
                {
                    "productos": PRODUCTOS_FRECUENTES,
                    "generos": GENEROS,
                    "niveles": NIVELES_EDUCATIVOS,
                    "tipos": TIPOS_CLIENTE,
                    "errors": [],
                    "form_values": {},
                    "saved": bool(post.get("saved")),
                    "last_record": last_record,
                    "total_records": total_records,
                },
            )

        errors = []
        try:
            edad = int(post.get("edad", 0))
            if edad < 10 or edad > 100:
                raise ValueError
        except ValueError:
            edad = 0
            errors.append("Ingresa una edad válida entre 10 y 100 años.")

        producto = (post.get("producto_frecuente") or "").strip()
        genero = (post.get("genero") or "").strip()
        nivel = (post.get("nivel_educativo") or "").strip()
        tipo = (post.get("tipo_cliente") or "").strip()

        if producto not in valid_productos:
            errors.append("Selecciona un producto frecuente válido.")
        if genero not in valid_generos:
            errors.append("Selecciona un género válido.")
        if nivel not in valid_niveles:
            errors.append("Selecciona un nivel educativo válido.")
        if tipo not in valid_tipos:
            errors.append("Selecciona el tipo de cliente (Estudio o Diversión).")

        if errors:
            return request.render(
                "marketing_ml_predictor.website_t1b_form_template",
                {
                    "productos": PRODUCTOS_FRECUENTES,
                    "generos": GENEROS,
                    "niveles": NIVELES_EDUCATIVOS,
                    "tipos": TIPOS_CLIENTE,
                    "errors": errors,
                    "form_values": post,
                    "saved": False,
                    "last_record": None,
                    "total_records": T1BModel.search_count([]),
                },
            )

        record = T1BModel.create(
            {
                "edad": edad,
                "producto_frecuente": producto,
                "genero": genero,
                "nivel_educativo": nivel,
                "tipo_cliente": tipo,
                "origen": "web",
            }
        )
        _logger.info("Nuevo registro T1B #%s guardado desde web.", record.id)
        return request.redirect("/t1b?saved=1")

    # -------------------------------------------------------------------------
    # 2. Consumo público del modelo entrenado (/predecir)
    # -------------------------------------------------------------------------
    @http.route(
        "/predecir",
        type="http",
        auth="public",
        website=True,
        methods=["GET", "POST"],
        csrf=True,
    )
    def t1b_predict(self, **post):
        valid_productos = {k for k, _ in PRODUCTOS_FRECUENTES}
        valid_generos = {k for k, _ in GENEROS}
        valid_niveles = {k for k, _ in NIVELES_EDUCATIVOS}

        T1BModel = request.env["t1b.cliente"].sudo()
        model_info = T1BModel._get_model_info()

        if request.httprequest.method == "GET":
            return request.render(
                "marketing_ml_predictor.website_t1b_predict_template",
                {
                    "productos": PRODUCTOS_FRECUENTES,
                    "generos": GENEROS,
                    "niveles": NIVELES_EDUCATIVOS,
                    "errors": [],
                    "form_values": {},
                    "prediction": None,
                    "model_info": model_info,
                },
            )

        errors = []
        try:
            edad = int(post.get("edad", 0))
            if edad < 10 or edad > 100:
                raise ValueError
        except ValueError:
            edad = 0
            errors.append("Ingresa una edad válida entre 10 y 100 años.")

        producto = (post.get("producto_frecuente") or "").strip()
        genero = (post.get("genero") or "").strip()
        nivel = (post.get("nivel_educativo") or "").strip()

        if producto not in valid_productos:
            errors.append("Selecciona un producto frecuente válido.")
        if genero not in valid_generos:
            errors.append("Selecciona un género válido.")
        if nivel not in valid_niveles:
            errors.append("Selecciona un nivel educativo válido.")

        prediction = None
        if not errors:
            try:
                prediction = T1BModel.predict_from_features(edad, producto, genero, nivel)
            except Exception as exc:
                _logger.exception("Error ejecutando predicción pública en /predecir")
                errors.append(str(exc))

        return request.render(
            "marketing_ml_predictor.website_t1b_predict_template",
            {
                "productos": PRODUCTOS_FRECUENTES,
                "generos": GENEROS,
                "niveles": NIVELES_EDUCATIVOS,
                "errors": errors,
                "form_values": post,
                "prediction": prediction,
                "model_info": model_info,
            },
        )

    # -------------------------------------------------------------------------
    # 3. Visor web del notebook ml_predict.ipynb (/notebook)
    # -------------------------------------------------------------------------
    @http.route("/notebook", type="http", auth="public", website=True, methods=["GET"])
    def view_notebook(self):
        T1BModel = request.env["t1b.cliente"].sudo()
        nb_data = _load_notebook_cells()
        model_info = T1BModel._get_model_info()
        return request.render(
            "marketing_ml_predictor.website_t1b_notebook_template",
            {
                "notebook": nb_data,
                "model_info": model_info,
                "total_records": T1BModel.search_count([]),
            },
        )

    @http.route("/notebook/download", type="http", auth="public", methods=["GET"])
    def download_notebook(self):
        if not NOTEBOOK_PATH.exists():
            return request.not_found()
        return request.make_response(
            NOTEBOOK_PATH.read_bytes(),
            headers=[
                ("Content-Type", "application/x-ipynb+json; charset=utf-8"),
                ("Content-Disposition", f'attachment; filename="{NOTEBOOK_PATH.name}"'),
            ],
        )

    # -------------------------------------------------------------------------
    # 4. Exportación de datos para los notebooks (/t1b/export.csv y .json)
    # -------------------------------------------------------------------------
    @http.route("/t1b/export.csv", type="http", auth="public", methods=["GET"])
    def export_t1b_csv(self):
        records = request.env["t1b.cliente"].sudo().search([], order="id asc")

        buffer = io.StringIO()
        writer = csv.writer(buffer)
        writer.writerow(["Edad", "Producto_frecuente", "Genero", "Nivel_educativo", "Tipo_cliente"])
        for r in records:
            writer.writerow(
                [
                    r.edad,
                    r.producto_frecuente,
                    r.genero,
                    r.nivel_educativo,
                    int(r.tipo_cliente),
                ]
            )

        csv_bytes = buffer.getvalue().encode("utf-8")
        return request.make_response(
            csv_bytes,
            headers=[
                ("Content-Type", "text/csv; charset=utf-8"),
                ("Content-Disposition", 'attachment; filename="t1b_dataset.csv"'),
            ],
        )

    @http.route("/t1b/export.json", type="http", auth="public", methods=["GET"])
    def export_t1b_json(self):
        records = request.env["t1b.cliente"].sudo().search([], order="id asc")
        payload = {
            "Edad": [r.edad for r in records],
            "Producto_frecuente": [r.producto_frecuente for r in records],
            "Genero": [r.genero for r in records],
            "Nivel_educativo": [r.nivel_educativo for r in records],
            "Tipo_cliente": [int(r.tipo_cliente) for r in records],
        }
        return request.make_response(
            json.dumps(payload, ensure_ascii=False, indent=2),
            headers=[("Content-Type", "application/json; charset=utf-8")],
        )
