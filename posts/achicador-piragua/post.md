<!-- REVISA: borrador generado a partir del README del proyecto KiCad.
     Completa los datos marcados y añade fotos del montaje real si tienes. -->

En travesías largas en piragua, el agua que entra acaba pesando — y achicar a
mano en medio de una ola no es opción. Este proyecto resuelve el problema con
un **achicador eléctrico automático**: una bomba alimentada por una batería
3S controlada por un interruptor electrónico *soft-latch*, todo montado en
una PCB diseñada a medida y soldada a mano.

## Electrónica de conmutación

El corazón del sistema es un circuito *soft-latch* con dos transistores: un
MOSFET de potencia de canal P (IRF4905) que conmuta la bomba y un BJT que
mantiene el estado. Un toque en el pulsador enciende; otro toque apaga. Sin
microcontrolador, sin consumo en reposo apreciable.

![Esquema del achicador](img/esquema_achicador.png "Esquema del circuito soft-latch: un pulsador conmuta la bomba a través del IRF4905")

El circuito temporizador complementario corta la bomba automáticamente tras
un tiempo fijo, para que no se quede encendida vaciando la batería:

![Esquema del temporizador](img/esquema_temporizador.png "Etapa temporizadora de apagado automático")

<!-- REVISA: ¿el temporizador quedó integrado en la placa final o fue una
     variante? Ajusta el texto según lo que montaste. -->

## La placa

La PCB se diseñó en KiCad: doble cara, **52 × 36 mm**, componentes THT
(pensada para soldar a mano con estañador) y cuatro taladros M3 en las
esquinas para fijarla al estanco. Aquí está el modelo 3D exportado
directamente del proyecto de KiCad, con sus componentes:

```modelo3d
src: placa.glb
alto: 460
pie: La placa con sus componentes — gírala para ver el plano de masa inferior
```

![Cara superior de la PCB](img/render_top.png "Cara superior: señal y potencia")

![Cara inferior de la PCB](img/render_bottom.png "Cara inferior: plano de masa continuo")

Organización de la placa:

| Zona | Contenido |
|---|---|
| Borde izquierdo | J1, XT60 de entrada (batería 3S) |
| Franja superior | F1 (fusible 5×20) → Q1 (IRF4905) |
| Centro | El latch: Q2, R1–R4, C1, C2 |
| Franja inferior | Pulsador (SW1 + J3), R5, LED1 + R6, D1 |
| Borde derecho | J2, XT60 de salida (bomba) |

Decisiones de diseño relevantes:

- **DRC limpio**: 0 infracciones y 0 elementos sin conectar (KiCad 10).
- Reglas holgadas — aislamiento 0,3 mm y pista mínima 0,4 mm — para que la
  fabrique cualquier taller barato.
- Pistas de **1,5 mm en el camino de potencia** (batería → fusible → MOSFET →
  bomba): con 1,2 A nominales sobra margen, y aguanta el pico de arranque
  del motor.
- Los conectores XT60 vuelan sobre el borde de la placa: los postes de
  retención y las lengüetas apoyan en cobre, y la carcasa sobresale — la
  práctica habitual en electrónica RC.

## Montaje

Todo el diseño es THT a propósito: se suelda a mano con estañador, sin
necesidad de horno ni aire caliente, y cualquier componente se puede
sustituir en el futuro con un soldador básico.

<!-- REVISA: añade fotos del montaje real y del achicador instalado en la
     piragua. Si mediste el consumo real o el caudal de la bomba, esta es
     una buena sección para una gráfica:

```grafica
tipo: linea
titulo: Consumo de la bomba
ejeX: Tiempo (s)
ejeY: Corriente (A)
etiquetas: 0, 1, 2, 3, 4, 5
serie Medido: 0, 2.8, 1.3, 1.2, 1.2, 1.2
```
-->

## Estado

- [x] Esquema y simulación del latch
- [x] PCB diseñada y verificada (DRC limpio)
- [ ] Fabricación y montaje
- [ ] Prueba en el agua

<!-- REVISA: actualiza la lista según el estado real del proyecto. -->
