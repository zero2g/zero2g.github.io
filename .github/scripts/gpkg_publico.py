#!/usr/bin/env python3
"""Genera el geopackage público de una ciudad a partir del geopackage de trabajo del grupo.

Se queda solo con los campos que se publican en la web y les pone nombres en español
(propuesta de campos del visor, diciembre de 2026):
  - campos del edificio e índice de vulnerabilidad
  - modificadores del índice, con el prefijo mod_ (valores numéricos)
  - resultados de daño de cada escenario, con el escenario al final: _c7, _c8, _d7, _d8
Los campos cat_* del Catastro, las notas internas y los datos intermedios no se copian.

Uso (necesita GDAL: ogr2ogr):
  python3 .github/scripts/gpkg_publico.py "<gpkg de trabajo>" assets/gpkg/<ciudad>.gpkg [capa]
"""
import pathlib, subprocess, sys

# campo de trabajo -> campo público, en el orden en que aparecen en el archivo público
CAMPOS = [
    ("cadastral_reference", "ref_catastral"),
    ("housing_development", "barriada"),
    ("structural_type", "tipologia_estructural"),
    ("structural_type_source", "fuente_tipologia"),
    ("storeys", "plantas"),
    ("height_class", "clase_altura"),
    ("lidar_height_m", "altura_m"),
    ("dwellings", "viviendas"),
    ("footprint_area_m2", "superficie_planta_m2"),
    ("cat_value", "superficie_construida_m2"),
    ("construction_year", "anio_construccion"),
    ("design_year", "anio_proyecto"),
    ("design_year_source", "fuente_anio_proyecto"),
    ("combined_code_period", "normativa_sismica"),
    ("observed_condition", "estado_conservacion"),
    ("plan_shape", "tipo_huella"),
    ("aggregate_position", "posicion_agregado"),
    ("height_zones", "zonas_altura"),
    ("plan_compactness", "compacidad_planta"),
    ("soft_storey_description", "planta_blanda"),
    ("short_column_description", "pilar_corto"),
    ("slope_description", "pendiente_terreno"),
    ("floor_misalignment_description", "forjados_desfasados"),
    ("vi_typological", "iv_base"),
    ("vi_total_c", "iv_suelo_c"),
    ("vi_total_d", "iv_suelo_d"),
    # Modificadores del índice (numéricos)
    ("mod_combined", "mod_normativa"),
    ("mod_short_columns", "mod_pilar_corto"),
    ("mod_soft_storey", "mod_planta_blanda"),
    ("mod_plan_irregularity", "mod_irregularidad_planta"),
    ("mod_vertical_irregularity", "mod_zonas_altura"),
    ("mod_ground_slope", "mod_pendiente"),
    ("mod_aggregate_position", "mod_posicion_agregado"),
    ("mod_adjacent_height_difference", "mod_altura_vecinos"),
    ("mod_floor_misalignment", "mod_forjados_desfasados"),
    ("mod_soil_c", "mod_suelo_c"),
    ("mod_soil_d", "mod_suelo_d"),
]
# Resultados de daño de cada escenario (suelo c/d, intensidad 7/8)
for esc in ("c7", "c8", "d7", "d8"):
    CAMPOS += [
        (f"mean_damage_{esc}", f"dano_medio_{esc}"),
        *[(f"prob_dg{g}_{esc}", f"prob_d{g}_{esc}") for g in range(6)],
        (f"expected_dw_safe_{esc}", f"viv_utilizables_{esc}"),
        (f"expected_dw_unusable_{esc}", f"viv_inhabitables_{esc}"),
        (f"expected_dw_collapse_{esc}", f"viv_colapso_{esc}"),
    ]


def main():
    if len(sys.argv) < 3:
        print(__doc__)
        return 1
    origen, destino = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2])
    capa = sys.argv[3] if len(sys.argv) > 3 else "social_housing"
    columnas = ", ".join(f'"{a}" AS "{b}"' for a, b in CAMPOS)
    destino.parent.mkdir(parents=True, exist_ok=True)
    if destino.exists():
        destino.unlink()
    subprocess.check_call([
        "ogr2ogr", "-f", "GPKG", str(destino), str(origen),
        "-dialect", "SQLite", "-sql", f'SELECT geom, {columnas} FROM "{capa}"',
        "-nln", "edificios", "-nlt", "PROMOTE_TO_MULTI",
    ])
    print(f"{destino}: {len(CAMPOS)} campos públicos")
    return 0


if __name__ == "__main__":
    sys.exit(main())
