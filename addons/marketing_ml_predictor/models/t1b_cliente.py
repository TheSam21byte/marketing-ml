import logging
from datetime import datetime
from pathlib import Path

from odoo import api, fields, models
from odoo.exceptions import UserError, ValidationError

_logger = logging.getLogger(__name__)

REPO_ROOT = Path(__file__).resolve().parents[3]
MODEL_PATH = REPO_ROOT / "ml_pipeline" / "artifacts" / "modelo_t1b.pkl"
NOTEBOOK_PATH = REPO_ROOT / "ml_pipeline" / "notebooks" / "ml_predict.ipynb"

_MODEL_CACHE = {"mtime_ns": None, "pipeline": None}

PRODUCTOS_FRECUENTES = [
    ("Libros", "Libros"),
    ("Cursos online", "Cursos online"),
    ("Laptop", "Laptop"),
    ("Tablet", "Tablet"),
    ("Videojuegos", "Videojuegos"),
    ("Ropa", "Ropa"),
    ("Conciertos", "Conciertos"),
    ("Viajes", "Viajes"),
]

GENEROS = [
    ("Masculino", "Masculino"),
    ("Femenino", "Femenino"),
]

# Nota: la clave "Tecnico" sin tilde coincide exactamente con T1B.ipynb
NIVELES_EDUCATIVOS = [
    ("Secundaria", "Secundaria"),
    ("Tecnico", "Técnico"),
    ("Universitario", "Universitario"),
]

TIPOS_CLIENTE = [
    ("1", "Estudio (1)"),
    ("0", "Diversión (0)"),
]

FEATURE_FIELDS = frozenset(["edad", "producto_frecuente", "genero", "nivel_educativo"])


class T1BCliente(models.Model):
    _name = "t1b.cliente"
    _description = "Registro de Cliente para Dataset T1B"
    _order = "id desc"

    edad = fields.Integer(
        string="Edad",
        required=True,
        default=24,
        help="Edad del cliente en años (ej. 18 - 65).",
    )
    producto_frecuente = fields.Selection(
        selection=PRODUCTOS_FRECUENTES,
        string="Producto frecuente",
        required=True,
    )
    genero = fields.Selection(
        selection=GENEROS,
        string="Género",
        required=True,
    )
    nivel_educativo = fields.Selection(
        selection=NIVELES_EDUCATIVOS,
        string="Nivel educativo",
        required=True,
    )
    tipo_cliente = fields.Selection(
        selection=TIPOS_CLIENTE,
        string="Tipo de cliente (Real)",
        required=True,
        help="Etiqueta objetivo de T1B.ipynb: 1 = Estudio, 0 = Diversión.",
    )
    origen = fields.Selection(
        selection=[
            ("web", "Formulario Web"),
            ("odoo", "Backend Odoo"),
        ],
        string="Origen",
        default="odoo",
        readonly=True,
    )

    # Salida del modelo entrenado (ml_pipeline/artifacts/modelo_t1b.pkl)
    prediccion_modelo = fields.Selection(
        selection=TIPOS_CLIENTE,
        string="Predicción ML",
        readonly=True,
        copy=False,
    )
    prob_estudio = fields.Float(
        string="Prob. Estudio (%)",
        digits=(5, 1),
        readonly=True,
        copy=False,
    )

    @api.constrains("edad")
    def _check_edad(self):
        for record in self:
            if record.edad < 10 or record.edad > 100:
                raise ValidationError("La edad debe estar entre 10 y 100 años.")

    def _compute_display_name(self):
        tipo_labels = {"1": "Estudio", "0": "Diversión"}
        for rec in self:
            tipo = tipo_labels.get(rec.tipo_cliente, "Sin tipo")
            producto = rec.producto_frecuente or "Sin producto"
            rec.display_name = f"#{rec.id or 'Nuevo'} - {rec.edad} años · {producto} ({tipo})"

    # -------------------------------------------------------------------------
    # Carga y consumo del modelo entrenado (modelo_t1b.pkl)
    # -------------------------------------------------------------------------
    @api.model
    def _get_model_info(self):
        if not MODEL_PATH.exists():
            return {"exists": False, "path": str(MODEL_PATH), "updated_at": None}
        mtime = datetime.fromtimestamp(MODEL_PATH.stat().st_mtime)
        return {
            "exists": True,
            "path": str(MODEL_PATH),
            "updated_at": mtime.strftime("%Y-%m-%d %H:%M:%S"),
        }

    @api.model
    def _load_ml_pipeline(self):
        if not MODEL_PATH.exists():
            return None
        import joblib

        stat_mtime = MODEL_PATH.stat().st_mtime_ns
        if _MODEL_CACHE["pipeline"] is None or _MODEL_CACHE["mtime_ns"] != stat_mtime:
            _MODEL_CACHE["pipeline"] = joblib.load(MODEL_PATH)
            _MODEL_CACHE["mtime_ns"] = stat_mtime
            _logger.info("Modelo T1B cargado desde %s", MODEL_PATH)
        return _MODEL_CACHE["pipeline"]

    @api.model
    def predict_from_features(self, edad, producto_frecuente, genero, nivel_educativo):
        """Ejecuta inferencia en tiempo real usando modelo_t1b.pkl para cualquier usuario."""
        pipeline = self._load_ml_pipeline()
        if pipeline is None:
            raise UserError(
                "Aún no existe el modelo entrenado (ml_pipeline/artifacts/modelo_t1b.pkl). "
                "Ejecuta primero el notebook ml_predict.ipynb."
            )
        import pandas as pd

        X_df = pd.DataFrame(
            [
                {
                    "Edad": int(edad),
                    "Producto_frecuente": str(producto_frecuente),
                    "Genero": str(genero),
                    "Nivel_educativo": str(nivel_educativo),
                }
            ]
        )
        pred_int = int(pipeline.predict(X_df)[0])
        proba_estudio = round(float(pipeline.predict_proba(X_df)[0, 1]) * 100.0, 1)
        proba_diversion = round(100.0 - proba_estudio, 1)

        if pred_int == 1:
            recomendacion = (
                "Perfil orientado a Estudio: recomendamos packs de Libros, Cursos online certificados, "
                "Laptops y Tablets con envío rápido en Puerto Maldonado."
            )
        else:
            recomendacion = (
                "Perfil orientado a Diversión: recomendamos promociones en Videojuegos, Ropa urbana, "
                "entradas a Conciertos y escapadas por Tambopata."
            )

        return {
            "prediccion": str(pred_int),
            "label": "Estudio" if pred_int == 1 else "Diversión",
            "prob_estudio": proba_estudio,
            "prob_diversion": proba_diversion,
            "confianza": max(proba_estudio, proba_diversion),
            "recomendacion": recomendacion,
        }

    def _run_batch_prediction(self):
        pipeline = self._load_ml_pipeline()
        if pipeline is None or not self:
            return
        import pandas as pd

        rows = [
            {
                "Edad": int(r.edad),
                "Producto_frecuente": str(r.producto_frecuente),
                "Genero": str(r.genero),
                "Nivel_educativo": str(r.nivel_educativo),
            }
            for r in self
        ]
        X_df = pd.DataFrame(rows)
        preds = pipeline.predict(X_df)
        probas = pipeline.predict_proba(X_df)[:, 1]

        for idx, rec in enumerate(self):
            rec.with_context(skip_t1b_predict=True).write(
                {
                    "prediccion_modelo": str(int(preds[idx])),
                    "prob_estudio": round(float(probas[idx]) * 100.0, 1),
                }
            )

    def action_predecir_modelo(self):
        """Botón en el panel administrativo de Odoo para ejecutar el modelo sobre los registros."""
        if not MODEL_PATH.exists():
            raise UserError(
                "No se encontró ml_pipeline/artifacts/modelo_t1b.pkl. "
                "Ejecuta ml_predict.ipynb para generarlo."
            )
        self._run_batch_prediction()
        return True

    @api.model_create_multi
    def create(self, vals_list):
        records = super().create(vals_list)
        if not self.env.context.get("skip_t1b_predict"):
            try:
                records._run_batch_prediction()
            except Exception as exc:
                _logger.warning("No se pudo ejecutar predicción ML automática en create(): %s", exc)
        return records

    def write(self, vals):
        res = super().write(vals)
        if not self.env.context.get("skip_t1b_predict") and FEATURE_FIELDS.intersection(vals.keys()):
            try:
                self._run_batch_prediction()
            except Exception as exc:
                _logger.warning("No se pudo ejecutar predicción ML automática en write(): %s", exc)
        return res
