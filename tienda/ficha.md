# Scaeli Daily · ficha de las tiendas

Copiá y pegá. Los límites de caracteres ya están respetados.

## Datos básicos
- **Nombre:** Scaeli Daily
- **Subtítulo (App Store, 30):** Rezar todos los días
- **Categoría:** Estilo de vida (secundaria en Apple: Libros)
- **Idioma principal:** Español (Latinoamérica) · en Apple: Español (México) es el que se ve en Argentina
- **Precio:** gratis, sin publicidad. Compras dentro de la app: **Scaeli+** (suscripción opcional, USD 2,99 por mes o USD 19,99 por año) y donaciones voluntarias (USD 1,99 / 4,99 / 9,99)
- **Términos de uso:** https://daily.scaeli.com.ar/terminos.html
- **Correo de soporte:** scaeli.app@gmail.com
- **Sitio web:** https://daily.scaeli.com.ar/
- **Política de privacidad:** https://daily.scaeli.com.ar/privacidad.html
- **Borrar la cuenta (Google Play):** https://daily.scaeli.com.ar/borrar-cuenta.html
- **Identificador de la app:** `io.github.ldiazvidela.scaelidaily` (no se puede cambiar después de la primera subida)

## Descripción corta (Google Play, 80)
Rosario, Evangelio, Horas y examen del día, con tu personaje en pixel art.

## Palabras clave (App Store, 100)
rosario,evangelio,oración,católica,santos,liturgia,horas,novena,biblia,misa,adoración,examen,fe

## Texto promocional (App Store, 170)
Rezá todos los días: el Evangelio, el Rosario cuenta por cuenta, las Horas y el santo del día. Con tu personaje en pixel art y un grupo de amigos que reza con vos.

## Descripción larga (4000)
Scaeli Daily te acompaña a rezar todos los días, con una app sobria y linda, pensada para jóvenes y para todos.

HOY
• Tu oración de la mañana y de la noche, con tus palabras.
• El Evangelio del día, la hora de la Liturgia de las Horas que toca ahora y el santo del día.
• Tu racha de días con Dios y tu rango, que sube con lo que rezás. Misiones especiales cada semana.
• Mi lucha: elegí un vicio que querés dejar y mirá crecer tu escudo, un día a la vez.

REZAR
• Santo Rosario a pantalla completa, cuenta por cuenta, con la meditación de cada misterio. Podés dejarlo y seguir después.
• Liturgia de las Horas, la Misa de hoy con sus lecturas y la guía del celebrante, y la Palabra del día.
• Lectio Divina y Examen del día en pantalla completa, sin distracciones. La Confesión explicada paso a paso, con tu examen.
• Adoración eucarística: un rato con Jesús para rezar y escribirle.
• Novenas propias día por día (la Virgen de Luján, San Cayetano, el Cura Brochero, Santa Rita, la Divina Misericordia y muchas más) y la Treintena a San José.
• La Biblia completa en dos traducciones católicas (Torres Amat y Platense), con buscador por cita o por palabra.
• Las oraciones de siempre, el santoral de todo el año, tus notas de oración y una biblioteca con Santa Teresa, el Kempis y documentos de la Iglesia.

TU DÍA
• Diarias y hábitos, cada uno con su vela que marca los días seguidos. Más de 120 propuestas de hábitos y virtudes para sumar con un toque.
• Corazones y monedas: lo que rezás suma, y en la Tienda canjeás premios para tu personaje.
• Tareas con aviso, tu diario privado y tus oraciones guardadas.

GRUPO DE PERSEVERANCIA
• Armá un grupo con tus amigos: un fogón donde se ve quién rezó hoy, un desafío por semana, intenciones para rezar unos por otros, aliento y chat. Se puede reportar y bloquear.

TU PERSONAJE
• Un personaje en pixel art a tu medida: edad, piel, pelo, ropa por prendas y estado de vida (laico, consagrado, religioso o sacerdote).
• Fondos y acompañantes, y lo movés y lo agrandás sobre el fondo como más te guste.

SCAELI+ (OPCIONAL)
La oración es gratis siempre. Con Scaeli+ sumás:
• Caminos largos: la Consagración a María en 33 días, los Ejercicios de San Ignacio en 30, un retiro de 7 días, San Marcos entero y los de cada tiempo litúrgico.
• El Rosario guiado con voz y música para rezar.
• Más de diez fondos, ropa y más de quince acompañantes para tu personaje: San Miguel, la Virgen de Luján, el Cura Brochero, Juan Pablo II…
• El cancionero con acordes, hasta 10 grupos, todo tu diario en PDF, tu hoja de confesión en PDF, una pregunta del Catecismo por día y tu progreso en las virtudes.
• El doble de monedas en la Tienda y acceso anticipado al juego Scaeli.
Scaeli+ se cobra por mes o por año y se renueva solo hasta que lo canceles desde tu cuenta de la tienda.

TUS DATOS SON TUYOS
• Entrá con Google o Apple y tenés todo en todos tus dispositivos, o usala sin cuenta.
• Sin publicidad. No vendemos datos. Podés borrar tu cuenta y todo lo tuyo cuando quieras.

Scaeli Daily es parte de Scaeli, junto con el juego Scaeli.

## Novedades de esta versión (500)
Primera versión en las tiendas. Rosario cuenta por cuenta, Evangelio y Horas del día, Lectio, Examen y Confesión, adoración eucarística, novenas, la Biblia completa, grupos de perseverancia con fogón y chat, y tu personaje en pixel art con su ropa, fondos y acompañantes.

## Material gráfico (en esta carpeta)
- `grafico-destacado.png` · 1024×500 (Google Play)
- `capturas/android/01–08.png` · 1080×1920 (Google Play, teléfono; el máximo es 8)
- `capturas/iphone/01–08.png` · 1290×2796 (App Store, iPhone de 6,9")
- Ícono 512×512 para Google Play: `../icons/icon-512.png` · el de 1024 para Apple lo pone Xcode desde el proyecto.

Orden de las capturas: 1 Hoy · 2 Rosario · 3 La Biblia · 4 Lectio en pantalla completa · 5 Rezar · 6 Tu día · 7 Tu personaje · 8 Santo del día.

Capturas de la 2.42 (fecha fija: un jueves de tiempo ordinario, sin avisos de temporada). Se regeneran solas (con `python3 -m http.server 8765` corriendo en la raíz del repo): `node herramientas/capturas_tienda.js` (las 16 capturas y `capturas/revision-scaeli-plus.png`) y `node herramientas/grafico_destacado.js` (el gráfico destacado).
