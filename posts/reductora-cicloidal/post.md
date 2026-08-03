<!-- REVISA: este texto es un borrador generado a partir de los archivos del
     proyecto. Repásalo y completa los datos marcados con [comentarios]. -->

Las reductoras cicloidales consiguen relaciones de reducción muy altas en una
sola etapa, con poco juego angular y gran rigidez torsional. A cambio, el
contacto entre los lóbulos del disco y los rodillos del anillo genera una
excitación periódica que conviene entender bien antes de fabricar nada.

Este proyecto cubre el ciclo completo: **diseño CAD del conjunto, modelo
dinámico del contacto y análisis espectral** de las vibraciones resultantes.

## El conjunto

La geometría se puede explorar directamente aquí — es el modelo CAD real del
prototipo, con la carcasa, el anillo de rodillos y los dos discos cicloidales:

```modelo3d
src: modelo.stl
alto: 500
pie: Conjunto de la reductora — arrastra para rotar, rueda para hacer zoom
```

La arquitectura es de **dos discos desfasados 180°**: las fuerzas centrífugas
de ambos discos se compensan entre sí, lo que reduce la vibración síncrona y
reparte la carga entre dos planos de contacto.

<!-- REVISA: añade aquí la relación de reducción, dimensiones y materiales -->

## Perfil cicloidal

El perfil del disco es una epitrocoide acortada. Parametrizado en función del
ángulo $\theta$, con $R$ el radio del anillo de rodillos, $r_r$ el radio de
rodillo, $e$ la excentricidad y $N$ el número de rodillos:

$$
\begin{aligned}
x(\theta) &= R\cos\theta - r_r\cos(\theta+\psi) - e\cos(N\theta) \\
y(\theta) &= -R\sin\theta + r_r\sin(\theta+\psi) + e\sin(N\theta)
\end{aligned}
$$

El número de lóbulos del disco es $N-1$, de donde sale la relación de
reducción $i = N - 1$ con el anillo fijo.

## Modelo dinámico del contacto

Para estudiar el comportamiento vibratorio se construyó un modelo dinámico
del contacto disco–rodillo (rigidez de contacto no lineal y número de
rodillos en carga variable durante el giro). La simulación reproduce el paso
de lóbulo y permite ver cómo se reparte la carga entre los dos discos:

![Análisis dinámico del tren cicloidal](img/analisis_dinamico_cicloidal.png "Respuesta dinámica del modelo: desplazamientos, rodillos en contacto y rigidez efectiva")

Los retratos de fase muestran que el sistema alcanza un ciclo límite estable
— la órbita se cierra y el transitorio inicial se disipa:

![Retratos de fase de ambos discos](img/retratos_fase_dual.png "Retratos de fase de los dos discos: el desfase de 180° es visible en la simetría de las órbitas")

## Análisis espectral

La firma vibratoria se analizó en frecuencia para identificar los armónicos
del paso de lóbulo y sus bandas laterales:

![Análisis frecuencial](img/analisis_frecuencial.png "Espectro de la respuesta: armónicos del paso de lóbulo")

![Comparativa dinámica entre configuraciones](img/analisis_dual_comparativo.png "Comparativa de la respuesta entre las dos configuraciones estudiadas")

También se comparó el efecto del material sobre el espectro — la rigidez de
contacto cambia la posición e intensidad de los picos:

![Espectro según material](img/espectro_comparativa_materiales.jpg "Efecto del material en el espectro de vibración")

<!-- REVISA: comenta aquí las conclusiones del análisis espectral:
     qué armónicos dominan, qué material salió mejor, etc. -->

## Conclusiones

- El desfase de 180° entre discos equilibra el conjunto y reparte la carga.
- El modelo dinámico predice un ciclo límite estable en el rango de trabajo.
- El análisis espectral localiza los armónicos del paso de lóbulo, útiles
  como referencia para diagnóstico por vibraciones del prototipo real.

<!-- REVISA: cierra con el estado del proyecto (¿prototipo fabricado?,
     ¿ensayos pendientes?) y los siguientes pasos. -->
