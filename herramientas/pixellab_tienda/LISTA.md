# PixelLab para la Tienda de la 2.55 · la lista de imágenes

30/12/2026. **No se generó nada.** Son 75 generaciones (como en tu propuesta), sin animación: todo de frente y quieto.
Cuando digas, se generan en este orden: primero el pack de Cuaresma y Pascua (tiene que estar antes del Miércoles de Ceniza, el 10 de febrero de 2027).

Cómo se cuentan: con «Edit image · Pixen» cada intento gasta 1 generación. Cuento 4 o 5 intentos por dibujo, porque casi nunca sale bien
al primero. Si algo sale bien antes, sobra.

Reglas para todos los dibujos:
- El mismo estilo chibi pixel art de los dibujos de Daily, de frente, quieto, sin animación, fondo transparente.
- Los personajes van con cara y con pelo (nada de pelados). Las cantidades se piden exactas («exactly one», «exactly three»).
- Nada de logos, marcas ni letras.
- Los dibujos de personajes no se hacen con código: solo PixelLab (y Gemini para pasar la ropa a cada peinado, como siempre).

## 1 · Pack de Cuaresma y Pascua · `pack_cuaresma_2027` · 13 generaciones

| # | Archivo | Qué | Cómo | Gen. |
|---|---|---|---|---|
| 1 | `m_cuaresma.png` | Ropa de él | Edit image · Pixen 128×128 sobre `pixellab_ropa/m_base.png` | 4 |
| 2 | `f_cuaresma.png` | Ropa de ella | Edit image · Pixen 128×128 sobre `pixellab_ropa/f_base.png` | 4 |
| 3 | `fondo_pascua.png` | Fondo | Create image 344×192, con `assets/ilus/daily_fon_emaus.png` de referencia de estilo | 3 |
| 4 | `marco_cuaresma.png` | Marco del personaje (se usa en 9 partes, como un borde) | Create image 128×128, fondo transparente | 2 |

Pedidos:
1. `The SAME young man as the reference, same face, hair, skin and pose, now wearing a plain purple hooded sweatshirt (Lent purple) with exactly one small white wooden cross printed on the chest, beige trousers and brown boots. Front view, standing still, transparent background.`
2. `The SAME young woman as the reference, same face, hair, skin and pose, now wearing a long purple cardigan over a white blouse with exactly one small white wooden cross pendant, a beige long skirt and brown boots. Front view, standing still, transparent background.`
3. `Pixel art landscape at dawn: a rocky garden path leading to an empty tomb carved in the rock, its round stone rolled aside, soft golden light coming out of the tomb, exactly three small crosses on a distant hill, white lilies in the foreground, no people.`
4. `Pixel art square frame border, empty transparent center: dry thorny branches in purple and dark brown that blossom into white lilies at the four corners, thin gold inner line.`

## 2 · Pack de Pentecostés · `pack_pentecostes_2027` · 13 generaciones

| # | Archivo | Qué | Cómo | Gen. |
|---|---|---|---|---|
| 5 | `m_pentecostes.png` | Ropa de él | Edit image · Pixen 128×128 sobre `pixellab_ropa/m_base.png` | 4 |
| 6 | `f_pentecostes.png` | Ropa de ella | Edit image · Pixen 128×128 sobre `pixellab_ropa/f_base.png` | 4 |
| 7 | `fondo_cenaculo.png` | Fondo | Create image 344×192 | 3 |
| 8 | `marco_pentecostes.png` | Marco del personaje | Create image 128×128, fondo transparente | 2 |

Pedidos:
5. `The SAME young man as the reference, same face, hair, skin and pose, now wearing a red zip jacket with exactly one small white dove embroidered on the chest, a white t-shirt, dark jeans and white sneakers. Front view, standing still, transparent background.`
6. `The SAME young woman as the reference, same face, hair, skin and pose, now wearing a red long cardigan with exactly one small white dove brooch, a white blouse, dark jeans and white sneakers. Front view, standing still, transparent background.`
7. `Pixel art interior of the upper room of Pentecost: stone walls, exactly two arched windows with evening light, a long wooden table, small tongues of fire floating in the air, exactly one white dove descending in a beam of light, no people.`
8. `Pixel art square frame border, empty transparent center: red and orange flames with gold edges running around the border, exactly one small white dove at the top center.`

## 3 · Trajes de santos · 20 generaciones (5 cada uno)

Son como los de la fiesta de Todos los Santos: el santo tal cual, hábito incluido, y se pueden usar con cualquier estado de vida.
Cada santo trae su propio pelo, así que no se pasa por cada peinado.

| # | Producto | Archivo | Cómo | Gen. |
|---|---|---|---|---|
| 9 | `traje_san_francisco` | `m_francisco.png` | Edit image · Pixen 128×128 sobre `pixellab_ropa/m_base.png` (cara de él) | 5 |
| 10 | `traje_santa_teresita` | `f_teresita.png` | Edit image · Pixen 128×128 sobre `pixellab_ropa/f_base.png` (cara de ella) | 5 |
| 11 | `traje_carlo_acutis` | `m_carlo.png` | Edit image · Pixen 128×128 sobre `pixellab_ropa/m_base.png` | 5 |
| 12 | `traje_juan_pablo_ii` | `m_jp2.png` | Edit image · Pixen 128×128 sobre `pixellab_ropa/m_base.png` | 5 |

Pedidos:
9. `The SAME young man as the reference, same face and skin, dressed as Saint Francis of Assisi: a simple brown Franciscan habit with the hood down, a white rope belt with exactly three knots, a small wooden tau cross on a cord, sandals, short brown hair and a short brown beard, holding exactly one small white dove in one hand. Front view, standing still, transparent background.`
10. `The SAME young woman as the reference, same face and skin, dressed as Saint Therese of Lisieux: brown Carmelite habit, a white cape, a black veil over a white wimple, holding a small crucifix and a bouquet of exactly five pink roses against the chest. Front view, standing still, transparent background.`
11. `The SAME young man as the reference, same face and skin, dressed as Saint Carlo Acutis: a red polo sweatshirt, blue jeans, white sneakers, a dark backpack on both shoulders, wavy dark brown hair, holding a simple rosary in one hand. Front view, standing still, transparent background.`
12. `The SAME young man as the reference, same face, dressed as Saint John Paul II: a white cassock with a white sash, a white zucchetto, a simple silver pectoral cross, holding a tall silver pastoral cross staff in one hand, short grey hair, kind smile. Front view, standing still, transparent background.`

## 4 · Fondos especiales · 20 generaciones (5 cada uno)

Create image 344×192, como los fondos de la 2.34 (`assets/ilus/daily_fon_*.png` de referencia de estilo). Los que ya hay de Luján
(al atardecer, gratis) y del fogón (con la capilla, en Grupo) no sirven para vender porque son casi iguales: estos se piden distintos.

| # | Producto | Archivo | Gen. |
|---|---|---|---|
| 13 | `fondo_lujan` | `fon_lujan_noche.png` | 5 |
| 14 | `fondo_ermita` | `fon_ermita.png` | 5 |
| 15 | `fondo_montana` | `fon_montana.png` | 5 |
| 16 | `fondo_fogon_noche` | `fon_fogon_noche.png` | 5 |

Pedidos:
13. `Pixel art night scene: the gothic basilica of Lujan in Argentina, with exactly two tall spires, lit in warm light, a crowd of tiny pilgrims with candles walking toward it on the road, starry dark blue sky.`
14. `Pixel art landscape at golden hour: a small white stone chapel with exactly one bell in a little bell gable, on a hill of the Cordoba sierras in Argentina, dry grass, a few carob trees, a dirt path leading to the door.`
15. `Pixel art landscape: the summit of a high Andes mountain with exactly one large wooden cross on the top, a sea of clouds below, bright morning sky, a rocky trail in the foreground.`
16. `Pixel art night scene: a youth campsite in the woods, exactly three small tents, a campfire in the center with logs around it, exactly one acoustic guitar leaning on a log, a starry sky with the Milky Way, no people.`

## 5 · Insignias de bienhechor · 9 generaciones (3 cada una)

Create image 32×32, con `assets/iconos/donar.png` de referencia de estilo (los íconos pixel de la app).

| # | Producto | Archivo | Gen. |
|---|---|---|---|
| 17 | `apoyo_semilla` | `bien_semilla.png` | 3 |
| 18 | `apoyo_pan` | `bien_pan.png` | 3 |
| 19 | `apoyo_cosecha` | `bien_cosecha.png` | 3 |

Pedidos:
17. `Pixel art badge icon: a round green medal with exactly one small sprouting seed with two leaves in the center, thin gold rim, transparent background.`
18. `Pixel art badge icon: a round golden-brown medal with exactly one small round loaf of bread in the center, thin gold rim, transparent background.`
19. `Pixel art badge icon: a round shiny gold medal with exactly three golden wheat ears tied together in the center, thin gold rim, transparent background.`

## Total

| Contenido | Gen. |
|---|---|
| Pack de Cuaresma y Pascua | 13 |
| Pack de Pentecostés | 13 |
| Trajes de santos (4) | 20 |
| Fondos especiales (4) | 20 |
| Insignias (3) | 9 |
| **Total** | **75** |

Lo que no gasta: los colores del pantalón (se tiñen con la paleta, ya están a la venta con monedas), los colores de pelo (gratis desde la 2.38),
y la ropa de los packs en cada peinado (Gemini + `peinados.py`, como siempre).

## Productos para la consola de Google Play (y RevenueCat)

| Id | Tipo | Argentina | Afuera |
|---|---|---|---|
| `pack_cuaresma_2027` | No consumible | $3.000 | USD 1,99 |
| `pack_pentecostes_2027` | No consumible | $3.000 | USD 1,99 |
| `traje_san_francisco` | No consumible | $1.500 | USD 0,99 |
| `traje_santa_teresita` | No consumible | $1.500 | USD 0,99 |
| `traje_carlo_acutis` | No consumible | $1.500 | USD 0,99 |
| `traje_juan_pablo_ii` | No consumible | $1.500 | USD 0,99 |
| `fondo_lujan` | No consumible | $1.000 | USD 0,99 |
| `fondo_ermita` | No consumible | $1.000 | USD 0,99 |
| `fondo_montana` | No consumible | $1.000 | USD 0,99 |
| `fondo_fogon_noche` | No consumible | $1.000 | USD 0,99 |
| `apoyo_semilla` | Consumible | $1.500 | USD 0,99 |
| `apoyo_pan` | Consumible | $5.000 | USD 2,99 |
| `apoyo_cosecha` | Consumible | $15.000 | USD 9,99 |

En Play Console: Monetizar → Productos → Productos integrados en la app, con estos ids y el precio en pesos fijado a mano.
En RevenueCat: los mismos ids como productos (los cosméticos «Non-consumable», los de apoyo «Consumable»), y las claves públicas en
`js/nativo.js` (`RC_CLAVES`). Mientras no estén, en la app los botones de compra quedan en «…».
