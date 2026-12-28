'use strict';
const ULKE = {
vatan:   { ad: 'Vatan', tr: 0, renk: '#e23b3b', txt: 'Körfezin çevresindeki bereketli ovalar, sedir ormanlı dağlar ve yüksek yayla.' },
dranova: { ad: 'Dranova', tr: 1, renk: '#6f9bd8', jet: ['mig29', 'su35', 'f16'], txt: 'Göller ve kara çam ormanları ülkesi. Füze katarları ağaçların arasında saklanır.' },
brenok:  { ad: 'Brenok', tr: 1, renk: '#a9b6c9', jet: ['su35', 'su57', 'mig29'], txt: 'Karlı doruklar ve dar vadiler. Rampaları geçitlerin hemen ardında.' },
ustrak:  { ad: 'Ustrak', tr: 1, renk: '#dd9a45', jet: ['j10', 'j35', 'j20'], txt: 'Kızıl kayalıklar, ak tuz gölü, kum denizi. Deniz filosu Kumburun’da yatar.' }
};
const YER = {
sahinkaya: { ad: 'Şahinkaya Ana Üssü', kisa: 'Şahinkaya', k: 'us', u: 'vatan', x: 113000, z: 97000, hdg: 62, len: 3200, w: 50, r: 2500, onem: 3, txt: 'Hava kuvvetlerinin kalbi.' },
aydinkale: { ad: 'Aydınkale', k: 'sehir', u: 'vatan', baskent: 1, buyuk: 1, x: 97000, z: 68000, r: 4600, onem: 3, txt: 'Ülkenin en kalabalık şehri. İki yakası Karasu Köprüsü ile bağlanır.' },
korfez:    { ad: 'Körfezkent Limanı', kisa: 'Liman', k: 'liman', u: 'vatan', x: 59000, z: 81600, r: 1300, yon: 190, off: 520, onem: 2, txt: 'Yakıtın ve tahılın girdiği kapı.' },
korfezkent:{ ad: 'Körfezkent', k: 'sehir', u: 'vatan', x: 61500, z: 76200, r: 2900, kot: 32, onem: 2 },
rafineri:  { ad: 'Körfez Rafinerisi', k: 'rafineri', u: 'vatan', x: 42000, z: 78200, r: 1100, kot: 18, onem: 3, txt: 'Ülkenin yakıtının yarısı burada damıtılır.' },
santral:   { ad: 'Ilıca Santrali', k: 'santral', u: 'vatan', x: 80500, z: 88500, r: 800, kot: 16, onem: 2, txt: 'Aydınkale’nin ışığı.' },
karasu:    { ad: 'Karasu Barajı', k: 'baraj', u: 'vatan', x: 125000, z: 41000, r: 900, onem: 3, txt: 'Gövdesi yıkılırsa ova su altında kalır.' },
karasuk:   { ad: 'Karasu Köprüsü', k: 'kopru', u: 'vatan', x: 95200, z: 72000, r: 450, hdg: 0, len: 330, onem: 2 },
yayla:     { ad: 'Yayla İleri Üssü', kisa: 'Yayla', k: 'us', u: 'vatan', ileri: 1, x: 88000, z: 5000, hdg: 96, len: 2400, w: 42, r: 1800, onem: 2, txt: 'Bulutların üstündeki ileri üs.' },
meselik:   { ad: 'Meşelik Cephaneliği', k: 'depo', u: 'vatan', x: 129000, z: 113000, r: 900, onem: 2 },
kalkan:    { ad: 'Kalkan Harekât Merkezi', kisa: 'Kalkan', k: 'komuta', u: 'vatan', x: 110500, z: 78500, r: 700, onem: 3, txt: 'Bütün radarların gördüğü burada birleşir.' },
kartaltepe:{ ad: 'Kartaltepe Radarı', k: 'radar', u: 'vatan', x: 71500, z: -14500, r: 260, onem: 2, txt: 'Sınırın gözü.' },
defne:     { ad: 'Defne Adası Radarı', k: 'radar', u: 'vatan', x: -19500, z: 92500, r: 260, onem: 1, txt: 'Denizden alçak geleni ilk gören.' },
derekent:  { ad: 'Derekent', k: 'sehir', u: 'vatan', x: 34000, z: 27000, r: 1500, onem: 1 },
sarnic:    { ad: 'Sarnıç', k: 'sehir', u: 'vatan', x: 15500, z: 62500, r: 1250, onem: 1 },
camlibel:  { ad: 'Çamlıbel', k: 'sehir', u: 'vatan', x: 108000, z: 26000, r: 1100, onem: 1 },
cevizli:   { ad: 'Cevizli', k: 'sehir', u: 'vatan', x: 73000, z: 47000, r: 1300, onem: 1 },
harmanli:  { ad: 'Harmanlı', k: 'sehir', u: 'vatan', x: 95000, z: 112000, r: 1500, onem: 1 },
tuzburnu:  { ad: 'Tuzburnu', k: 'sehir', u: 'vatan', x: 21000, z: 117500, r: 1100, onem: 1 },
kartalg:   { ad: 'Kartal Geçidi', k: 'gecit', u: 'vatan', x: 57500, z: -27000, r: 0 },
ruzgarg:   { ad: 'Rüzgâr Geçidi', k: 'gecit', u: 'vatan', x: 113500, z: -32500, r: 0 },
ustra:     { ad: 'Ustra', k: 'sehir', u: 'ustrak', baskent: 1, buyuk: 1, x: -92000, z: 12000, r: 3300, onem: 2 },
kumburun:  { ad: 'Kumburun Deniz Üssü', kisa: 'Kumburun', k: 'liman', u: 'ustrak', x: -62000, z: 30500, r: 1400, yon: 168, off: 560, onem: 3 },
aktuz:     { ad: 'Aktuz Hava Üssü', kisa: 'Aktuz', k: 'us', u: 'ustrak', tuz: 1, x: -126000, z: 6000, hdg: 142, len: 3400, w: 55, r: 2800, onem: 3 },
kizilova:  { ad: 'Kızılova Füze Alanı', kisa: 'Kızılova', k: 'fuze', u: 'ustrak', x: -50000, z: -7000, r: 750, onem: 3 },
yilankaya: { ad: 'Yılankaya Füze Alanı', kisa: 'Yılankaya', k: 'fuze', u: 'ustrak', x: -84000, z: -28000, r: 700, onem: 3 },
alaz:      { ad: 'Alaz Petrol Sahası', k: 'petrol', u: 'ustrak', x: -112000, z: -33000, r: 1500, onem: 2 },
ustrar:    { ad: 'Ustra Rafinerisi', k: 'rafineri', u: 'ustrak', x: -75000, z: 23000, r: 1100, kot: 60, onem: 2 },
akrepdepo: { ad: 'Çakırtaş Cephaneliği', k: 'depo', u: 'ustrak', x: -66000, z: -14000, r: 900, onem: 2 },
kumkapi:   { ad: 'Kumkapı Köprüsü', k: 'kopru', u: 'ustrak', bogaz: 1, x: -109500, z: 45500, r: 500, onem: 2 },
karaada:   { ad: 'Karaada Radarı', k: 'radar', u: 'ustrak', x: -76000, z: 72000, r: 260, onem: 2 },
ustsam:    { ad: 'Kızılova Hava Savunması', k: 'sam', u: 'ustrak', x: -58500, z: 9000, r: 700, onem: 2 },
yarik:     { ad: 'Yarık Kanyonu', k: 'vadi', u: 'ustrak', x: -97000, z: -9000, r: 0 },
dranov:    { ad: 'Dranov', k: 'sehir', u: 'dranova', baskent: 1, buyuk: 1, x: -52000, z: -110000, r: 3800, onem: 2 },
golova:    { ad: 'Gölova Hava Üssü', kisa: 'Gölova', k: 'us', u: 'dranova', x: -20000, z: -88000, hdg: 72, len: 3000, w: 50, r: 2500, onem: 3 },
soguksu:   { ad: 'Soğuksu Limanı', k: 'liman', u: 'dranova', x: -99000, z: -122500, r: 1300, yon: 350, off: 540, onem: 2 },
camlik:    { ad: 'Karaçamlık Füze Alanı', kisa: 'Karaçamlık', k: 'fuze', u: 'dranova', x: -36000, z: -74000, r: 700, onem: 3 },
kutuk:     { ad: 'Kütükova Füze Alanı', kisa: 'Kütükova', k: 'fuze', u: 'dranova', x: 11000, z: -84000, r: 700, onem: 3 },
demirorman:{ ad: 'Demirorman Cephaneliği', k: 'depo', u: 'dranova', x: -73000, z: -92000, r: 900, onem: 2 },
pakt:      { ad: 'Demir Pakt Karargâhı', k: 'komuta', u: 'dranova', x: -70000, z: -124000, r: 800, onem: 3 },
dransan:   { ad: 'Dranov Santrali', k: 'santral', u: 'dranova', x: -36000, z: -119000, r: 800, onem: 2 },
gozlek:    { ad: 'Gözlek Radarı', k: 'radar', u: 'dranova', x: 5500, z: -66500, r: 260, onem: 2 },
dransam:   { ad: 'Gölova Hava Savunması', k: 'sam', u: 'dranova', x: -7000, z: -96000, r: 700, onem: 2 },
brenna:    { ad: 'Brenna', k: 'sehir', u: 'brenok', baskent: 1, buyuk: 1, x: 104000, z: -78000, r: 3300, onem: 2 },
morkaya:   { ad: 'Morkaya Hava Üssü', kisa: 'Morkaya', k: 'us', u: 'brenok', x: 70000, z: -86000, hdg: 105, len: 2800, w: 48, r: 2300, onem: 3 },
karkapi:   { ad: 'Karkapı Füze Alanı', kisa: 'Karkapı', k: 'fuze', u: 'brenok', x: 88000, z: -60500, r: 700, onem: 3 },
tepeustu:  { ad: 'Tepeüstü Füze Alanı', kisa: 'Tepeüstü', k: 'fuze', u: 'brenok', x: 129000, z: -68000, r: 650, onem: 3 },
derinkaya: { ad: 'Derinkaya Sığınağı', k: 'siginak', u: 'brenok', x: 122000, z: -110000, r: 600, onem: 3 },
brenkom:   { ad: 'Brenok Kuzey Karargâhı', k: 'komuta', u: 'brenok', x: 113500, z: -87000, r: 750, onem: 2 },
komurluk:  { ad: 'Kömürlük Cephaneliği', k: 'depo', u: 'brenok', x: 85000, z: -98000, r: 850, onem: 2 },
sivridag:  { ad: 'Sivridağ Radarı', k: 'radar', u: 'brenok', x: 57000, z: -68000, r: 240, onem: 2 },
brensam:   { ad: 'Morkaya Hava Savunması', k: 'sam', u: 'brenok', x: 76500, z: -74000, r: 650, onem: 2 }
};
YER.m1 = { ad: 'Bağlar Düzü', k: 'mevzi', u: 'vatan', x: 104970, z: 75880, r: 0, hdg: 309, tip: 'ova', gor: 32, yol: 184 };
YER.m2 = { ad: 'Sancak Tepe', k: 'mevzi', u: 'vatan', x: 111500, z: 87250, r: 0, hdg: 311, tip: 'tepe', gor: 41, yol: 3003 };
YER.m3 = { ad: 'Kavaklı Sırt', k: 'mevzi', u: 'vatan', x: 110320, z: 52790, r: 0, hdg: 304, tip: 'tepe', gor: 50, yol: 1910 };
YER.m4 = { ad: 'Meşe Düzü', k: 'mevzi', u: 'vatan', x: 114120, z: 81520, r: 0, hdg: 309, tip: 'ova', gor: 37, yol: 3162 };
YER.m5 = { ad: 'Gözcü Tepe', k: 'mevzi', u: 'vatan', x: 93640, z: 75920, r: 0, hdg: 311, tip: 'tepe', gor: 38, yol: 1823 };
YER.m6 = { ad: 'Sarıçam Sırtı', k: 'mevzi', u: 'vatan', x: 103290, z: 91860, r: 0, hdg: 313, tip: 'tepe', gor: 42, yol: 5353 };
YER.m7 = { ad: 'Harman Yeri', k: 'mevzi', u: 'vatan', x: 99840, z: 72880, r: 0, hdg: 310, tip: 'ova', gor: 34, yol: 2240 };
YER.m8 = { ad: 'Söğütlü', k: 'mevzi', u: 'vatan', x: 105740, z: 81660, r: 0, hdg: 311, tip: 'ova', gor: 33, yol: 3390 };
YER.m9 = { ad: 'Değirmen Tepe', k: 'mevzi', u: 'vatan', x: 119220, z: 53480, r: 0, hdg: 302, tip: 'tepe', gor: 47, yol: 5133 };
YER.m10 = { ad: 'Yelken Burnu', k: 'mevzi', u: 'vatan', x: 62910, z: 79780, r: 0, hdg: 319, tip: 'kiyi', gor: 40, yol: 1577 };
YER.m11 = { ad: 'Tuzla Sırtı', k: 'mevzi', u: 'vatan', x: 62810, z: 85520, r: 0, hdg: 320, tip: 'kiyi', gor: 43, yol: 5741 };
YER.m12 = { ad: 'Kırkpınar', k: 'mevzi', u: 'vatan', x: 68740, z: 84750, r: 0, hdg: 318, tip: 'ova', gor: 38, yol: 1355 };
YER.m13 = { ad: 'Fener Sırtı', k: 'mevzi', u: 'vatan', x: 57910, z: 76950, r: 0, hdg: 319, tip: 'kiyi', gor: 29, yol: 1016 };
YER.m14 = { ad: 'Güneyce', k: 'mevzi', u: 'vatan', x: 65970, z: 74980, r: 0, hdg: 317, tip: 'ova', gor: 35, yol: 2886 };
YER.m15 = { ad: 'Boz Tepe', k: 'mevzi', u: 'vatan', x: 71960, z: 62960, r: 0, hdg: 313, tip: 'tepe', gor: 39, yol: 1353 };
YER.m16 = { ad: 'Zeybek Düzü', k: 'mevzi', u: 'vatan', x: 63240, z: 66870, r: 0, hdg: 316, tip: 'ova', gor: 30, yol: 81 };
YER.m17 = { ad: 'Kekikli', k: 'mevzi', u: 'vatan', x: 116310, z: 102220, r: 0, hdg: 313, tip: 'ova', gor: 38, yol: 190 };
YER.m18 = { ad: 'Karataş', k: 'mevzi', u: 'vatan', x: 123090, z: 102780, r: 0, hdg: 312, tip: 'tepe', gor: 38, yol: 920 };
YER.m19 = { ad: 'İncirli Sırt', k: 'mevzi', u: 'vatan', x: 118830, z: 95830, r: 0, hdg: 311, tip: 'tepe', gor: 32, yol: 5171 };
YER.m20 = { ad: 'Alıçlı', k: 'mevzi', u: 'vatan', x: 122140, z: 110060, r: 0, hdg: 313, tip: 'ova', gor: 35, yol: 2062 };
YER.m21 = { ad: 'Akpınar Sırtı', k: 'mevzi', u: 'vatan', x: 102590, z: 101110, r: 0, hdg: 315, tip: 'tepe', gor: 40, yol: 6876 };
YER.m22 = { ad: 'Dikilitaş', k: 'mevzi', u: 'vatan', x: 116730, z: 45370, r: 0, hdg: 301, tip: 'tepe', gor: 48, yol: 2340 };
YER.m23 = { ad: 'Göz Tepe', k: 'mevzi', u: 'vatan', x: 105600, z: 56770, r: 0, hdg: 305, tip: 'tepe', gor: 44, yol: 1775 };
YER.m24 = { ad: 'Kuzgun Taşı', k: 'mevzi', u: 'vatan', x: 123890, z: 48910, r: 0, hdg: 301, tip: 'tepe', gor: 42, yol: 5047 };
YER.m25 = { ad: 'Kartal Taşı', k: 'mevzi', u: 'vatan', x: 93930, z: 4230, r: 0, hdg: 293, tip: 'yayla', gor: 39, yol: 1776 };
YER.m26 = { ad: 'Yayla Başı', k: 'mevzi', u: 'vatan', x: 69110, z: 9380, r: 0, hdg: 298, tip: 'yayla', gor: 45, yol: 3083 };
YER.m27 = { ad: 'Ayran Düzü', k: 'mevzi', u: 'vatan', x: 83270, z: 3070, r: 0, hdg: 294, tip: 'yayla', gor: 26, yol: 1058 };
YER.m28 = { ad: 'Rüzgârlı', k: 'mevzi', u: 'vatan', x: 81820, z: 16040, r: 0, hdg: 298, tip: 'yayla', gor: 35, yol: 9000 };
YER.m29 = { ad: 'Ulu Tepe', k: 'mevzi', u: 'vatan', x: 107310, z: 12030, r: 0, hdg: 293, tip: 'yayla', gor: 38, yol: 5070 };
YER.m30 = { ad: 'Şahin Yuvası', k: 'mevzi', u: 'vatan', x: 109300, z: -6140, r: 0, hdg: 288, tip: 'yayla', gor: 35, yol: 9000 };
YER.m31 = { ad: 'Çamaltı', k: 'mevzi', u: 'vatan', x: 9410, z: 22940, r: 0, hdg: 320, tip: 'kiyi', gor: 53, yol: 227 };
YER.m32 = { ad: 'Rüzgâr Burnu', k: 'mevzi', u: 'vatan', x: 9650, z: 53630, r: 0, hdg: 328, tip: 'kiyi', gor: 49, yol: 5209 };
YER.m33 = { ad: 'Menekşe Düzü', k: 'mevzi', u: 'vatan', x: 15500, z: 38600, r: 0, hdg: 323, tip: 'ova', gor: 37, yol: 605 };
YER.m34 = { ad: 'Armutlu', k: 'mevzi', u: 'vatan', x: 23950, z: 25990, r: 0, hdg: 316, tip: 'ova', gor: 40, yol: 2156 };
YER.m35 = { ad: 'Çatalkaya', k: 'mevzi', u: 'vatan', x: 35040, z: 18580, r: 0, hdg: 310, tip: 'tepe', gor: 32, yol: 5860 };
YER.m36 = { ad: 'Kumluca', k: 'mevzi', u: 'vatan', x: 10600, z: 123910, r: 0, hdg: 339, tip: 'kiyi', gor: 53, yol: 1326 };
YER.m37 = { ad: 'Balıkçı Sırtı', k: 'mevzi', u: 'vatan', x: 59610, z: 106820, r: 0, hdg: 324, tip: 'kiyi', gor: 47, yol: 589 };
YER.m38 = { ad: 'Seyir Tepe', k: 'mevzi', u: 'vatan', x: 50660, z: 112920, r: 0, hdg: 327, tip: 'kiyi', gor: 46, yol: 598 };
YER.m39 = { ad: 'Martılı', k: 'mevzi', u: 'vatan', x: 71230, z: 104020, r: 0, hdg: 321, tip: 'kiyi', gor: 44, yol: 1782 };
YER.m40 = { ad: 'Yosunlu', k: 'mevzi', u: 'vatan', x: -25620, z: 92390, r: 0, hdg: 347, tip: 'kiyi', gor: 55, yol: 9000 };
YER.s1 = { ad: 'Kızıl Kuytu 1', k: 'saklak', u: 'ustrak', x: -56790, z: 21680, r: 0, ort: 0.60, yol: 203 };
YER.s2 = { ad: 'Kızıl Kuytu 2', k: 'saklak', u: 'ustrak', x: -62800, z: -8420, r: 0, ort: 0.60, yol: 393 };
YER.s3 = { ad: 'Kızıl Kuytu 3', k: 'saklak', u: 'ustrak', x: -79610, z: 18780, r: 0, ort: 0.60, yol: 8 };
YER.s4 = { ad: 'Kızıl Kuytu 4', k: 'saklak', u: 'ustrak', x: -56030, z: 1240, r: 0, ort: 0.60, yol: 259 };
YER.s5 = { ad: 'Kızıl Kuytu 5', k: 'saklak', u: 'ustrak', x: -107140, z: 30540, r: 0, ort: 0.53, yol: 136 };
YER.s6 = { ad: 'Kızıl Kuytu 6', k: 'saklak', u: 'ustrak', x: -115450, z: -7590, r: 0, ort: 0.60, yol: 442 };
YER.s7 = { ad: 'Kızıl Kuytu 7', k: 'saklak', u: 'ustrak', x: -94290, z: 22510, r: 0, ort: 0.60, yol: 563 };
YER.s8 = { ad: 'Kızıl Kuytu 8', k: 'saklak', u: 'ustrak', x: -107180, z: -15590, r: 0, ort: 0.60, yol: 526 };
YER.s9 = { ad: 'Kızıl Kuytu 9', k: 'saklak', u: 'ustrak', x: -32280, z: 3750, r: 0, ort: 0.92, yol: 9000 };
YER.s10 = { ad: 'Çam Kuytusu 1', k: 'saklak', u: 'dranova', x: 3620, z: -73290, r: 0, ort: 1.00, yol: 6 };
YER.s11 = { ad: 'Çam Kuytusu 2', k: 'saklak', u: 'dranova', x: -350, z: -89020, r: 0, ort: 1.00, yol: 220 };
YER.s12 = { ad: 'Çam Kuytusu 3', k: 'saklak', u: 'dranova', x: -25460, z: -64460, r: 0, ort: 1.00, yol: 385 };
YER.s13 = { ad: 'Çam Kuytusu 4', k: 'saklak', u: 'dranova', x: -29110, z: -112150, r: 0, ort: 1.00, yol: 16 };
YER.s14 = { ad: 'Çam Kuytusu 5', k: 'saklak', u: 'dranova', x: -15390, z: -107680, r: 0, ort: 1.00, yol: 152 };
YER.s15 = { ad: 'Çam Kuytusu 6', k: 'saklak', u: 'dranova', x: -6080, z: -64070, r: 0, ort: 0.88, yol: 30 };
YER.s16 = { ad: 'Çam Kuytusu 7', k: 'saklak', u: 'dranova', x: -39270, z: -70800, r: 0, ort: 0.97, yol: 231 };
YER.s17 = { ad: 'Çam Kuytusu 8', k: 'saklak', u: 'dranova', x: -71070, z: -72610, r: 0, ort: 1.00, yol: 365 };
YER.s18 = { ad: 'Çam Kuytusu 9', k: 'saklak', u: 'dranova', x: -54310, z: -78890, r: 0, ort: 1.00, yol: 445 };
YER.s19 = { ad: 'Kar Kuytusu 1', k: 'saklak', u: 'brenok', x: 47280, z: -54820, r: 0, ort: 1.00, yol: 21 };
YER.s20 = { ad: 'Kar Kuytusu 2', k: 'saklak', u: 'brenok', x: 91680, z: -59990, r: 0, ort: 1.00, yol: 760 };
YER.s21 = { ad: 'Kar Kuytusu 3', k: 'saklak', u: 'brenok', x: 100200, z: -71280, r: 0, ort: 0.93, yol: 41 };
YER.s22 = { ad: 'Kar Kuytusu 4', k: 'saklak', u: 'brenok', x: 71570, z: -74460, r: 0, ort: 1.00, yol: 890 };
YER.s23 = { ad: 'Kar Kuytusu 5', k: 'saklak', u: 'brenok', x: 55900, z: -70110, r: 0, ort: 1.00, yol: 2298 };
YER.s24 = { ad: 'Kar Kuytusu 6', k: 'saklak', u: 'brenok', x: 56440, z: -44550, r: 0, ort: 1.00, yol: 1919 };
YER.s25 = { ad: 'Kar Kuytusu 7', k: 'saklak', u: 'brenok', x: 136200, z: -86890, r: 0, ort: 0.84, yol: 900 };
YER.s26 = { ad: 'Kar Kuytusu 8', k: 'saklak', u: 'brenok', x: 93390, z: -47010, r: 0, ort: 1.00, yol: 5527 };
for (const k in YER) YER[k].id = k;