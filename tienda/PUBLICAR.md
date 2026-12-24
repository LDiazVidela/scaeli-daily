# Publicar Scaeli Daily en Google Play y App Store

La guía técnica detallada está en `app-nativa/LEEME.md`. Esta es la lista corta, en orden. Lo que dice **Vos** lo tiene que hacer Lorenzo (son sus cuentas, claves o pagos).

## Antes de empezar
- La app nativa ya está al día: versión **2.42** (Android `versionCode 35`, iPhone `2.42` build `1`).
- Textos de la ficha: `ficha.md`. Respuestas de los formularios: `formularios.md`. Capturas: `capturas/android` y `capturas/iphone`. Gráfico destacado: `grafico-destacado.png`.
- En la app de las tiendas no aparecen Mercado Pago, PayPal ni los códigos: ahí Scaeli+ se cobra solo con Google Play y App Store.

## Android (primero)

1. **Vos · Cuenta de Google Play.** En https://play.google.com/console, con la cuenta de Scaeli. Se paga una sola vez. Te van a pedir verificar tu identidad (DNI) y un teléfono.
2. **Vos · Firebase.** Agregar la app Android en el proyecto **scaeli** y bajar `google-services.json` a `app-nativa/android/app/` (paso 1 de `app-nativa/LEEME.md`).
3. **Vos · Compilar.** En tu compu, con Android Studio instalado, dentro de `app-nativa`: `npm install` y después `npm run android`. En Android Studio: **Build → Generate Signed App Bundle**. Si creás una llave, guardala con su contraseña en un lugar seguro: sin ella no se puede actualizar nunca más la app (o usá la firma de Google Play, que la guarda por vos).
4. **Vos · Crear la app en Play Console.** Nombre «Scaeli Daily», idioma Español (Latinoamérica), app gratis. Completá la ficha y los formularios copiando de `ficha.md` y `formularios.md` (Seguridad de los datos, Público objetivo 13+ sin marcar menores de 13, Clasificación de contenido, Anuncios: no).
5. **Vos · Prueba cerrada.** Pruebas → Prueba cerrada → crear una lista con los Gmail de los probadores (apuntá a 15 o 16, el mínimo es 12) → subir el `.aab` → enviar a revisión. Cuando la aprueben, copiá el **link para unirse** y mandalo con el mensaje de abajo.
6. **14 días.** Los probadores tienen que quedar anotados y con la app instalada 14 días seguidos, y abrirla de vez en cuando. En esas dos semanas no conviene subir versiones nuevas.
7. **Vos · Producción.** Pasados los 14 días: Panel → **Solicitar acceso a producción**, responder las preguntas (de qué trata la app, cómo la probaron, qué cambió) y, cuando lo aprueben, pasar la versión a Producción.
8. **Scaeli+ en Android (cuando quieras cobrar).** Crear los productos (`formularios.md` → «Compras dentro de la app»), armar RevenueCat (paso 6 de `app-nativa/LEEME.md`) y pasarme las claves públicas (`goog_…`): yo las cargo. Mientras no estén, la pantalla de Scaeli+ dice que las compras todavía no están activas y la app se puede publicar igual.

## iPhone (después)

1. **Vos · Cuenta de Apple Developer** (USD 99 por año) y **una Mac con Xcode** (prestada sirve).
2. **Vos · Entrar con Apple.** Apple lo exige porque la app ofrece entrar con Google. Activalo en Firebase (paso 1.3 de `app-nativa/LEEME.md`) y avisame: yo lo prendo en la app (`APPLE_LISTO`).
3. **Vos · Firebase.** Agregar la app iOS y poner `GoogleService-Info.plist` en Xcode.
4. **Vos · Compilar y subir.** `npm run ios`, en Xcode: Team, **Sign in with Apple**, URL Type con `REVERSED_CLIENT_ID`, probar en un iPhone y **Product → Archive → Distribute App**.
5. **Vos · App Store Connect.** Ficha, privacidad y notas para el revisor: todo está en `ficha.md` y `formularios.md`. Para cobrar Scaeli+ hace falta firmar el acuerdo de apps pagas y cargar la cuenta bancaria.

## Mensaje para los probadores (copiar y pegar)

> ¡Hola! Estoy por publicar **Scaeli Daily**, una app católica para rezar todos los días (Rosario, Evangelio, Horas, examen, con un personaje en pixel art). Google me pide que antes la prueben 12 personas durante 14 días, y me ayudarías un montón.
>
> Es solo con un celular **Android**:
> 1. Abrí este link con tu cuenta de Gmail: [LINK DE LA PRUEBA]
> 2. Tocá **«Unirme a la prueba»** (o «Convertirse en tester»).
> 3. Instalala desde Play Store con el botón que aparece ahí.
> 4. Dejala instalada al menos **14 días** y abrila de vez en cuando (rezar un Avemaría ya cuenta 🙂).
>
> Si algo no anda o se te ocurre una mejora, contame. ¡Gracias y que Dios te bendiga!
