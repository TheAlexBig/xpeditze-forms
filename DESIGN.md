# Línea de diseño de Xpeditze

La interfaz operativa usa verde para las acciones principales, dorado para
marcar encabezados y superficies claras para distinguir el área de trabajo, los
paneles y los datos de lectura. Los flujos se mantienen compactos, adaptables y
en español. Las tipografías DM Sans y Libre Franklin se cargan localmente para
que la interfaz funcione sin conexión.

## Cómo reutilizarla

- [`tokens.js`](src/Design/tokens.js) contiene colores, familias tipográficas y
  radio base. Es un módulo JavaScript sin dependencias. Otro proyecto puede
  importar el archivo desde una revisión acordada y adaptar los tokens a su
  tecnología. Las fuentes se instalan y se cargan en cada proyecto que las use.
- [`theme.js`](src/Design/theme.js) adapta los tokens a Material UI. Define los
  colores semánticos, la tipografía, la configuración en español y los estilos
  comunes de botones, campos, tablas y diálogos. Use los valores del tema en
  `sx`, como `primary.main`, `background.subtle` y `text.secondary`. Use el
  espaciado y los puntos de quiebre de MUI para componer la pantalla.
- [`surfaces.js`](src/Design/surfaces.js) ofrece el borde común y las variantes
  para paneles de trabajo y superficies con fondo tenue. Aplique el estilo en
  `sx` y agregue únicamente el espaciado o la disposición que el contexto
  requiera. Use `background.inset` en áreas de detalle dentro del panel.
- [`SummaryBanner`](src/Design/SummaryBanner.js) compone títulos con etiquetas
  resumidas. [`SectionHeader`](src/Design/SectionHeader.js),
  [`EmptyState`](src/Design/EmptyState.js) y
  [`SurfaceRow`](src/Design/SurfaceRow.js) son piezas de presentación. Sus
  textos y acciones se definen en cada pantalla.
- [`GlobalPageLayout`](src/View/GlobalPageLayout.js) contiene la navegación y
  el área principal. El inicio usa su variante de tablero. Historial,
  configuración y los tres flujos usan su variante de trabajo.
- Use `primary.main` y los colores de `accent` como apoyo visual en secciones.
  Cada sección conserva un título y cada estado conserva su etiqueta visible.
  Las acciones de generación usan los botones principales de MUI y las acciones
  secundarias usan botones de texto o con borde según su contexto.

## Duplicación encontrada en xpeditze-forms

| Hallazgo | Resultado |
| --- | --- |
| El contenedor compartido de historial y configuración se repetía en el marco de captura. Inicio definía su propia área principal y montaba el mismo encabezado. | Las rutas usan un contenedor común con dos variantes que conservan sus anchos y espaciados. |
| Inicio y los formularios repetían bordes, fondos y colores de acento. Los resúmenes de captura y revisión repetían la estructura de encabezado y etiquetas. | Los estilos se componen a partir de tokens y superficies compartidas. Los dos resúmenes usan el mismo componente con el contenido de su flujo. |
| Historial y configuración importaban componentes de presentación desde la estructura interna de formularios. | Los componentes viven en la línea de diseño y ambas pantallas los importan desde ahí. |
| Inicio e historial repetían los tres botones de cada documento y la condición para usarlo como base. | `DocumentHistoryActions` define las acciones y recibe los callbacks de la pantalla. |
| Los selectores de departamento, municipio y distrito repiten la carga de opciones y el reinicio de campos dependientes. | Un selector compuesto es candidato para reutilización. Las variantes de domicilio extranjero, sociedad y lugar del acto requieren conservar sus etiquetas, reglas y mensajes de error. |
| Los flujos repetían parte del estado de generación y el registro de responsables. Compraventa, mutuo y matrimonio aplican validaciones y transiciones distintas. | La navegación, el autosave y la presentación final ya tienen piezas comunes. El estado de generación y las diferencias de cada flujo quedan como candidatos para una refactorización enfocada con cobertura de sus transiciones. |
| El catálogo, la navegación, el historial y las plantillas mantienen listas de tipos y rutas. | Es un candidato a consolidar al incorporar el próximo tipo. Las etiquetas dependen del contexto y la restauración de borradores mantiene rutas de escritura distintas. |

Compruebe los cambios con `./scripts/verify.sh`.
