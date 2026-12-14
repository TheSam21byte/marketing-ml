{
    "name": "Tambopata Hub — Dataset T1B",
    "summary": "Sitio web Tambopata Hub (Madre de Dios), captura de clientes T1B y exportación para T1B.ipynb.",
    "description": """
Módulo minimalista para Odoo 18 orientado al proyecto T1B.ipynb con identidad de marca Tambopata Hub.

Funcionalidades:

- Identidad comercial Tambopata Hub (Puerto Maldonado, Madre de Dios · Perú) con paleta verde lima vibrante, logo y contacto directo por WhatsApp.
- Modelo propio ``t1b.cliente`` con las 5 columnas exactas del notebook (Edad, Producto_frecuente, Genero, Nivel_educativo y Tipo_cliente).
- Formulario web público en ``/t1b`` para generar registros desde el lado cliente.
- Exportación directa en CSV (``/t1b/export.csv``) y JSON (``/t1b/export.json``) lista para pandas.
    """,
    "version": "18.0.1.1.0",
    "category": "Marketing",
    "author": "TrabajoMarketingML",
    "license": "LGPL-3",
    "depends": [
        "base",
        "website",
    ],
    "data": [
        "security/ir.model.access.csv",
        "views/t1b_cliente_views.xml",
        "views/website_tambopata_branding.xml",
        "views/website_t1b_form.xml",
        "views/website_ml_notebook_predict.xml",
    ],
    "assets": {
        "web.assets_frontend": [
            "marketing_ml_predictor/static/src/css/tambopata_hub.css",
        ],
    },
    "installable": True,
    "application": True,
    "auto_install": False,
}
