// Valores aproximados por 100 g. nombre|kcal|prot|carb|grasa|costo(1-3)|etiquetas|porción g|nombre porción
// Etiquetas: c carne, p pescado, m marisco, l lácteo, g gluten, e huevo, n frutos secos, s soya, k cerdo
const R = `
egg|Huevo entero|143|12.6|.7|9.5|1|e|50|1 unidad
eggw|Clara de huevo|52|10.9|.7|.2|1|e|33|1 clara
chicken|Pechuga de pollo cocida|165|31|0|3.6|2|c|120|1 filete
thigh|Muslo de pollo cocido|209|26|0|10.9|1|c|100|1 pieza
beef|Carne molida magra cocida|217|26|0|12|2|c|100|1 porción
steak|Bistec de res magro|190|29|0|8|3|c|120|1 filete
pork|Lomo de cerdo cocido|182|27|0|7.5|2|ck|110|1 filete
turkey|Jamón de pavo|104|17|4|2|2|c|30|1 rebanada
tuna|Atún en agua|116|25.5|0|.8|1|p|100|1 lata escurrida
sardine|Sardinas en lata|208|24.6|0|11.5|1|p|90|1 lata
tilapia|Tilapia cocida|128|26|0|2.7|2|p|120|1 filete
salmon|Salmón cocido|206|22|0|12|3|p|120|1 filete
shrimp|Camarones cocidos|99|24|.2|.3|3|m|100|1 porción
tofu|Tofu firme|144|15|3.5|8.7|2|s|100|1 porción
soytex|Soya texturizada seca|330|50|33|1.2|1|s|30|½ taza
beans|Frijoles cocidos|127|8.7|22.8|.5|1||130|¾ taza
refried|Frijoles licuados o fritos|150|6.5|20|5|1||100|½ taza
lentil|Lentejas cocidas|116|9|20|.4|1||150|¾ taza
chickpea|Garbanzos cocidos|164|8.9|27.4|2.6|1||130|¾ taza
rice|Arroz blanco cocido|130|2.7|28.2|.3|1||150|1 taza
brice|Arroz integral cocido|112|2.6|23.5|.9|1||150|1 taza
casam|Casamiento|150|5|25|3.5|1||180|1 taza
tortilla|Tortilla de maíz|218|5.7|44.6|2.9|1||30|1 delgada
tortsv|Tortilla salvadoreña|215|5|44|2.5|1||70|1 unidad
pupbean|Pupusa de frijol con queso|235|9|31|8.5|1|l|120|1 unidad
puprev|Pupusa revuelta|255|10.5|28|11|1|clk|120|1 unidad
tamal|Tamal de pollo|175|6|20|8|1|c|180|1 unidad
curtido|Curtido|25|1|5|.2|1||60|½ taza
plantain|Plátano maduro cocido|122|1.3|31.9|.4|1||120|½ unidad
friedpl|Plátano frito|210|1.3|35|8|1||120|1 porción
yuca|Yuca cocida|159|1.4|38|.3|1||130|1 taza
potato|Papa cocida|87|1.9|20.1|.1|1||150|1 mediana
sweetp|Camote cocido|86|1.6|20|.1|1||150|1 mediano
corn|Elote cocido|96|3.4|21|1.5|1||100|1 unidad
oats|Avena en hojuelas|379|13.2|67.7|6.5|1||40|½ taza
wbread|Pan integral|247|13|41|3.4|1|g|30|1 rebanada
bread|Pan blanco|265|9|49|3.2|1|g|28|1 rebanada
french|Pan francés|275|9|55|2.5|1|g|50|1 unidad
pasta|Pasta cocida|158|5.8|30.9|.9|1|g|150|1 taza
cereal|Cereal de maíz|357|7.5|84|.4|2||30|1 taza
granola|Granola|471|10|64|20|2|gn|40|⅓ taza
quinoa|Quinoa cocida|120|4.4|21.3|1.9|3||150|1 taza
wheatt|Tortilla de harina|306|8|50|8|1|g|45|1 unidad
milk|Leche entera|61|3.2|4.8|3.3|1|l|240|1 vaso
smilk|Leche descremada|34|3.4|5|.1|1|l|240|1 vaso
soymilk|Bebida de soya|45|3.3|3|1.8|2|s|240|1 vaso
greek|Yogur griego natural|73|10|4|2|2|l|170|1 vaso
yogurt|Yogur natural|61|3.5|4.7|3.3|1|l|170|1 vaso
fcheese|Queso fresco|265|18|3|20|1|l|30|1 rebanada
cuajada|Cuajada|155|15|4|9|1|l|60|1 porción
cottage|Requesón o cottage|98|11|3.4|4.3|2|l|100|½ taza
mozz|Queso mozzarella|280|22|3|20|2|l|30|1 rebanada
cream|Crema|200|2.5|4|19|1|l|15|1 cda
whey|Proteína de suero|400|80|8|6|3|l|30|1 medida
banana|Banano|89|1.1|22.8|.3|1||118|1 unidad
apple|Manzana|52|.3|13.8|.2|2||180|1 unidad
orange|Naranja|47|.9|11.8|.1|1||150|1 unidad
papaya|Papaya|43|.5|10.8|.3|1||150|1 taza
mango|Mango|60|.8|15|.4|1||165|1 taza
pine|Piña|50|.5|13|.1|1||165|1 taza
melon|Sandía|30|.6|7.6|.2|1||150|1 taza
berry|Fresas|32|.7|7.7|.3|2||150|1 taza
guava|Guayaba|68|2.6|14.3|1|1||100|1 unidad
grape|Uvas|69|.7|18|.2|2||100|1 taza
avocado|Aguacate|160|2|8.5|14.7|2||70|½ unidad
tomato|Tomate|18|.9|3.9|.2|1||120|1 unidad
cucumber|Pepino|15|.7|3.6|.1|1||100|½ unidad
lettuce|Lechuga|15|1.4|2.9|.2|1||50|1 taza
cabbage|Repollo|25|1.3|5.8|.1|1||90|1 taza
carrot|Zanahoria|41|.9|9.6|.2|1||60|1 unidad
broccoli|Brócoli cocido|35|2.4|7.2|.4|2||100|1 taza
guisquil|Güisquil o chayote|24|.6|5.1|.5|1||130|1 taza
spinach|Espinaca o mora|23|2.9|3.6|.4|1||60|2 tazas
onion|Cebolla|40|1.1|9.3|.1|1||50|½ unidad
pepper|Chile verde o pimiento|26|1|6|.3|1||80|1 unidad
veg|Vegetales mixtos cocidos|60|3|12|.4|1||120|1 taza
peanut|Maní|567|25.8|16|49|1|n|28|1 puñado
pbutter|Mantequilla de maní|588|25|20|50|2|n|16|1 cda
almond|Almendras|579|21|22|50|3|n|28|1 puñado
chia|Semillas de chía|486|17|42|31|2||12|1 cda
oil|Aceite vegetal|884|0|0|100|1||5|1 cdta
olive|Aceite de oliva|884|0|0|100|2||14|1 cda
butter|Mantequilla|717|.9|.1|81|1|l|10|1 cdta
mayo|Mayonesa|680|1|1|75|1|e|14|1 cda
sugar|Azúcar|387|0|100|0|1||4|1 cdta
honey|Miel|304|.3|82|0|1||20|1 cda
coffee|Café negro|2|.1|0|0|1||240|1 taza
soda|Gaseosa|42|0|10.6|0|1||355|1 lata
juice|Jugo de naranja|45|.7|10.4|.2|1||240|1 vaso
horchata|Horchata|75|1|15|1.3|1||240|1 vaso
beer|Cerveza|43|.5|3.6|0|2|g|355|1 lata
choco|Chocolate oscuro|546|5|61|31|2|l|20|2 cuadros
semita|Semita o pan dulce|380|6|62|12|1|gle|70|1 pieza
fries|Papas fritas|312|3.4|41|15|1||110|1 porción
friedch|Pollo frito|265|22|9|16|2|cg|130|1 pieza
pizza|Pizza de queso|266|11|33|10|2|gl|107|1 rebanada
burger|Hamburguesa sencilla|255|13|29|10|2|cgl|120|1 unidad
hotdog|Hot dog|247|10|18|15|1|cgk|100|1 unidad`;
export const FOODS = R.trim().split('\n').map(l => { const [id, name, k, p, c, f, cost, t, g, un] = l.split('|'); return { id, name, k: +k, p: +p, c: +c, f: +f, cost: +cost, tags: t, g: +g, un }; });
// Comidas sugeridas: tipo | nombre | alimento:gramos
const M = `
b|Huevos, frijoles y tortilla|egg:100,refried:100,tortilla:60,tomato:60
b|Avena con banano y maní|oats:50,milk:240,banana:118,peanut:15
b|Avena de soya con papaya|oats:50,soymilk:240,papaya:150,chia:12
b|Plátano, cuajada y huevo|plantain:120,cuajada:80,egg:50
b|Pan integral con huevo y aguacate|wbread:60,egg:100,avocado:50,tomato:60
b|Yogur griego con fruta y avena|greek:200,oats:30,berry:100,honey:10
b|Tortillas con frijoles y aguacate|tortilla:90,beans:130,avocado:60,tomato:60
l|Pollo, arroz y ensalada|chicken:130,rice:180,cabbage:90,tomato:60,oil:5
l|Sopa de lentejas con arroz|lentil:260,rice:100,carrot:60,onion:30,oil:5
l|Carne molida con papa y vegetales|beef:120,potato:200,veg:120
l|Atún con arroz y pepino|tuna:120,rice:180,cucumber:100,avocado:50
l|Casamiento con pollo|casam:200,thigh:120,cabbage:90
l|Pasta con pollo y tomate|pasta:220,chicken:120,tomato:120,olive:7
l|Garbanzos con arroz y verduras|chickpea:180,rice:130,veg:120,olive:7
l|Soya guisada con arroz|soytex:45,rice:180,tomato:80,pepper:60,oil:5
d|Pupusas de frijol con queso y curtido|pupbean:240,curtido:90,egg:50
d|Tilapia con yuca y ensalada|tilapia:150,yuca:130,lettuce:50,tomato:80,oil:5
d|Huevos con vegetales y tortilla|egg:150,veg:120,tortilla:60
d|Tacos de pollo|tortilla:90,chicken:120,onion:30,tomato:60,avocado:50
d|Frijoles, arroz y aguacate|beans:200,rice:130,avocado:70,cabbage:60
d|Tofu salteado con arroz|tofu:180,rice:150,broccoli:100,oil:5
d|Sardinas con papa y ensalada|sardine:90,potato:200,lettuce:50,tomato:80
b|Casamiento con huevo y crema|casam:180,egg:100,cream:15
b|Tostadas con cuajada y papaya|wbread:60,cuajada:80,papaya:150
b|Batido de avena, banano y maní|milk:240,oats:40,banana:118,peanut:15
b|Frijoles, plátano y tofu|refried:100,plantain:100,tofu:100,tortilla:60
l|Tilapia con arroz y ensalada|tilapia:150,rice:180,lettuce:50,tomato:60,oil:5
l|Bistec con yuca y curtido|steak:130,yuca:150,curtido:60
l|Lomo de cerdo con camote|pork:120,sweetp:200,veg:120
l|Tofu con arroz y güisquil|tofu:180,rice:180,guisquil:130,oil:5
d|Pollo con papa y brócoli|chicken:130,potato:220,broccoli:100,oil:5
d|Ensalada de atún con garbanzos|tuna:100,chickpea:130,tomato:80,cucumber:80,olive:7
d|Lentejas con huevo y tortilla|lentil:200,egg:50,tortilla:60,tomato:60
d|Carne molida con frijoles y tortilla|beef:100,beans:130,tortilla:60,tomato:60
s|Tofu con piña|tofu:100,pine:165
s|Pan con frijoles y aguacate|wbread:30,refried:80,avocado:40
s|Cuajada con guayaba|cuajada:80,guava:100
s|Atún con tortilla|tuna:60,tortilla:30
s|Banano con mantequilla de maní|banana:118,pbutter:20
s|Yogur griego con guayaba|greek:170,guava:100
s|Licuado de banano y leche|milk:240,banana:118,oats:20
s|Huevos duros y fruta|egg:100,orange:150
s|Maní y manzana|peanut:28,apple:180
s|Garbanzos tostados|chickpea:100,oil:3
s|Batido de proteína|whey:30,banana:118
s|Elote con frijoles|corn:100,beans:80`;
export const MEALS = M.trim().split('\n').map(l => { const [t, name, it] = l.split('|'); return { t, name, items: it.split(',').map(x => { const [id, g] = x.split(':'); return { id, g: +g }; }) }; });
// Bebidas del menú: casi sin calorías. caf: solo mañana y nunca por defecto.
export const DRINKS = { water: 'Agua', lemon: 'Agua con limón', mineral: 'Agua mineral con limón', jamaica: 'Fresco de jamaica', herbal: 'Té de manzanilla o canela', coffee: 'Café negro', tea: 'Té verde o negro' };
export const DEFDR = ['water', 'lemon', 'jamaica', 'herbal'];
// Alimentos que contienen a otros: si no comes frijoles, tampoco casamiento.
const INC = { casam: ['rice', 'beans'], refried: ['beans'], pupbean: ['beans', 'fcheese'], puprev: ['beans', 'pork', 'fcheese'], tamal: ['chicken'], eggw: ['egg'], mayo: ['egg'], friedpl: ['plantain'], fries: ['potato'], horchata: ['rice'], pbutter: ['peanut'], burger: ['beef'], juice: ['orange'] };
export const avoided = (id, av = []) => av.includes(id) || (INC[id] || []).some(x => av.includes(x));
export const MT = { b: 'Desayuno', l: 'Almuerzo', d: 'Cena', s: 'Meriendas' };
export const DIET = { veg: 'Vegetariana', vegan: 'Vegana', nolact: 'Sin lactosa', nogluten: 'Sin gluten', nonuts: 'Sin frutos secos', noegg: 'Sin huevo', nofish: 'Sin pescado ni mariscos', nopork: 'Sin cerdo' };
const BAN = { veg: 'cpmk', vegan: 'cpmkle', nolact: 'l', nogluten: 'g', nonuts: 'n', noegg: 'e', nofish: 'pm', nopork: 'k' };
export const allowed = (f, diet = []) => !diet.some(d => [...BAN[d]].some(t => f.tags?.includes(t)) || d === 'vegan' && f.id === 'honey');
// Preparación: nombre|paso;paso
const PR = `
Huevos, frijoles y tortilla|Calienta los frijoles;Cocina los huevos con poco aceite, revueltos o estrellados, hasta que cuajen;Sirve con tomate picado y tortilla caliente
Avena con banano y maní|Cocina la avena en la leche a fuego medio 5 minutos, moviendo;Apaga cuando espese;Agrega banano en rodajas y maní
Avena de soya con papaya|Cocina la avena en la bebida de soya 5 minutos;Mezcla la chía;Sirve con papaya en cubos
Plátano, cuajada y huevo|Hierve el plátano con cáscara 15 minutos;Cocina los huevos a tu gusto;Sirve con la cuajada
Pan integral con huevo y aguacate|Tuesta el pan;Machaca el aguacate con limón y una pizca de sal;Pon encima el huevo cocido y el tomate
Yogur griego con fruta y avena|Pon el yogur en un tazón;Agrega fresas y avena;Termina con la miel
Tortillas con frijoles y aguacate|Calienta frijoles y tortillas;Unta los frijoles;Agrega aguacate y tomate con limón
Casamiento con huevo y crema|Sofríe el casamiento 5 minutos;Cocina los huevos aparte;Sirve con la crema encima
Tostadas con cuajada y papaya|Tuesta el pan;Reparte la cuajada encima;Acompaña con papaya
Batido de avena, banano y maní|Remoja la avena en la leche 5 minutos;Licúa todo hasta que quede cremoso;Tómalo recién hecho
Frijoles, plátano y tofu|Dora el tofu en cubos 6 minutos;Calienta los frijoles y el plátano cocido;Sirve con tortilla
Pollo, arroz y ensalada|Sazona el pollo con ajo, limón y comino;Cocínalo a la plancha 6 a 7 minutos por lado, sin partes rosadas;Mezcla repollo y tomate con limón y sirve con arroz
Sopa de lentejas con arroz|Sofríe cebolla y zanahoria en el aceite;Agrega las lentejas cocidas y agua, hierve 10 minutos;Sirve con el arroz
Carne molida con papa y vegetales|Dora la carne con ajo y cebolla hasta que no quede rosada;Agrega papa cocida en cubos;Suma los vegetales y tapa 5 minutos
Atún con arroz y pepino|Escurre el atún;Mézclalo con pepino, limón y pimienta;Sirve con arroz y aguacate
Casamiento con pollo|Cocina el pollo a la plancha o al horno hasta que no quede rosado;Calienta el casamiento;Acompaña con repollo y limón
Pasta con pollo y tomate|Cocina la pasta;Saltea el pollo en tiras hasta que esté bien cocido;Agrega tomate y aceite de oliva, y mezcla con la pasta
Garbanzos con arroz y verduras|Saltea las verduras en el aceite;Agrega los garbanzos y especias 5 minutos;Sirve con arroz
Soya guisada con arroz|Remoja la soya en agua caliente 10 minutos y exprímela;Sofríe tomate y chile;Agrega la soya, sazona y cocina 8 minutos
Tilapia con arroz y ensalada|Sazona con limón y ajo;Cocina 3 a 4 minutos por lado, hasta que se separe en láminas;Sirve con arroz y ensalada
Bistec con yuca y curtido|Cocina la yuca hasta que esté suave;Asa el bistec a fuego alto 3 a 4 minutos por lado;Sirve con curtido
Lomo de cerdo con camote|Hierve o asa el camote;Cocina el lomo 5 minutos por lado y déjalo reposar 3 minutos;Acompaña con vegetales
Tofu con arroz y güisquil|Dora el tofu en el aceite;Hierve el güisquil 12 minutos;Sirve con arroz y salsa de tomate
Pupusas de frijol con queso y curtido|Cocina las pupusas en comal con poco aceite, 4 minutos por lado;Haz el huevo cocido;Sirve con bastante curtido
Tilapia con yuca y ensalada|Hierve la yuca hasta que esté suave;Cocina la tilapia 3 a 4 minutos por lado;Sirve con lechuga, tomate y limón
Huevos con vegetales y tortilla|Saltea los vegetales 4 minutos;Agrega los huevos batidos y mueve hasta que cuajen;Sirve con tortilla
Tacos de pollo|Desmenuza el pollo cocido y caliéntalo con cebolla;Calienta las tortillas;Rellena y agrega tomate y aguacate
Frijoles, arroz y aguacate|Calienta frijoles y arroz;Pica el repollo con limón;Sirve todo con aguacate
Tofu salteado con arroz|Dora el tofu a fuego alto;Agrega el brócoli 4 minutos;Sirve con arroz
Sardinas con papa y ensalada|Hierve la papa;Abre y escurre las sardinas;Sirve con lechuga, tomate y limón
Pollo con papa y brócoli|Cocina el pollo a la plancha hasta que no quede rosado;Hierve la papa y agrega el brócoli los últimos 4 minutos;Termina con el aceite y pimienta
Ensalada de atún con garbanzos|Escurre atún y garbanzos;Pica tomate y pepino;Mezcla con aceite de oliva y limón
Lentejas con huevo y tortilla|Calienta las lentejas con tomate picado;Cocina el huevo a tu gusto;Sirve con tortilla
Carne molida con frijoles y tortilla|Dora la carne con ajo hasta que no quede rosada;Agrega tomate y cocina 5 minutos;Sirve con frijoles y tortilla
Garbanzos tostados|Seca bien los garbanzos;Mézclalos con aceite y paprika;Hornea a 200 °C unos 25 minutos, o tuesta en sartén
Licuado de banano y leche|Licúa todo con hielo;Tómalo recién hecho
Batido de proteína|Mezcla la proteína con 300 ml de agua;Acompaña con el banano o licúalo todo
Elote con frijoles|Hierve el elote 10 minutos;Calienta los frijoles y sirve
Huevos duros y fruta|Hierve los huevos 10 minutos;Pásalos por agua fría y pélalos;Acompaña con la naranja`;
export const PREP = Object.fromEntries(PR.trim().split('\n').map(l => { const [a, b] = l.split('|'); return [a, b.split(';')]; }));
