#!/usr/bin/env python3
"""Convierte cada geopackage de assets/gpkg/<ciudad>.gpkg en capas GeoJSON para el visor web.

Para cada ciudad genera:
  assets/capas/<ciudad>/<capa>.geojson   (una por capa, en WGS84 / EPSG:4326)
  assets/capas/<ciudad>/capas.json       (índice de capas que lee assets/js/mapa.js)

Se ejecuta al publicar (.github/workflows/pages.yml). Necesita GDAL (ogrinfo, ogr2ogr).
"""
import json, pathlib, re, subprocess, sys

RAIZ = pathlib.Path(__file__).resolve().parents[2]
ENTRADA = RAIZ / "assets" / "gpkg"
SALIDA = RAIZ / "assets" / "capas"


def capas_de(gpkg):
    info = json.loads(subprocess.check_output(["ogrinfo", "-ro", "-so", "-json", str(gpkg)]))
    for capa in info.get("layers", []):
        geoms = capa.get("geometryFields") or []
        if not geoms:
            continue  # tablas sin geometría: no se pintan en el mapa
        yield capa["name"], geoms[0].get("type", ""), capa.get("featureCount")


def main():
    gpkgs = sorted(ENTRADA.glob("*.gpkg"))
    if not gpkgs:
        print("No hay geopackages en assets/gpkg: el visor mostrará capas de demostración.")
        return 0
    for gpkg in gpkgs:
        ciudad = gpkg.stem
        destino = SALIDA / ciudad
        destino.mkdir(parents=True, exist_ok=True)
        indice = []
        for nombre, tipo, n in capas_de(gpkg):
            archivo = re.sub(r"[^a-zA-Z0-9_-]+", "_", nombre).strip("_").lower() + ".geojson"
            subprocess.check_call([
                "ogr2ogr", "-f", "GeoJSON", "-t_srs", "EPSG:4326",
                "-lco", "COORDINATE_PRECISION=6", "-lco", "RFC7946=YES",
                str(destino / archivo), str(gpkg), nombre,
            ])
            indice.append({"nombre": nombre, "archivo": archivo, "geometria": tipo, "entidades": n})
            print(f"  {ciudad}: {nombre} ({tipo}, {n} entidades) -> {archivo}")
        (destino / "capas.json").write_text(json.dumps({"ciudad": ciudad, "capas": indice}, ensure_ascii=False, indent=1))
        print(f"{ciudad}: {len(indice)} capas")
    return 0


if __name__ == "__main__":
    sys.exit(main())
