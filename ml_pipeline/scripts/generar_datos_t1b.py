"""Generador automático de datos sintéticos compatibles con T1B.ipynb y Odoo (t1b.cliente).

Uso rápido:
    # 1) Generar 200 registros y guardarlos en ml_pipeline/data/t1b_dataset_generado.csv
    python ml_pipeline/scripts/generar_datos_t1b.py --cantidad 200

    # 2) Generar 100 registros e insertarlos también en Odoo (PostgreSQL marketing_ml_db)
    python ml_pipeline/scripts/generar_datos_t1b.py --cantidad 100 --destino odoo
"""

import argparse
from pathlib import Path
import numpy as np
import pandas as pd

REPO_ROOT = Path(__file__).resolve().parents[2]
DEFAULT_CSV_PATH = REPO_ROOT / "ml_pipeline" / "data" / "t1b_dataset_generado.csv"

PRODUCTOS_ESTUDIO = ["Libros", "Cursos online", "Laptop", "Tablet"]
PRODUCTOS_DIVERSION = ["Videojuegos", "Ropa", "Conciertos", "Viajes"]
GENEROS = ["Masculino", "Femenino"]
NIVELES = ["Secundaria", "Tecnico", "Universitario"]


def generar_dataframe_t1b(cantidad: int = 200, seed: int = 42, ruido: float = 0.08) -> pd.DataFrame:
    """Genera un DataFrame realista con exactamente las 5 columnas de T1B.ipynb."""
    rng = np.random.default_rng(seed=seed)

    # Balance cercano a 50/50 entre Estudio (1) y Diversión (0)
    tipos = rng.choice([1, 0], size=cantidad, p=[0.50, 0.50])

    edades = []
    productos = []
    generos = []
    niveles = []

    for tipo in tipos:
        es_excepcion = rng.random() < ruido

        if tipo == 1:
            # Perfil Estudio (con pequeña tasa de excepciones realistas)
            prod = rng.choice(PRODUCTOS_DIVERSION if es_excepcion else PRODUCTOS_ESTUDIO)
            nivel = rng.choice(NIVELES, p=[0.12, 0.33, 0.55])
            edad = int(np.clip(rng.normal(28, 6.5), 18, 48))
            genero = rng.choice(GENEROS, p=[0.48, 0.52])
        else:
            # Perfil Diversión
            prod = rng.choice(PRODUCTOS_ESTUDIO if es_excepcion else PRODUCTOS_DIVERSION)
            nivel = rng.choice(NIVELES, p=[0.42, 0.28, 0.30])
            edad = int(np.clip(rng.normal(25, 6.0), 17, 45))
            genero = rng.choice(GENEROS, p=[0.54, 0.46])

        edades.append(edad)
        productos.append(str(prod))
        generos.append(str(genero))
        niveles.append(str(nivel))

    return pd.DataFrame(
        {
            "Edad": edades,
            "Producto_frecuente": productos,
            "Genero": generos,
            "Nivel_educativo": niveles,
            "Tipo_cliente": tipos.astype(int),
        }
    )


def guardar_csv(df: pd.DataFrame, ruta: Path) -> None:
    ruta.parent.mkdir(parents=True, exist_ok=True)
    df.to_csv(ruta, index=False, encoding="utf-8")
    print(f"[OK] CSV generado con {len(df)} registros en: {ruta}")


def insertar_en_odoo_pg(df: pd.DataFrame) -> None:
    """Inserta los registros generados en la tabla t1b_cliente de Odoo (PostgreSQL local)."""
    import psycopg2

    conn = psycopg2.connect(
        host="localhost",
        port=5432,
        user="odoo",
        password="odoo",
        dbname="marketing_ml_db",
    )
    cur = conn.cursor()
    sql = """
        INSERT INTO t1b_cliente
            (edad, producto_frecuente, genero, nivel_educativo, tipo_cliente, origen, create_uid, write_uid, create_date, write_date)
        VALUES
            (%s, %s, %s, %s, %s, 'odoo', 1, 1, NOW() AT TIME ZONE 'UTC', NOW() AT TIME ZONE 'UTC')
    """
    rows = [
        (
            int(r.Edad),
            str(r.Producto_frecuente),
            str(r.Genero),
            str(r.Nivel_educativo),
            str(int(r.Tipo_cliente)),
        )
        for r in df.itertuples(index=False)
    ]
    cur.executemany(sql, rows)
    conn.commit()
    conn.close()
    print(f"[OK] {len(rows)} registros insertados en PostgreSQL (marketing_ml_db.t1b_cliente).")


def main() -> None:
    parser = argparse.ArgumentParser(description="Generador automático de datos T1B (Tambopata Hub).")
    parser.add_argument("--cantidad", type=int, default=200, help="Número de registros a generar (default: 200).")
    parser.add_argument("--seed", type=int, default=42, help="Semilla aleatoria reproducible (default: 42).")
    parser.add_argument("--ruido", type=float, default=0.08, help="Proporción de ruido realista (default: 0.08).")
    parser.add_argument(
        "--destino",
        choices=["csv", "odoo", "ambos"],
        default="csv",
        help="Dónde guardar los datos: 'csv' (default), 'odoo' (PostgreSQL) o 'ambos'.",
    )
    parser.add_argument("--salida", type=Path, default=DEFAULT_CSV_PATH, help="Ruta del archivo CSV de salida.")
    args = parser.parse_args()

    df = generar_dataframe_t1b(cantidad=args.cantidad, seed=args.seed, ruido=args.ruido)

    if args.destino in ("csv", "ambos"):
        guardar_csv(df, args.salida)
    if args.destino in ("odoo", "ambos"):
        insertar_en_odoo_pg(df)

    print("\nResumen de clases (1=Estudio, 0=Diversión):")
    print(df["Tipo_cliente"].value_counts().rename(index={1: "Estudio (1)", 0: "Diversión (0)"}).to_string())


if __name__ == "__main__":
    main()
