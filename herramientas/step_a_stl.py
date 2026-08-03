# Convierte un archivo STEP a STL para el visor 3D del portfolio.
#
# USO:
#   1. Edita las dos rutas de aquí abajo
#   2. Ejecuta en un terminal (cmd):
#      "C:\Program Files\FreeCAD 1.1\bin\freecadcmd.exe" herramientas\step_a_stl.py
#
# Consejo: si el STL sale muy pesado (>20 MB), sube LinearDeflection a 0.5.

ARCHIVO_STEP = r"C:\ruta\a\tu\pieza.STEP"
ARCHIVO_STL = r"C:\Users\spas2\Desktop\portfolio\posts\mi-entrada\modelo.stl"

CALIDAD = 0.25  # LinearDeflection: menor = más detalle y más peso

import FreeCAD
import Import
import Mesh
import MeshPart

doc = FreeCAD.newDocument("conv")
Import.insert(ARCHIVO_STEP, "conv")

combinado = Mesh.Mesh()
piezas = 0
for objeto in doc.Objects:
    if hasattr(objeto, "Shape") and objeto.Shape.Faces:
        try:
            malla = MeshPart.meshFromShape(
                Shape=objeto.Shape,
                LinearDeflection=CALIDAD,
                AngularDeflection=0.5,
                Relative=False,
            )
            combinado.addMesh(malla)
            piezas += 1
        except Exception as error:
            print("  aviso: se omite", objeto.Label, "-", error)

print("Piezas convertidas:", piezas)
print("Triángulos:", combinado.CountFacets)
combinado.write(ARCHIVO_STL)
print("Guardado en:", ARCHIVO_STL)
