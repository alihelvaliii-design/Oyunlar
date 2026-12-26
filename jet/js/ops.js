'use strict';
const KISI = {
k: { ad: 'Albay Sarp', rol: 'Şafak Filosu komutanı', renk: '#ffd27a', ses: { p: .8 } },
g: { ad: 'Gözcü', rol: 'Radar uçağı kontrolörü Elif', renk: '#8fe3ff', ses: { p: 1.15, k: 1 } },
p: { ad: 'Poyraz', rol: 'Kanat arkadaşı, sakin ve iğneli', renk: '#9ff29a', ses: { p: .92 } },
m: { ad: 'Meltem', rol: 'Kanat arkadaşı, genç ve gözü kara', renk: '#ffb1d8', ses: { p: 1.28, k: 1 } },
y: { ad: 'Karayel', rol: 'Kanat arkadaşı, az konuşur', renk: '#c9b6ff', ses: { p: .76 } },
z: { ad: 'Kızıl', rol: 'Kızılelma insansız jeti', renk: '#ff8f7a', ses: { p: 1, robot: 1 } },
v: { ad: 'Kervan', rol: 'Bombardıman kolu', renk: '#e6d3a8', ses: { p: .85 } },
h: { ad: 'Pelikan', rol: 'Kurtarma helikopteri', renk: '#ffcf4d', ses: { p: 1 } },
n: { ad: 'Martı', rol: 'Devriye pilotu', renk: '#9fd4ff', ses: { p: 1.08 } },
s: { ad: 'Sivil telsiz', rol: '', renk: '#ffffff', ses: { p: 1.05 } },
o: { ad: 'Usta Bora', rol: 'Uçuş öğretmeni', renk: '#ffd27a', ses: { p: .9 } },
l: { ad: 'Yakamoz Güverte', rol: 'Uçak gemisi iniş subayı', renk: '#ffe08a', ses: { p: 1.04 } }, t: { ad: 'Karınca', rol: 'Nakliye uçağı', renk: '#d9e6a8', ses: { p: .97 } },
q: { ad: 'Anka Kule', rol: 'Kule', renk: '#cfe6f5', ses: { p: 1.1, k: 1 } },
a: { ad: 'Defne', rol: 'Hava gösterisi sunucusu', renk: '#ffe27a', ses: { p: 1.2, k: 1 } },
c: { ad: 'Tribün', rol: 'Seyirciler', renk: '#ffffff', ses: { p: 1.3 } },
j: { ad: 'Jüri', rol: 'Gösteri jürisi', renk: '#bfe3ff', ses: { p: .88 } },
d: { ad: 'Düşman telsizi', rol: '', renk: '#ff9d8a', ses: { p: .95 } },
u: { ad: 'Kuzgun', rol: 'Karanya\'nın ası, Su-57', renk: '#a9a4ff', ses: { p: .7 } },
e: { ad: 'Engerek', rol: 'Zerhan\'ın ası, J-20', renk: '#ffb347', ses: { p: 1.05, k: 1 } },
x: { ad: 'Mareşal Vorn', rol: 'Demir Pakt\'ın başı', renk: '#ff6a5a', ses: { p: .65 } }
};
const SOZ = {
vurdu: `g|Bir düşman düştü. Temiz iş.
g|Hedef radardan silindi.
g|Teyit ediyorum, düşman düştü.
g|Güzel atış. Bir eksik.
g|O artık sorun değil. Sıradakine bak.
g|Ekranımda bir nokta eksildi. Eline sağlık.
g|Düşman düştü, paraşüt açıldı.
p|İşte bu. Kahve benden.
p|Not aldım: seninle iddiaya girilmez.
p|Fena değil. Hatta bayağı iyi.
p|Gördüm, gördüm. Hava atma hemen.
p|Bunu ders kitabına koymalılar.
p|Bir tane de bana bırak.
p|Sessiz ve temiz. Sevdim.
m|Vay canına, tam isabet!
m|Ben de ondan istiyorum!
m|Harikasın! Bir daha yap!
m|Gökyüzü biraz daha boşaldı!
m|Bunu yavaş çekimde izlemek istiyorum!
m|Pat diye gitti! Helal!
y|İyi atış.
y|Temiz.
y|Bir eksik.
z|Hedef imha edildi. İstatistik güncelleniyor.
z|Atış verimliliği yüksek. Tebrik modülü etkin.
k|Aferin evlat. Böyle devam.
k|Merkez teyit ediyor, bir düşman düştü.`,
vurduTop: `g|Topla mı? Eski usul, etkileyici.
p|Topla indirdi. Tüylerim diken diken.
m|Topla vurdu! Topla! Gördünüz mü?
m|Bu kadar yaklaşmak cesaret ister!
y|Topla. Saygı duyarım.
k|Top atışıyla düşürdü. Bunu akşam anlatacağım.
z|Mühimmat tasarrufu tespit edildi. Onaylandı.
p|Füzeye para vermem diyorsun yani.`,
vurduYer: `g|Yer hedefi yok edildi.
g|Hedeften duman yükseliyor. İsabet teyit.
g|O hedefi listeden siliyorum.
p|Aşağısı epey ısındı.
p|Tam üstüne. Haritacılar düzeltme yapsın.
p|Bir hedef daha tarih oldu.
m|Bum! Buradan bile hissettim!
m|Tam isabet! Dumanı görmen lazım!
y|Hedef gitti.
z|Yer hedefi imha. Isı izi doğrulandı.
k|İsabet. Listenin kalanına geç.
k|Güzel. Merkez memnun.`,
vurduGemi: `g|Gemi yara aldı, batıyor!
g|Gemi radardan çıktı. Büyük iş.
p|O artık denizaltı sayılır.
m|Koca gemi gitti! İnanamıyorum!
y|Gemi batıyor. Can salları açıldı.
k|Boğazdan bir gölge eksildi. Bravo.`,
vurduBuyuk: `g|Büyük hedef düştü! Hepimiz gördük!
p|O kadar metali bir seferde indirdin ha.
m|Dev gibiydi! Gibiydi, diyorum!
k|Büyük bir darbe vurdun. Devam et.
y|Ağır hedef düştü.`,
ikili: `g|Art arda iki! Ritmi yakaladın.
p|İkisi bir arada. Pazarlık mı vardı?
m|İki etti! Durma, devam!
k|İki düşman, tek nefes. Güzel.
z|Çoklu imha algılandı.`,
uclu: `g|Üç oldu! Seni kimse tutamıyor.
p|Üçledi. Ben burada neden varım, bilmiyorum.
m|Üç! Üç! Üç!
k|Üç düşman birden. Bu gökyüzü artık bizim.
y|Üç. Etkilendim.`,
dortlu: `g|Bunu kayda alıyorum, kimse inanmayacak.
p|Yeter artık, bize de ekmek bırak.
m|Efsane! Gerçekten efsane!
k|Evlat, sen bugün bir şey içtin mi? Muhteşem!`,
isabet: `g|İsabet! Yara aldı, bırakma.
g|Hedef duman çıkarıyor.
p|Sıyırdın. Bir tane daha yeter.
p|Kanadından parça koptu, gördüm.
m|Vurdun! Bitir onu!
m|Dumanlar çıkıyor, peşini bırakma!
y|İsabet var. Devam et.
z|Hedefte hasar tespit edildi.`,
iska: `g|Füze kaçtı. Biraz daha yaklaş.
g|Iskaladı. Kilidin oturmasını bekle.
p|Olur öyle. Rüzgâra atalım suçu.
p|Kaçtı. Arkasına geçince dene.
m|Ah, kıl payı!
m|Kaçırdı ama terledi, eminim!
y|Kaçtı. Acele etme.
z|Füze hedefi kaybetti. Yeniden dene.`,
fuze: `g|Füze sana geliyor! Kır!
g|Füze havada, hedef sensin!
g|Dikkat, sana kilitli füze!
g|Füze! Sert dön, fişek bırak!
p|Arkana füze! Dön, dön!
p|Sana geliyor! Fişek at!
m|Füze! Kaç, kaç!
m|Dikkat et, arkanda füze var!
y|Füze. Hemen kır.
z|Uyarı. Gelen füze tespit edildi.`,
kurtuldu: `g|Füze boşa gitti. Güzel kaçış.
g|Atlattın. Nefes al.
p|İşte buna uçmak denir.
p|Bir an mirasını düşündüm, geri aldım.
m|Kaçtın! Ellerim titriyor!
m|Vay be, nasıl döndün öyle!
y|İyi kaçış.
k|Güzel refleks evlat.
z|Tehdit ortadan kalktı.`,
yara: `g|İsabet aldın! Durumun nasıl?
g|Uçağından duman geliyor, dikkat!
p|Vuruldun! Hâlâ uçuyor musun?
p|Bir parçan düştü galiba. Önemliyse söyleyeyim.
m|Vuruldun! Dayan, geliyorum!
m|İyi misin? Cevap ver!
y|Hasarın var. Mesafe aç.
k|Hasar raporu geldi. Sakin ol, jet dayanır.
z|Gövde hasarı. Uçuş hâlâ mümkün.`,
agirYara: `g|Hasarın ağır! Dövüşten çık, toparlan!
p|O jet zor uçuyor. Uzaklaş, ben oyalarım.
m|Çok kötü görünüyorsun! Uzaklaş, lütfen!
k|Bizim için jet değil sen önemlisin. Kendini koru.
y|Çekil. Ben bakarım.`,
kuyruk: `g|Arkanda düşman var, kır!
g|Saat altı yönünde bir düşman, çok yakın!
p|Kuyruğunda biri var. Sert dön!
p|Arkadaş edinmişsin, tam arkanda.
m|Arkanda! Arkanda! Dön!
m|Peşine takıldı, üstüme çek!
y|Altı yönün dolu. Dön.
z|Arkada düşman. Kaçış önerilir.`,
sam: `g|Yerden füze! Alçal ve dön!
g|Hava savunma ateşledi! Dikkat!
p|Aşağıdan selam gönderdiler. Alçal!
p|Yer füzesi! Dağın arkasına saklan!
m|Yerden füze geliyor! Dal!
y|Yer füzesi. Alçal.
k|Hava savunması uyandı. Araziyi kullan.`,
aaa: `g|Uçaksavar ateşi, yüksel!
p|Aşağıdakiler bizi hiç sevmedi.
m|Mermiler her yerde! Sağa sola kır!
y|Uçaksavar. Düz uçma.`,
alcak: `g|Çok alçaksın, yüksel!
p|Yer yakın! Çek yukarı!
p|Çimleri biçmek görevde yoktu.
m|Yüksel! Yüksel! Yüksel!
y|Yer. Çek.
z|Arazi uyarısı. Tırman.`,
yakit: `g|Yakıtın azalıyor. {yer}.
p|Yakıtın bitiyor. Ben itmem, baştan söyleyeyim.
m|Yakıtın azalmış, ikmale uğra!
k|Yakıta dikkat et evlat.
z|Yakıt düşük. İkmal önerilir.`,
bitti: `g|Silahın bitti. {yer}.
p|Boş atış mı o? İkmale git, ben oyalarım.
m|Mühimmatın bitmiş! {yer}!
k|Cephane al, geri dön. Kaçmak yok, ikmal var.
z|Mühimmat sıfır. İkmal noktası işaretlendi.`,
ikmal: `g|İkmal tamam. Füzeler ve yakıt yenilendi.
p|Depo dolu, raf dolu. Moral?
m|Tazelendin! Haydi geri dönelim!
k|İkmal tamam. İşimize bakalım.
y|Dolu. Devam.
z|Tüm sistemler yenilendi.`,
sivil: `k|Orası sivil bölge! Ateşi kes!
k|Sivillere zarar veremezsin! Bu bir emirdir!
g|Dikkat! Vurduğun yer sivil bölge!
g|Sivil binalar isabet aldı! Atışı kes!
p|Orada evler var! Ne yapıyorsun?
m|Dur! Orası askeri hedef değil!
k|Biz bu değiliz evlat. Hedefini doğru seç.
s|Burada siviller var! Lütfen ateş etmeyin!`,
dost: `g|Dost ateşi! Ateşi kes!
p|Hey! Benim o! Beni düşman mı sandın?
m|Bana ateş ettin! Akşam konuşacağız!
k|Dosta ateş etme! Hedefini doğrula!
y|Ben dostum. Kes.`,
kanatVurdu: `p|Bir tane de benden.
p|Hedefim düştü. Kahveni sen al.
p|Bendeki gitti. Sende durum ne?
p|Yaşlı kurt hâlâ ısırıyor.
m|Vurdum! Vurdum! Gördünüz mü?
m|Bir tane indirdim! Anneme söyleyin!
m|Benimki paraşütle iniyor!
m|Evet! Bu benim!
y|Düştü.
y|Hedefim gitti.
z|Hedef imha. Kızıl, bir.
z|Görev payı tamamlandı.
g|Kanat arkadaşın bir düşman düşürdü.`,
kanatFuze: `p|Füze gitti!
p|Ateşledim, yoldan çekilin.
m|Füze yolda!
m|Al bakalım! Füze gitti!
y|Ateş.
z|Füze ateşlendi.`,
kanatYara: `p|İsabet aldım. Hâlâ uçuyorum, telaş yok.
p|Kanadımda delik var. Havadar oldu.
m|Vuruldum! İyiyim, iyiyim!
m|Bir şey çarptı! Ama uçuyorum!
y|Hasar aldım. Devam.
z|Hasar alındı. Performans yüzde altmış.`,
kanatDustu: `p|Buraya kadarmış. Atlıyorum. Akşama çayım hazır olsun!
p|Jet bitti, ben iyiyim. Paraşütteyim!
m|Atlıyorum! Beni burada bırakmayın!
m|Paraşütüm açıldı, iyiyim! Benim için de savaş!
y|Atlıyorum. Görev sizde.
z|Sistem kapanıyor. Veriler aktarıldı. Hoşça kalın.
g|Kanat arkadaşın atladı, paraşütü gördüm. Kurtarma ekibi yolda.`,
kanatSikisti: `p|Peşimde biri var, vaktin varsa.
p|Kuyruğumdan birini alabilir misin?
m|Arkamda biri var! Yardım!
m|Kurtulamıyorum bundan! Yardım et!
y|Arkamda bir tane.
z|Takip altındayım. Destek uygun olur.`,
tesekkur: `p|Eyvallah. Borcum olsun.
p|Tam zamanında. Unutmam.
m|Hayatımı kurtardın! Tatlılar benden!
m|Teşekkürler, teşekkürler!
y|Sağ ol.
z|Yardım kaydedildi. Sadakat artırıldı.`,
eSaldir: `p|Anlaşıldı, saldırıyorum.
p|Tamamdır, benimki şu soldaki.
m|Sonunda! Saldırıyorum!
m|Anlaşıldı, dalıyorum!
y|Saldırıyorum.
z|Saldırı kipi etkin.`,
eKoru: `p|Arkandayım, rahat ol.
p|Sırtını kolluyorum.
m|Yanındayım, kimse yaklaşamaz!
m|Gözüm sende!
y|Koruyorum.
z|Koruma kipi etkin.`,
eDon: `p|Kola geri dönüyorum.
m|Geliyorum, beni bekle!
y|Dönüyorum.
z|Kola dönüş.`,
eYer: `p|Yer hedefleri bende.
m|Aşağıya dalıyorum!
y|Yere iniyorum.
z|Yer hedefleri seçildi.`,
dalga: `g|Yeni düşmanlar geliyor. Hazır ol.
g|Radarda yeni izler var, yaklaşıyorlar.
g|Yeni bir grup, tam karşından geliyor.
p|Misafirler çoğalıyor. Çay yetmez.
m|Yenileri geliyor! Güzel!
y|Yeni grup.
k|Bitmedi, yeni bir grup geliyor.
z|Yeni tehditler sınıflandırılıyor.`,
as: `g|Dikkat, bu sıradan bir pilot değil!
p|Bu adam işini biliyor. Dikkat.
m|Çok hızlı! Bu kim?
k|Karşındaki bir as. Sabırlı ol.
y|Usta biri. Dikkat.`,
bosluk: `g|Hava temiz. İşarete doğru devam et.
g|Yakıtın iyi, rotan doğru.
g|Ekranım sakin. Böylesi iyi.
g|Hava güzel, görüş açık. Yolun açık olsun.
p|Buradan bakınca dünya ne güzel.
p|Dönünce çorba içelim. Mercimek.
p|Sessizliği severim ama uzun sürmez.
p|Otuz yıldır uçuyorum, manzaraya hâlâ alışamadım.
m|Müzik açsam kızar mısınız?
m|Şu bulutlara bak! Pamuk gibi!
m|Bu jeti hiç geri vermeyeceğim!
m|İlk uçuşumda kaskımı unutmuştum. Kimseye söyleme.
y|Sessiz.
y|Gözünü ufuktan ayırma.
z|Hava durumu keyifli. Keyif tanımı güncellendi.
z|Soru: insanlar neden bulutlara bakar?
k|Dikkatini dağıtma, hedefe yaklaşıyoruz.
g|Kahvem bitti. Siz savaşırken en büyük derdim bu.`,
sonBir: `g|Son bir hedef kaldı.
p|Bir tane kaldı. Senindir.
m|Son bir tane! Hadi!
y|Bir kaldı.
k|Sonuncusu evlat, bitir işi.`,
yari: `g|Yarısı tamam. İyi gidiyoruz.
p|Yarıladık. Tempo güzel.
m|Yarısı bitti bile!
k|Yarısı gitti. Bastır!`,
uzak: `g|Hedeften uzaklaşıyorsun. İşareti takip et.
g|Yanlış yöndesin. İşaret arkanda kaldı.
p|Manzara turu bitti mi? Savaş şu tarafta.
m|Nereye gidiyorsun? Bizi bekle!
k|Rotaya dön evlat.`,
bekle: `g|Acele etme, hedef yerinde duruyor.
p|Vaktin var. Bir daha geç üstünden.
m|Sorun değil, tekrar dene!
k|Sakin. Bir tur daha at, sonra vur.`,
zafer: `k|Görev tamam. Şafak Filosu bugün gurur duydu.
k|Mükemmel iş çıkardınız. Eve dönün.
k|Bitti evlat. Harikaydın.
g|Bütün hedefler tamam. Eve dönüş serbest.
g|Hava bizim. Çok iyi iş çıkardınız.
p|Yine sağ salim. Çorbalar benden.
p|İşte bu iş böyle yapılır.
m|Kazandık! Kazandık! Kazandık!
m|Bu gece uyuyamayacağım!
y|Tamam. Eve.
z|Görev başarı oranı: yüksek. Sevinç modülü etkin.`,
yenilgi: `k|Atladı! Paraşütü gördük. Kurtarma yola çıktı.
k|Jet gider, pilot kalır. Dinlen, tekrar dene.
g|Paraşüt açık, sinyalini alıyorum. Kurtaracağız seni.
g|Bu sefer olmadı. Kontrol noktasından devam edebiliriz.
p|Olur böyle şeyler. Benim de üç jetim gitti.
m|İyi misin? İyi olduğunu söyle!`,
dusman: `d|Şafak Filosu burada! Dikkat!
d|Kim bu pilot? Kurtulamıyorum!
d|Vuruldum, atlıyorum!
d|Destek istiyorum, hemen!
d|Çok hızlı, takip edemiyorum!
d|Kilidini kıramıyorum!
d|Geri çekilin! Geri çekilin!
d|Bunu bize söylememişlerdi!
d|Arkamda biri var! Kim o?
d|Fişeğim bitti, fişeğim bitti!
d|Komuta merkezi, burası tutmuyor!
d|Bir jet bunu nasıl yapar?`,
dusmanAtes: `d|Füze gitti, kaç bakalım!
d|Kilitledim, ateş ediyorum!
d|Seni gördüm Şafak!
d|Bu gökyüzü bizim!`,
sans: `g|Şanslı bir gün. Güzel uçuyorsun.
k|Evlat, sende gerçek pilot eli var.
p|Seninle uçmak rahat. Bunu her gün söylemem.
m|Bir gün senin gibi uçacağım!
z|Uçuş tarzın örnek veri olarak kaydedildi.`,
sonik: `p|Ses duvarı. Camlar için üzgünüz.
m|Güm! Ses duvarını geçtin!
g|Ses hızını geçtin.`,
gecis: `g|Halkadan geçtin, güzel.
p|Tam ortasından.
m|Bir halka daha!`,
gVurdu: `g|Kahraman gibi uçuyorsun ama hedef daha düşmedi.
p|Sabır. Füze senin yerine koşar.`,
kGordu: `p|Düşmanı gördüm.
p|Gözüm üstünde.
m|Gördüm onu! Gördüm!
m|Temas! Tam orada!
y|Görüş var.
z|Hedef görsel olarak doğrulandı.`,
kGeliyor: `p|Dayan, geliyorum.
p|Üstündeki benimdir. Kır ve bana getir.
m|Geliyorum! Tut kendini!
m|Ona ben bakarım, sen dön!
y|Yoldayım.
z|Koruma rotası hesaplandı. Geliyorum.`,
kKolda: `p|Yerimdeyim. Rahatım yerinde.
m|Yanındayım! El sallıyorum!
y|Koldayım.
z|Kol konumu: kusursuz.`,
kBitti: `p|Füzem kalmadı. Topum ve lafım var.
m|Mühimmatım bitti! Bağırarak korkutabilirim!
y|Silahım bitti. Yanındayım.
z|Mühimmat sıfır. Dikkat dağıtma kipi etkin.`,
kYakit: `p|Yakıtım azaldı, yine de bir tur daha var.
m|Yakıt lambam yandı! Çok şirin bir ışık!
y|Yakıt az.
z|Yakıt yüzde yirmi. Enerji tasarrufu etkin.`,
kYerBitti: `p|Aşağıda vuracak bir şey kalmadı.
m|Hepsi bitti! Geri geliyorum!
y|Yer temiz.
z|Yer hedefi kalmadı.`,
kYok: `p|Göster vurayım ama ortada bir şey yok.
m|Hedef göremiyorum! Neyi vurayım?
y|Hedef yok.
z|Hedef bulunamadı. Lütfen birini seç.`,
kBomba: `p|Bomba gitti.
m|Bıraktım! Kulaklarınızı kapatın!
y|Bomba yolda.
z|Mühimmat ayrıldı.`,
kTop: `p|Topla giriyorum.
m|Topla vuruyorum, ta ta ta!
y|Top.
z|Yakın mesafe silahı etkin.`,
kDestek: `p|Bu biraz inatçı. Ben hallederim.
p|Sen dinlen, bu benden.
p|Bir el atayım bari.
m|Yardıma geliyorum! Çekil, çekil!
m|Bu da benden olsun!
y|Bunu ben alırım.
y|Destek geliyor.
z|Destek ateşi veriliyor.
z|İnatçı hedef. Yardım gönderiliyor.
u|Bırak, bu benim.`,
destek: `g|Uzaktaki dost bataryalar destek veriyor.
g|Kıyıdan destek ateşi yolda.
k|Topçu desteği istedim. Biraz uzak dur.`,
figTakla: `p|Ben sayıyordum, tam bir tur. Takla dediğin böyle olur.
p|Yuvarlak, düzgün, hafif de gösteriş. Tam senlik.
m|Tam takla! Dünya bir an ayağının üstündeydi!
m|O kadar yuvarlaktı ki pergel kıskanır!
y|Güzel çember.
z|Çember sapması düşük. Beğeni kaydedildi.
g|Radarda tam bir çember çizdin. Kahvemi döktüm.
o|İşte takla. Çekişi hiç bırakmadın, sırrı buydu.
o|Çemberin altı da üstü kadar güzeldi. Aferin.`,
figTono: `p|Bir tur döndün, saçın bozulmadı.
p|Eksen kaydırmadan. Ders gibi.
m|Tirbuşon gibi! Bir daha!
m|Döndü döndü ve hiç şaşmadı!
y|Temiz tono.
z|360 derece tamamlandı. Yeniden hizalama gereksiz.
o|Burnun ufukta kaldı. Tono budur işte.
o|Bardakta su olsa dökülmezdi.`,
figImmel: `p|Yarım takla, yarım tono, tam pilot.
p|Bir hamlede hem yükseldin hem döndün. Cimri değil, akıllı.
m|Yukarı çıktı, ters döndü, geri geldi! Ne güzel!
y|Yükseklik senin.
z|Yön tersine döndü, irtifa kazanıldı. Verimli.
o|Immelmann tamam. Yüksekten bakan önce görür.
o|Üstte düzelişin tam zamanındaydı.`,
figSplit: `p|Sırtüstü yat, aşağıdan çık. Kimse peşinden gelemez.
p|Yüksekliği hıza çevirdin. Kârlı alışveriş.
m|Tepeden kaydı gitti! Midem de onunla!
y|İyi kaçış yolu.
z|Potansiyel enerji hıza dönüştürüldü.
o|Split-S yüksekte yapılır. Sen de tam yerinde yaptın.
o|Çıkışın yumuşaktı. Yer de memnun, ben de.`,
figKobra: `p|Jet durdu. Ben de bir an durdum.
m|Kobra! Burnu göğe dikildi! Gördünüz mü?
y|Kobra. Saygı duydum.
z|Hücum açısı sınır dışı. Yine de zarif.
g|Radarda bir an kayboldun sandım.
o|Kobra her jetin harcı değil, her pilotun hiç değil.`,
figDiger: `p|Bunu kitaba bakmadan yaptın, belli.
p|Gökyüzüne imza attın.
m|Çok güzeldi! Bana da öğret!
m|Ben de istiyorum, ben de!
y|Güzel uçtun.
z|Figür tanındı. Puan yüksek.
g|Ekranda iz bıraktın, siliyorum desem yalan.
o|Elin yumuşak, gözün ileride. Devam.`,
figKusursuz: `p|Buna kusur bulmaya çalıştım. Bulamadım, sinirlendim.
m|Kusursuz! Çerçeveletip duvara asacağım!
y|Kusursuz.
z|Sapma sıfıra yakın. Hayranlık modülü açıldı.
k|Filo seni izledi evlat. Çay molası bile durdu.
o|Otuz yıldır bakarım, böylesini az gördüm.
o|Buna tam not veririm. Kalemim titredi biraz.`,
figZincir: `p|Durmuyor! Biri bunu durdursun, ya da durdurmasın.
m|Peş peşe, peş peşe! Nefes almayı unuttum!
y|Akıcı.
z|Figür zinciri uzuyor. Sayacım yetişemiyor.
g|Üst üste figür. Radar iplik yumağına döndü.
o|Figürleri birbirine bağlamak, işte ustalık orada başlar.
o|Biri bitmeden öbürü geliyor. Harika.`,
figAlcak: `p|O kadar alçakta mı? Çimenler selam verdi.
m|Az kalsın ağaca imza atıyordu! Ama ne güzeldi!
y|Alçak. Dikkat.
k|Güzeldi evlat, ama bir daha biraz yukarıda.
o|Alçakta güzel durur, ama yer şaka kaldırmaz. Yukarıda yap.`,
figDaginik: `p|Biraz yamuk oldu ama niyetini anladık.
m|Olsun! İlk taklam benim de patatese benziyordu!
o|Biraz dağınıktı. Daha yumuşak çek, acele etme.
o|Yarısı güzeldi. Öbür yarısını da tekrar ederiz.
y|Bir daha.`,
figFuze: `p|Son anda döndün ve füze boşa gitti. Kalbim de.
p|Füze önündeki yere ateş etti, sen orada değildin!
m|Son saniyede yuvarlandı! Füze şaştı kaldı!
m|Döndün ve geçti gitti! İnanmıyorum!
y|Son anda. Soğukkanlısın.
z|Füze ıskaladı. Sebep: olağanüstü yuvarlanma.
g|Füze seni kaybetti! O dönüş hayat kurtardı.
o|İşte figürler bunun için öğrenilir. Aferin evlat.`,
figTakip: `p|Peşindeki hâlâ seni arıyor. Selam söyleyeyim mi?
m|Arkandaydı, şimdi yok! Nasıl yaptın?
y|Onu silkeledin.
z|Takipçi konumunu yitirdi.
g|Kuyruğun temiz! Düşman ters yöne savruldu.
o|Güçle değil, geometriyle kazandın. İşte bu.`,
kFigur: `p|Yaşlı kemikler takla atıyor, yol açın.
p|Geri geliyorum, üstten.
m|Dönüyorum! Dünya ters!
m|İzle beni, tepeden geliyorum!
y|Dönüyorum.
z|Kaçınma figürü başladı.`,
gosIyi: `c|Bravo! Bravo!
c|Vay be! Bir daha!
c|Alkışlar durmuyor!
c|Anne bak, ters uçuyor!
a|Tribünler ayakta! Duyuyor musun?
a|İşte bunun için erken kalktık sayın seyirciler!
a|Dumanı izleyin, gökyüzü tuval oldu!
a|Ben susayım, alkış konuşsun!`,
gosOrta: `c|Güzeldi! Hadi bir daha!
c|Alkış!
a|Güzel bir figür. Jüri kalemini oynattı.
a|Tribünden sıcak bir alkış geldi!
a|Sakin ve temiz. Devamı geliyor!`,
gosZayif: `c|Olsun, seni seviyoruz!
a|Rüzgâr şaka yaptı galiba. Tribün yine de alkışlıyor!
a|Biraz eğri oldu ama dumanı pek güzeldi!
a|Her ressam bir tuval harcar. Sıradaki daha güzel olur!`,
kKobra: `p|Bunu genç işi sanıyordum. Belim!
m|Havada takla attım! Gördün mü?
y|Kobra.
u|Bunu ben icat ettim sayılır.`,
gkVur: `g|Vuruldun! Bir dahakine alçal!
g|Dalga seni yakaladı. Uyarıyı duyunca hemen in!
p|Seni aydınlattı! Şaka yapmıyorum, parlıyorsun!
m|Çarptı sana! İyi misin?
u|Yukarıda kalma Şafak. Sana söylemiştim.`,
gkIska: `m|Üstümüzden geçti! Saçlarım havada!
p|Iskaladı. Gökyüzünün rengi değişti ama ıskaladı.
g|Atış boşa gitti. Yeniden doluyor, zamanın var.
u|Güzel. Şimdi elli saniyen var, kullan.
k|İyi alçaldın. Şimdi vur!`,
gokkiran: `g|Gökkıran doluyor! Alçal, hemen alçal!
g|Enerji yükseliyor! 1.500 metrenin altına in!
p|Yine o şey! Yere yapış!
m|Alçalın! Alçalın!
k|Gökkıran ateşliyor! Vadiye in evlat!
u|Alçal Şafak. O silah yalnızca yukarıyı görür.`
};
for (const k in SOZ) SOZ[k] = SOZ[k].split('\n').map(s => { const i = s.indexOf('|'); return { w: s.slice(0, i).trim(), t: s.slice(i + 1).trim(), z: -999 }; });
const OPS = (() => {
const num = (v, d = 0) => Number.isFinite(v) ? v : d, has = (o, k) => Object.prototype.hasOwnProperty.call(o, k), clone = o => JSON.parse(JSON.stringify(o));
const hyp = Math.hypot, brgOf = (x0, z0, x1, z1) => wrap360(Math.atan2(x1 - x0, -(z1 - z0)) * R2D);
const ex = (n, k) => { try { return n && n[k]; } catch (e) { return undefined; } };
const KAT = { kapali: [1500, 2500], yagmur: [1150, 3400], firtina: [1250, 3700], kar: [1500, 3100] }; let katman = null;
const katDisi = (y, zemin) => { if (!katman) return y; const a = katman[0] - 260, u = katman[1] + 350; return y <= a || y >= u ? y : a > zemin + 550 ? a : u; };
const wset = o => { if (o && o.wx) katman = KAT[o.wx] || null; try { WORLD.set(o); } catch (e) { console.error('OPS wset', e); } };
const boom = (k, x, y, z, s) => { try { FX.boom(k, x, y, z, { size: s }); } catch (e) { } };
const SURUM = 2;
const RUTBE = [['Teğmen', 0], ['Üsteğmen', 1500], ['Yüzbaşı', 4000], ['Binbaşı', 8000], ['Yarbay', 14000], ['Albay', 22000], ['Tuğgeneral', 32000], ['Tümgeneral', 45000], ['Korgeneral', 60000], ['Orgeneral', 80000], ['Gök Bekçisi', 105000], ['Efsane', 140000]];
const ZORLUK = {
kolay: { ad: 'Kolay', sk: .7, hp: 1.6, dhp: .9, n: 0, od: 1, ate: 1, txt: 'Jetin dayanıklı, düşmanlar sabırlı. Keyfine bak.' },
orta: { ad: 'Orta', sk: .95, hp: 1.3, dhp: 1, n: 0, od: 1.3, ate: 2, txt: 'Dengeli savaş. Düşmanlar işini bilir.' },
zor: { ad: 'Zor', sk: 1.15, hp: 1.25, dhp: 1, n: 1, od: 1.7, ate: 4, txt: 'Bir hata yeter. Gerçek aslar için.' }
};
const YUKSELT = {
motor: { ad: 'Motor', txt: 'Her kademe yüzde 5 daha çok itki.', fiyat: [6000, 12000, 22000] }, zirh: { ad: 'Zırh', txt: 'Her kademe yüzde 14 daha çok dayanıklılık.', fiyat: [5000, 10000, 20000] },
radar: { ad: 'Radar', txt: 'Her kademe yüzde 12 daha uzun görüş.', fiyat: [4000, 9000, 16000] }, flare: { ad: 'Isı fişeği', txt: 'Her kademe 12 fişek daha.', fiyat: [3000, 6000, 11000] },
top: { ad: 'Top', txt: 'Her kademe yüzde 25 daha çok mermi.', fiyat: [3000, 7000, 13000] }, silah: { ad: 'Silah yükü', txt: 'Her kademe her silahtan bir tane daha.', fiyat: [8000, 16000, 30000] }
};
const JETAC = {
kaan: { nasil: 'Baştan beri senin' }, f16: { nasil: 'Baştan beri senin' }, f35: { gorev: 'g03', nasil: 'Müttefik desteği: 3. görevden sonra' }, mig29: { gorev: 'g06', nasil: 'Martı Adası ele geçince: 6. görevden sonra' },
su35: { gorev: 'g09', nasil: 'Karanya\'dan ele geçirildi: 9. görevden sonra' }, f22: { gorev: 'g10', nasil: 'Müttefik desteği: 10. görevden sonra' }, su57: { gorev: 'g12', nasil: 'Kuzgun\'un hediyesi: 12. görevden sonra' },
j10: { gorev: 'g14', nasil: 'Zerhan\'dan ele geçirildi: 14. görevden sonra' }, j35: { gorev: 'g15', nasil: 'Zerhan\'dan ele geçirildi: 15. görevden sonra' }, j20: { gorev: 'g18', nasil: 'Engerek\'in jeti: 18. görevden sonra' }
};
const BOYA = { std: { fiyat: 0 }, altin: { fiyat: 0, sart: 'g19', nasil: 'Finali kazan' }, gece: { fiyat: 0, sart: 'g10', nasil: 'Kara Gece görevini kazan' }, kuzgun: { fiyat: 0, sart: 'g12', nasil: 'Gümüş Barajı görevini kazan' } };
const MADALYA = {
ada: { ad: 'Mercan Yıldızı', txt: 'Orvan Adaları cephesini kapat', sart: k => k.gorev.g06 }, dag: { ad: 'Kar Kartalı', txt: 'Karanya cephesini kapat', sart: k => k.gorev.g12 },
col: { ad: 'Çöl Güneşi', txt: 'Zerhan cephesini kapat', sart: k => k.gorev.g18 }, final: { ad: 'Şafak Nişanı', txt: 'Gökkıran\'ı sustur', sart: k => k.gorev.g19 },
kurtarma: { ad: 'Kurtarma Nişanı', txt: 'Meltem\'i eve getir', sart: k => k.gorev.g05 }, baraj: { ad: 'Koruyucu Kalkan', txt: 'Gümüş Barajı\'nı koru', sart: k => k.gorev.g12 && k.gorev.g16 },
bronz: { ad: 'Bronz Kanat', txt: '15 yıldız topla', sart: k => yildizN(k) >= 15 }, gumus: { ad: 'Gümüş Kanat', txt: '35 yıldız topla', sart: k => yildizN(k) >= 35 }, altin: { ad: 'Altın Kanat', txt: 'Bütün yıldızları topla', sart: k => yildizN(k) >= 3 * GOREV.length },
gosteri: { ad: 'Gökkuşağı Nişanı', txt: 'Üç hava gösterisi programını da bitir', sart: k => [1, 2, 3].every(i => k.gos[i]) },
cesur: { ad: 'Çelik Yürek', txt: 'Bir görevi Zor düzeyde kazan', sart: k => k.ist.zor > 0 }
};
const BASARI = [
['ilk', 'İlk Kan', 'İlk düşman jetini düşür', k => k.ist.hava, 1], ['bes', 'As Pilot', '5 düşman jeti düşür', k => k.ist.hava, 5], ['yirmi', 'Avcı', '25 düşman jeti düşür', k => k.ist.hava, 25], ['elli', 'Gökyüzünün Efendisi', '75 düşman jeti düşür', k => k.ist.hava, 75], ['ikiyuz', 'Yaşayan Efsane', '200 düşman jeti düşür', k => k.ist.hava, 200],
['top1', 'Eski Usul', 'Topla bir jet düşür', k => k.ist.top, 1], ['top10', 'Keskin Nişancı', 'Topla 10 jet düşür', k => k.ist.top, 10], ['kombo3', 'Üçleme', 'Üçlü kombo yap', k => k.ist.enKombo, 3], ['kombo5', 'Fırtına', 'Beşli kombo yap', k => k.ist.enKombo, 5], ['kombo8', 'Kasırga', 'Sekizli kombo yap', k => k.ist.enKombo, 8],
['yer10', 'Yıkım Ekibi', '10 yer hedefi vur', k => k.ist.yer, 10], ['yer60', 'Deprem', '60 yer hedefi vur', k => k.ist.yer, 60], ['sam10', 'Radar Avcısı', '10 hava savunma aracı vur', k => k.ist.sam, 10], ['gemi1', 'Denizci', 'Bir gemi batır', k => k.ist.gemi, 1], ['gemi10', 'Derin Mavi', '10 gemi batır', k => k.ist.gemi, 10],
['iha20', 'Sinek Avcısı', '20 insansız araç düşür', k => k.ist.iha, 20], ['bomb', 'Dev Avcısı', '5 ağır bombardıman uçağı düşür', k => k.ist.agir, 5], ['kac10', 'Kıl Payı', '10 füzeden kaç', k => k.ist.kacis, 10], ['kac50', 'Hayalet', '50 füzeden kaç', k => k.ist.kacis, 50], ['as1', 'As Kırıcı', 'Bir düşman asını yen', k => k.ist.as, 1],
['as5', 'Asların Ası', '5 düşman asını yen', k => k.ist.as, 5], ['halka', 'İğne Deliği', '50 halkadan geç', k => k.ist.halka, 50], ['foto', 'Fotoğrafçı', '5 keşif fotoğrafı çek', k => k.ist.foto, 5], ['alcak', 'Çimen Biçen', 'Toplam 5 dakika 150 metrenin altında uç', k => k.ist.alcak, 300], ['ses', 'Gümbürtü', 'Ses duvarını aş', k => k.ist.sonik, 1],
['inis', 'Yumuşak Teker', 'Güvenle iniş yap', k => k.ist.inis, 1], ['inis5', 'Tereyağı', '5 kez güvenle in', k => k.ist.inis, 5], ['tur', 'Yol Arkadaşı', 'Toplam 1.000 km uç', k => Math.round(k.ist.km), 1000], ['saat', 'Bulut Sakini', 'Toplam 3 saat uç', k => Math.round(k.ist.sure / 60), 180], ['temiz', 'Çizik Bile Yok', 'Hiç isabet almadan bir görev kazan', k => k.ist.ciziksiz, 1],
['dost', 'Kardeşlik', 'Kanat arkadaşlarını 10 kez kurtar', k => k.ist.yardim, 10], ['yildiz', 'Yıldız Tozu', '30 yıldız topla', k => yildizN(k), 30], ['ada', 'Adalar Bizim', 'Orvan Adaları cephesini bitir', k => k.gorev.g06 ? 1 : 0, 1], ['dag', 'Zirve', 'Karanya cephesini bitir', k => k.gorev.g12 ? 1 : 0, 1], ['col', 'Serap Değil', 'Zerhan cephesini bitir', k => k.gorev.g18 ? 1 : 0, 1],
['son', 'Şafak Söktü', 'Harekâtı tamamla', k => k.gorev.g19 ? 1 : 0, 1], ['dalga5', 'Dayanıklı', 'Hayatta kal: 5. dalgayı geç', k => k.rekor.dalga, 5], ['dalga12', 'Son Kale', 'Hayatta kal: 12. dalgayı geç', k => k.rekor.dalga, 12], ['koleksiyon', 'Koleksiyoncu', 'On jetin hepsiyle uç', k => Object.keys(k.ist.jet).length, 10], ['ders', 'Çalışkan Öğrenci', 'Bütün dersleri bitir', k => Object.keys(k.egitim).length, 9],
['fig1', 'Dünya Ters Döndü', 'İlk taklanı at', k => k.ist.fig.takla || 0, 1], ['figEl', 'Kendi Elimle', 'Çubukla, düğmesiz 10 figür yap', k => k.ist.figEl, 10], ['fig50', 'Gökyüzü Ressamı', 'Toplam 50 figür yap', k => k.ist.figur, 50], ['figCes', 'Bütün Harfler', 'Yedi ayrı figür yap', k => Object.keys(k.ist.fig).length, 7], ['zincir4', 'Durmak Yok', 'Dört figürü peş peşe bağla', k => k.ist.enZincir, 4], ['sonAn', 'Son Saniye', 'Bir figürle füzeyi boşa çıkar', k => k.ist.figFuze, 1], ['silk5', 'Kuyrukta Kimse Yok', 'Bir figürle beş kez peşindekini silkele', k => k.ist.figTakip, 5], ['juri9', 'Jüri Ayağa Kalktı', 'Hava gösterisinde 9 ortalama yap', k => Math.max(0, ...Object.values(k.gos).map(q => q.ort)) / 10, 9],
['us1', 'İlk Durak', 'Bir üste ikmal al', k => k.ist.servis, 1], ['tam5', 'Kusursuz Servis', 'Beş kez bütün bakımı tamamlat', k => k.ist.tamServis, 5], ['teker25', 'Eve Dönüş Ustası', '25 kez güvenle in', k => k.ist.inis, 25], ['teker92', 'Kuş Tüyü', 'Bir inişten 92 puan al', k => k.ist.enInis, 92], ['kanca1', 'Güverte Çocuğu', 'Uçak gemisi Yakamoz\'a in', k => k.ist.kanca, 1], ['kanca10', 'Deniz Kurdu', 'Yakamoz\'a 10 kez in', k => k.ist.kanca, 10],
['acil1', 'Sağ Salim', 'Yaralı ya da arızalı jeti yere indir', k => k.ist.acil, 1], ['acil5', 'Soğukkanlı', 'Beş kez acil iniş yap', k => k.ist.acil, 5], ['alarm1', 'Alarm Kalkışı', 'Siren çalarken kalk', k => k.ist.alarm, 1], ['usten5', 'Yerden Göğe', 'Beş göreve üsten kalkarak başla', k => k.ist.usten, 5], ['donus5', 'Görev Bitince Ev', 'Beş görevden sonra üsse dönüp in', k => k.ist.donus, 5], ['gezgin', 'Bütün Kapılar Açık', 'Beş ayrı üsse in', k => Object.keys(k.ist.us).length, 5],
['zengin', 'Hazine', 'Toplam 250.000 kredi kazan', k => k.ist.para, 250000], ['usta', 'Tam Donanım', 'Bir jeti sonuna kadar yükselt', k => Math.max(0, ...Object.values(k.yuks).map(y => Object.values(y).reduce((a, b) => a + b, 0))), 18]
];
const IST0 = () => ({ ucus: 0, sure: 0, km: 0, hava: 0, top: 0, yer: 0, sam: 0, gemi: 0, iha: 0, agir: 0, as: 0, atis: 0, isabet: 0, kacis: 0, dusus: 0, sivil: 0, inis: 0, enKombo: 0, enPuan: 0, halka: 0, foto: 0, alcak: 0, sonik: 0, ciziksiz: 0, yardim: 0, zor: 0, para: 0, kazan: 0, servis: 0, tamServis: 0, enInis: 0, kanca: 0, acil: 0, alarm: 0, usten: 0, donus: 0, figur: 0, figEl: 0, enZincir: 0, figFuze: 0, figTakip: 0, jet: {}, tip: {}, us: {}, fig: {} });
const KAR = {};
const kar0 = () => ({ v: SURUM, ad: 'Pilot', cagri: 'Şafak 1', para: 5000, xp: 0, zorluk: 'kolay', secili: 'kaan', jet: { kaan: 1, f16: 1 }, yuks: {}, boya: {}, boyalar: { std: 1 }, yuk: {}, gorev: {}, basari: {}, madalya: {}, egitim: {}, rekor: { dalga: 0, puan: 0, hizli: 0 }, ist: IST0(), gos: {}, gosSon: 0, devam: null, hemen: 0 });
Object.assign(KAR, kar0());
const yildizN = k => Object.values(k.gorev).reduce((a, g) => a + (g.yildiz || 0), 0);
function rutbe(xp = KAR.xp) { let i = 0; while (i < RUTBE.length - 1 && xp >= RUTBE[i + 1][1]) i++; const n = RUTBE[i + 1]; return { i, ad: RUTBE[i][0], sonraki: n ? n[0] : '', xp, bas: RUTBE[i][1], son: n ? n[1] : RUTBE[i][1], p: n ? (xp - RUTBE[i][1]) / (n[1] - RUTBE[i][1]) : 1 }; }
const save = () => { KAR.v = SURUM; if (usVar()) try { KAR.us = US.kayit(); } catch (e) { } return KAR; };
const kaydet = () => { try { if (typeof MAIN !== 'undefined' && MAIN.save) MAIN.save(); } catch (e) { } };
function load(d) {
const k = kar0(), o = d && typeof d === 'object' && !Array.isArray(d) ? d : {}, N = (v, a, b, q) => clamp(Number.isFinite(v) ? v : q, a, b), ob = v => v && typeof v === 'object' && !Array.isArray(v) ? v : {};
try {
if (typeof o.ad === 'string' && o.ad.trim()) k.ad = o.ad.trim().slice(0, 18); if (typeof o.cagri === 'string' && o.cagri.trim()) k.cagri = o.cagri.trim().slice(0, 14);
k.para = Math.round(N(o.para, 0, 1e8, k.para)); k.xp = Math.round(N(o.xp, 0, 1e7, 0)); if (has(ZORLUK, o.zorluk)) k.zorluk = o.zorluk;
for (const j in ob(o.jet)) if (JET[j] && o.jet[j]) k.jet[j] = 1; if (JET[o.secili] && k.jet[o.secili]) k.secili = o.secili;
for (const j in ob(o.yuks)) if (JET[j]) { k.yuks[j] = {}; for (const y in YUKSELT) k.yuks[j][y] = Math.round(N(ob(o.yuks[j])[y], 0, 3, 0)); }
for (const j in ob(o.boya)) if (JET[j] && typeof o.boya[j] === 'string') k.boya[j] = o.boya[j].slice(0, 20); for (const b in ob(o.boyalar)) if (o.boyalar[b]) k.boyalar[b.slice(0, 20)] = 1;
for (const j in ob(o.yuk)) if (JET[j]) { const y = o.yuk[j]; if (typeof y === 'string' && has(YUK, y)) k.yuk[j] = y; else if (Array.isArray(y)) { const l = y.filter(s => has(SIL, s)).slice(0, 12); if (l.length) k.yuk[j] = l; } }
for (const g of GOREV) { const q = ob(o.gorev)[g.id]; if (q && typeof q === 'object') k.gorev[g.id] = { yildiz: Math.round(N(q.yildiz, 1, 3, 1)), puan: Math.round(N(q.puan, 0, 1e7, 0)), sure: N(q.sure, 0, 1e5, 0), kez: Math.round(N(q.kez, 1, 1e5, 1)), y: Array.isArray(q.y) ? [0, 1, 2].map(i => !!q.y[i]) : [true, false, false] }; }
for (const b of BASARI) if (ob(o.basari)[b[0]]) k.basari[b[0]] = 1; for (const m in MADALYA) if (ob(o.madalya)[m]) k.madalya[m] = 1; for (const e of DERS) if (ob(o.egitim)[e.id]) k.egitim[e.id] = Math.round(N(o.egitim[e.id], 1, 3, 1));
const r = ob(o.rekor); for (const q in k.rekor) k.rekor[q] = Math.round(N(r[q], 0, 1e8, 0)); k.hemen = Math.round(N(o.hemen, 0, 1e6, 0));
const s = ob(o.ist); for (const q in k.ist) if (typeof k.ist[q] === 'number') k.ist[q] = N(s[q], 0, 1e9, 0); for (const j in ob(s.jet)) if (JET[j]) k.ist.jet[j] = Math.round(N(s.jet[j], 0, 1e6, 1)); for (const j in ob(s.tip)) if (JET[j] || HAVA[j]) k.ist.tip[j] = Math.round(N(s.tip[j], 0, 1e6, 0)); for (const j in ob(s.us)) if (j === 'poyraz' || has(YER, j) && YER[j].k === 'us') k.ist.us[j] = Math.round(N(s.us[j], 0, 1e6, 1));
for (const j in ob(s.fig)) if (/^[a-z]{2,8}$/.test(j)) k.ist.fig[j] = Math.round(N(s.fig[j], 0, 1e6, 1)); for (const i of [1, 2, 3]) { const q = ob(o.gos)[i]; if (q && typeof q === 'object') k.gos[i] = { ort: Math.round(N(q.ort, 0, 100, 60)), kez: Math.round(N(q.kez, 1, 1e5, 1)) }; } k.gosSon = Math.round(N(o.gosSon, 0, 3, 0));
if (ob(o.us) === o.us && o.us) k.us = o.us;
const v = ob(o.devam); if (v.gorev && GOREV.some(g => g.id === v.gorev) && Number.isFinite(v.faz) && v.me && [v.me.x, v.me.y, v.me.z].every(Number.isFinite)) k.devam = v;
} catch (e) { console.warn('OPS load', e); }
for (const q in KAR) delete KAR[q]; Object.assign(KAR, k); jetAc(); if (usVar()) try { US.yukle(k.us || null); } catch (e) { console.warn('OPS üsler', e); } usAc(null); return KAR;
}
const sifirla = () => { load({}); kaydet(); };
function jetAc() { const y = []; for (const j in JETAC) if (!KAR.jet[j] && JETAC[j].gorev && KAR.gorev[JETAC[j].gorev]) { KAR.jet[j] = 1; y.push(j); } for (const b in BOYA) if (BOYA[b].sart && KAR.gorev[BOYA[b].sart]) KAR.boyalar[b] = 1; return y; }
const jetVar = j => !!KAR.jet[j];
const hangar = () => Object.keys(JET).map(j => ({ id: j, J: JET[j], var: jetVar(j), nasil: JETAC[j].nasil, secili: KAR.secili === j, boya: KAR.boya[j] || 'std', yuk: KAR.yuk[j] || 'hava', yuks: yuksOf(j) }));
const yuksOf = j => { const l = KAR.yuks[j] || {}; return Object.keys(YUKSELT).map(k => { const n = l[k] || 0; return { id: k, ad: YUKSELT[k].ad, txt: YUKSELT[k].txt, n, max: 3, fiyat: n < 3 ? YUKSELT[k].fiyat[n] : 0, alinir: n < 3 && KAR.para >= YUKSELT[k].fiyat[n] && jetVar(j) }; }); };
function sec(j) { if (!jetVar(j)) return false; KAR.secili = j; kaydet(); return true; }
function yukselt(j, k) { const y = YUKSELT[k]; if (!y || !jetVar(j)) return { ok: false, txt: 'Bu jet henüz senin değil' }; const l = KAR.yuks[j] = KAR.yuks[j] || {}, n = l[k] || 0; if (n >= 3) return { ok: false, txt: 'En üst kademe' }; if (KAR.para < y.fiyat[n]) return { ok: false, txt: 'Kredin yetmiyor: ' + nfmt(y.fiyat[n] - KAR.para) + ' eksik' }; KAR.para -= y.fiyat[n]; l[k] = n + 1; basariBak(); kaydet(); return { ok: true, txt: y.ad + ' ' + (n + 1) + '. kademe takıldı' }; }
function boyalar(j) { const L = ex(typeof JETS !== 'undefined' ? JETS : null, 'LIV') || { std: { ad: 'Standart' } }; return Object.keys(L).filter(b => !L[b].jet || L[b].jet === j || Array.isArray(L[b].jet) && L[b].jet.includes(j)).map(b => { const q = BOYA[b] || { fiyat: num(L[b].fiyat, 3000) }; return { id: b, ad: L[b].ad || b, fiyat: q.fiyat, var: !!KAR.boyalar[b] || q.fiyat === 0 && !q.sart, nasil: q.nasil || '', secili: (KAR.boya[j] || 'std') === b }; }); }
function boyaAl(j, b) { const q = boyalar(j).find(v => v.id === b); if (!q) return { ok: false, txt: 'Boya bulunamadı' }; if (!q.var) { if (q.nasil) return { ok: false, txt: q.nasil }; if (KAR.para < q.fiyat) return { ok: false, txt: 'Kredin yetmiyor' }; KAR.para -= q.fiyat; KAR.boyalar[b] = 1; } KAR.boya[j] = b; kaydet(); return { ok: true, txt: q.ad + ' boya uygulandı' }; }
const basarilar = () => BASARI.map(b => { const n = num(b[3](KAR)); return { id: b[0], ad: b[1], txt: b[2], n: Math.min(n, b[4]), max: b[4], ok: !!KAR.basari[b[0]] }; });
const madalyalar = () => Object.keys(MADALYA).map(m => ({ id: m, ad: MADALYA[m].ad, txt: MADALYA[m].txt, ok: !!KAR.madalya[m] }));
function basariBak() {
const o = { basari: [], madalya: [], para: 0 };
for (const b of BASARI) if (!KAR.basari[b[0]] && num(b[3](KAR)) >= b[4]) { KAR.basari[b[0]] = 1; o.para += 1000; KAR.para += 1000; KAR.xp += 100; o.basari.push({ id: b[0], ad: b[1], txt: b[2] }); BUS.emit('basari', { id: b[0], ad: b[1], txt: b[2] }); }
for (const m in MADALYA) if (!KAR.madalya[m] && MADALYA[m].sart(KAR)) { KAR.madalya[m] = 1; o.para += 3000; KAR.para += 3000; KAR.xp += 300; o.madalya.push({ id: m, ad: MADALYA[m].ad, txt: MADALYA[m].txt }); }
return o;
}
function donat(e, type) {
const y = KAR.yuks[type] || {}, m = num(y.motor), r = num(y.radar); e.liv = KAR.boya[type] || 'std';
if (m || r) { e.J = Object.assign({}, e.J); e.J.thr *= 1 + .05 * m; e.J.dry *= 1 + .05 * m; e.J.mach *= 1 + .02 * m; e.J.radar *= 1 + .12 * r; }
e.mod = { zirh: 1 + .14 * num(y.zirh), radar: 1 + .12 * r, kilit: 1 + .1 * r, fisek: 1 + .1 * num(y.flare), top: 1 + .08 * num(y.top), vur: 1 }; e.hpMax = Math.round(JET[type].hp * ZORLUK[KAR.zorluk].hp); e.sil.fl = 24 + 12 * num(y.flare); e.sil.flMax = e.sil.fl; e.sil.gun = Math.round(e.sil.gun * (1 + .25 * num(y.top))); e.sil.gunMax = e.sil.gun;
if (y.silah) for (const w of e.sil.list) if (SIL[w.id].tur !== 'tank') { w.n += y.silah; w.max += y.silah; }
}
const RAD = { q: [], son: -9, bit: 0, pr: 0, sus: 0 }; let T = 0; const said = new Map(), dedi = new Map(), duydu = new Set(); // duydu: story lines already heard, they are not told again after a retry from a checkpoint
const orada = w => 'kgsoqduexvhltacj'.includes(w) || !!(S && S.kanat.some(e => e.alive && e.kisi === w));
const sureOf = t => 1.1 + t.length * .062;
function radyo(who, txt, pr = 1, omur, x) { if (!txt || S && S.sessiz) return; if (txt.indexOf('{') >= 0) txt = txt.replace('{yer}', halkaVar() || !S ? 'İkmal halkasını işaretledim' : 'En yakın üs ' + usAd((usSec() || { id: 'anka' }).id)).replace(/\{(\w+)\}/g, (a, k) => TUS[k] ? tus(k) : k.startsWith('bas_') ? bas(k.slice(4)) : /^v\d+$/.test(k) ? hizTr(+k.slice(1)) : a); if (RAD.q.length > 14) RAD.q.sort((a, b) => b.pr - a.pr).length = 12; RAD.q.push({ who, txt, pr, x, t: T, o: omur || (pr === 3 ? 60 : pr === 4 ? 3 : pr === 2 ? 7 : 5) }); if (pr === 4) radTik(); }
function hikaye(who, txt, pr = 3) { if (S && S.dev && duydu.has(txt)) return; radyo(who, txt, pr); const r = RAD.q[RAD.q.length - 1]; if (r && !r.h && (!S || !S.sessiz)) r.h = txt; }
function radTik() {
if (!RAD.q.length) return; let b = -1; for (let i = 0; i < RAD.q.length; i++) { const r = RAD.q[i]; if (T - r.t > r.o || r.x && r.x.eski && r.x.eski()) { RAD.q.splice(i--, 1); continue; } if (b < 0 || r.pr > RAD.q[b].pr) b = i; }
if (b < 0) return; const r = RAD.q[b]; if (T < RAD.bit && !(r.pr === 4 && RAD.pr < 4)) return;
RAD.q.splice(b, 1); const sz = dedi.get(r.txt); if (sz !== undefined && T - sz < 60) return; dedi.set(r.txt, T); if (r.h) duydu.add(r.h); const k = KISI[r.who] || KISI.g; RAD.pr = r.pr; RAD.bit = T + sureOf(r.txt) + (r.pr === 3 ? .5 : .9); RAD.son = T;
BUS.emit('radio', { who: r.who, txt: r.txt, pr: r.pr, ad: r.x && r.x.ad || k.ad, renk: k.renk, us: r.x && r.x.us }); try { SND.say(r.who, r.txt, { pr: r.pr, ses: k.ses }); } catch (e) { }
}
function laf(ev, pr = 1, only) {
const L = SOZ[ev]; if (!L) return false; let best = null, n = 0;
for (const l of L) { if (only ? !only.includes(l.w) : !orada(l.w)) continue; if (T - l.z < 90) continue; const last = said.get(l.t); if (last !== undefined && T - last < 90) continue; const w = -l.z + R() * 160; if (!best || w > n) { best = l; n = w; } }
if (!best) return false; best.z = T; said.set(best.t, T); radyo(best.w, best.t, pr); return true;
}
const soguk = {}; /** laf with a cool-down in seconds for the whole event */
const lafS = (ev, sn, pr, only) => { if (T - (soguk[ev] === undefined ? -999 : soguk[ev]) < sn) return false; if (laf(ev, pr, only)) { soguk[ev] = T; return true; } return false; };
let S = null, R = rng(7);
const Z = () => ZORLUK[KAR.zorluk] || ZORLUK.kolay;
const gy = (x, z) => { const h = GEO.h(x, z); return Number.isFinite(h) ? h : 0; };
const pil = (e, o) => { try { PILOT.make(e, o); } catch (x) { console.error('OPS pilot', x); } };
const emir = (e, k, a) => { try { PILOT.emir(e, k, a); } catch (x) { } };
const init = (e, o) => { const z = gy(o.x, o.z); o.y = katDisi(Math.max(o.y, z + (o.alt || 350)), z); FDM.init(e, o); };
const P = p => typeof p === 'string' ? [YER[p].x, YER[p].z] : Array.isArray(p) ? p : [p.x, p.z];
const G = g => S.G[g] || (S.G[g] = []);
const koy = (e, grp) => { e.grp = grp || e.grp || ''; if (e.grp) { const l = G(e.grp); e.kod = e.grp + l.length; l.push(e); } W.add(e); return e; };
const cv = (x, z, h, d) => [x + Math.sin(h * D2R) * d, z - Math.cos(h * D2R) * d];
const C = {
get me() { return W.me; }, get zor() { return KAR.zorluk; }, P, G,
on(brg, d) { return cv(W.me.x, W.me.z, W.me.hdg + brg, d); },
git(p, brg, d) { const q = P(p); return cv(q[0], q[1], brg, d); },
jet(type, o) {
const z = Z(), a = P(o.at), tr = o.tr === undefined ? 1 : o.tr, e = mkJet(type, { tr, yuk: o.yuk || (tr ? 'yakin' : 'hava'), skill: o.skill || .4, pilotAd: o.ad || '' });
if (o.ad) e.ad = o.ad; if (o.liv) e.liv = o.liv; e.as = !!o.as; e.yem = !!o.yem;
const hd = o.hdg === undefined ? W.me ? brgOf(a[0], a[1], W.me.x, W.me.z) : 0 : o.hdg;
init(e, { x: a[0], z: a[1], y: o.y || (W.me ? W.me.y + 200 : 2500), hdg: hd, kt: o.kt || 440, alt: 500 }); if (katman && e.y < katman[0] && gy(a[0], a[1]) + 700 < katman[0]) e.tavan = katman[0] - 100;
if (tr === 1) { e.hpMax = Math.max(12, Math.round(e.hpMax * z.dhp * (o.hp || 1))); if (e.sil) { for (const w of e.sil.list) w.n = Math.min(w.n, KAR.zorluk === 'kolay' ? o.as ? 4 : 1 : 9); } } else if (o.hp) e.hpMax = Math.round(e.hpMax * o.hp);
if (o.rol !== 'ray') pil(e, { skill: tr === 1 ? clamp((o.skill || .4) * z.sk * (1 - .12 * S.yar), .05, 1) : o.skill || .55, rol: o.rol });
return koy(e, o.grp);
},
grup(grp, types, n, o) { const l = [], t = Array.isArray(types) ? types : [types]; let m = o.tam ? n : Math.max(1, n + (n > 2 || Z().n > 0 ? Z().n : 0)); const a = P(o.at), hd = o.hdg === undefined ? W.me ? brgOf(a[0], a[1], W.me.x, W.me.z) : 0 : o.hdg; for (let i = 0; i < m; i++) { const s = i % 2 ? 1 : -1, k = Math.ceil(i / 2), q = cv(...cv(a[0], a[1], hd + 90, s * k * 420), hd, -k * 300); l.push(C.jet(t[i % t.length], Object.assign({}, o, { at: q, y: (o.y || (W.me ? W.me.y + 200 : 2500)) + s * k * 60, hdg: hd, grp }))); } return l; },
kanat(...ks) { for (const k of ks) { if (S.kanat.some(e => e.alive && e.kisi === k)) continue; const i = S.kanat.length, s = i % 2 ? 1 : -1, r = 1 + (i >> 1), m = W.me, q = cv(...cv(m.x, m.z, m.hdg + 90, s * 160 * r), m.hdg, -140 * r), tp = { p: 'f16', m: 'kaan', y: 'f35', z: 'kizil', u: 'su57' }[k]; const e = mkJet(tp, { tr: 0, yuk: ['isi', 'isi', 'radar'], ad: KISI[k].ad, pilotAd: KISI[k].ad, skill: k === 'u' ? .6 : .38 }); e.kisi = k; e.hpMax = Math.round(e.hpMax * (KAR.zorluk === 'kolay' ? 4 : 2.4)); if (k === 'u') e.liv = 'kuzgun'; init(e, { x: q[0], z: q[1], y: m.y + 40 * r, hdg: m.hdg, kt: Math.max(330, m.ias || 400), alt: 200 }); pil(e, { skill: e.skill, rol: 'kanat' }); e.lead = m.id; if (e.ai) e.ai.kol = i + 1; S.kanat.push(e); koy(e, 'kanat'); } },
yer(grp, type, x, z, o = {}) {
const t = HEDEF.TIP[type] ? type : (YEDEK[type] || []).find(q => HEDEF.TIP[q]) || 'radar', bina = HEDEF.TIP[t].k === 'bina'; let e = null, b = 1700; if (bina && !o.yeni) for (const s of S.sah) if (s.alive && s.type === t && !s.grp2) { const d = hyp(s.x - x, s.z - z); if (d < b) { b = d; e = s; } }
if (e) { const { hdg, ...r } = o; Object.assign(e, { tr: 1, sus: 0 }, r); e.grp2 = grp; e.sahne = 0; } else { e = HEDEF.spawn(t, x, z, Object.assign({ tr: 1 }, o, { grp: '' })); for (const s of S.sah) if (s.alive && !s.grp2 && hyp(s.x - e.x, s.z - e.z) < s.r + e.r + 8) { s.sayildi = 1; W.del(s); } }
e.tur0 = type; if (RESIM[type]) e.noPic = false; if (o.ad) e.ad = o.ad; const f = (o.hp || 1) * (e.tr === 1 ? Z().dhp : 1); if (f !== 1) e.hpMax = Math.max(10, Math.round(e.hpMax * f)); if (e.tr === 1) e.skill = (KAR.zorluk === 'kolay' ? .25 : KAR.zorluk === 'orta' ? .36 : .62) * (1 - .15 * S.yar); e.grp = grp; const l = G(grp); e.kod = grp + l.length; l.push(e); return e; },
sahne(key, l = 2, o = {}) { if (!HEDEF.yerlesim || S.sahK[key] || !YER[key] || YER[key].k === 'vadi') return; S.sahK[key] = 1; let r; try { r = HEDEF.yerlesim(key, l, Object.assign({ grp: 'sahne' }, o)); } catch (e) { console.error('OPS sahne ' + key, e); return; } for (const e of r.list) { e.sahne = 1; if (r.hava.includes(e)) { if (e.k !== 'gemi') { e.sayildi = 1; W.del(e); continue; } e.sus = true; } S.sah.push(e); } },
savunma(grp, p, list, o) { const q = P(p); return list.map(([t, b, d]) => { const a = C.kara(...cv(q[0], q[1], b, d)); return C.yer(grp, t, a[0], a[1], o); }); },
kara(x, z) { let best = null, bs = 1e9; for (let i = 0; i < 60; i++) { const a = i * 2.4, r = i * 55, X = x + Math.cos(a) * r, Zz = z + Math.sin(a) * r, h = gy(X, Zz); if (sea(X, Zz) || h < .5 || pistte(X, Zz) || S.sah.some(s => s.alive && !s.grp2 && s.k === 'bina' && hyp(s.x - X, s.z - Zz) < s.r + 9)) continue; const s = Math.abs(gy(X + 40, Zz) - gy(X - 40, Zz)) + Math.abs(gy(X, Zz + 40) - gy(X, Zz - 40)), c = s * 6 + r * .1; if (c < bs) { bs = c; best = [X, Zz]; } if (s < 5 && best) break; } return best || [x, z]; },
deniz(x, z, free = 350) { for (let i = 0; i < 260; i++) { const a = i * 2.4, r = Math.sqrt(i) * 260, X = x + Math.cos(a) * r, Zz = z + Math.sin(a) * r; let ok = sea(X, Zz); for (let j = 0; ok && j < 8; j++) ok = sea(X + Math.cos(j * .785) * free, Zz + Math.sin(j * .785) * free); if (ok) return [X, Zz]; } return [x, z]; },
ray(e, pts, v, o = {}) { const p = pts.map(q => q.length > 2 ? q : [q[0], q[1], e.y]), h = e.ray ? e.ray.h : brgOf(e.x, e.z, p[0][0], p[0][1]); e.ai = null; e.ray = Object.assign({ p, i: 0, v, vh: v, h, don: 6, r: 0, y: e.y, top: 0 }, o); if (!S.ray.includes(e)) S.ray.push(e); rayla(e, 0); return e; },
hava(type, o) { const a = P(o.at), k = type === 'heli' ? 'heli' : type === 'iha' || type === 'seyirF' ? 'iha' : 'jet', J = HAVA[type] || Object.assign({}, HAVA.iha, { ad: 'Seyir füzesi', len: 6, span: 3, ir: .8, rcs: .3 }), base = HAVA[type] ? type : 'iha', e = mkJet(base, { tr: o.tr === undefined ? 1 : o.tr, yuk: [] }); e.k = k; e.type = type; e.J = J; e.ad = o.ad || J.ad; e.r = Math.max(4, J.len * .45); e.sil = { gun: 0, list: [], sec: 0, fl: o.fl === undefined ? 0 : o.fl }; if (o.liv) e.liv = o.liv; if (o.kisi) e.kisi = o.kisi; const hd = o.hdg === undefined ? 0 : o.hdg; e.x = a[0]; e.z = a[1]; e.y = Math.max(o.y || 1500, gy(a[0], a[1]) + (o.agl || 200)); Q.hpr(hd, 0, 0, e.q); if (type !== 'seyirF') { try { FDM.init(e, { x: e.x, y: e.y, z: e.z, hdg: hd, kt: (o.v || 180) / KT }); } catch (x) { } } e.hpMax = Math.max(8, Math.round((type === 'seyirF' ? 22 : J.hp) * (o.hp || 1) * (e.tr === 1 ? Z().dhp : 1))); return koy(e, o.grp); },
soz: (w, t, pr = 3) => hikaye(w, t, pr), laf: (ev, pr) => laf(ev, pr),
sonra(sn, f, kal) { S.zam.push({ t: S.t + sn, f, faz: kal ? -1 : S.faz }); },
not(txt, k = 'bilgi') { BUS.emit('note', { txt, k }); try { UI.note(txt, k); } catch (e) { } },
vur(e, pts, by, why = 'bomba') { if (e && e.alive) { try { SILAH.hasar(e, pts, by || null, why); } catch (x) { console.error(x); } } }, boom,
halka(grp, x, z, y, hdg, r = 120, ad = 'Halka') { const e = mkE({ k: 'isaret', type: 'halka', ad, tr: 2, x, z, y, r, hpMax: 1e9, q: Q.hpr(hdg || 0, 0, 0) }); e.halka = 1; return koy(e, grp); },
halkalar(grp, pts, d, agl) { let left = d * .5, k = 0; for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], L = hyp(b[0] - a[0], b[1] - a[1]), h = brgOf(a[0], a[1], b[0], b[1]); while (left < L) { const u = left / L, x = lerp(a[0], b[0], u), z = lerp(a[1], b[1], u); let g = gy(x, z); for (const w of [-600, 600]) { const q = cv(x, z, h, w); g = Math.max(g, gy(q[0], q[1])); } const e = C.halka(grp, x, z, g + agl, h, 130, (++k) + '. halka'); left += d; } left -= L; } return G(grp); },
halkaYol(grp, id, a, b, d, agl) { const p = GEO.yol(id, 200), yak = q => { let n = 0, m = 1e18; p.forEach((o, i) => { const l = hyp(o.x - q[0], o.z - q[1]); if (l < m) { m = l; n = i; } }); return n; }, s = Math.round(d / 200); let k = 0; for (let i = yak(a) + (s >> 1), e = yak(b); i <= e; i += s) { const o = p[i], n = p[Math.min(i + 2, p.length - 1)], v = p[Math.max(0, i - 2)]; C.halka(grp, o.x, o.z, gy(o.x, o.z) + agl, brgOf(v.x, v.z, n.x, n.z), 130, (++k) + '. halka'); } return G(grp); },
wx: o => wset(o), bitir: (ok, n) => bitir(ok, n), canli: g => G(g).filter(e => e.alive).length,
ses(k) { try { SND.play(k); } catch (e) { } }
};
const USLER = Object.keys(YER).filter(k => YER[k].k === 'us').map(k => YER[k]);
const pistte = (x, z) => USLER.some(y => { const dx = x - y.x, dz = z - y.z; if (Math.abs(dx) + Math.abs(dz) > 7000) return false; const a = y.hdg * D2R, f = dx * Math.sin(a) - dz * Math.cos(a), s = dx * Math.cos(a) + dz * Math.sin(a); return Math.abs(f) < y.len / 2 + 250 && s > -110 && s < 440; });
const sea = (x, z) => { try { return !!GEO.sea(x, z); } catch (e) { return gy(x, z) <= 0; } };
const YEDEK = { sam_atar: ['sam_k'], ewr: ['radar'], zpt: ['tank'], arac: ['kamyon', 'tank'], kamyon: ['arac', 'tank'], tanker_k: ['kamyon', 'arac', 'tank'], komuta_arac: ['arac', 'tank'], depo: ['hangar'], cephane: ['depo', 'hangar'], yakit: ['petrol_tank', 'depo', 'hangar'], petrol_tank: ['yakit', 'depo', 'hangar'], rafineri: ['petrol', 'yakit', 'hangar'], petrol: ['yakit', 'hangar'], kule: ['hangar'], komuta: ['hangar'], kisla: ['hangar'], jenerator: ['yakit', 'depo', 'radar'], siginak: ['komuta', 'hangar'], kopru: ['hangar'], baraj: ['hangar'], gemi_k: ['gemi_f'], gemi_c: ['gemi_k', 'gemi_f'], gemi_y: ['gemi_k', 'gemi_f'], denizalti: ['gemi_k', 'gemi_f'], ucak_yer: ['hangar'], heli_yer: ['ucak_yer', 'hangar'], pist: ['hangar'], aaa: ['sam_k', 'radar'], konteyner: ['depo', 'hangar'], gokkiran: ['komuta', 'hangar'] };
function rayla(e, dt) {
const r = e.ray, t = r.p[r.i]; if (!e.alive) return; if (r.x === undefined) { r.x = e.x; r.z = e.z; } e.x = r.x; e.z = r.z; // the rail owns the place, whatever the flight model did to it
if (t) {
const dx = t[0] - e.x, dz = t[1] - e.z, d = hyp(dx, dz), w = wrap180(brgOf(e.x, e.z, t[0], t[1]) - r.h), md = r.don * dt; r.h = wrap360(r.h + clamp(w, -md, md)); r.r = lerp(r.r, clamp(w * 1.2, -1, 1) * (r.yer || r.deniz ? 0 : 28), Math.min(1, dt * .9));
if (d < Math.max(r.yer ? 12 : 45, r.v * 1.2) || d < r.v * 6 && Math.abs(w) > 100) { r.i++; if (r.i >= r.p.length) { if (r.loop) r.i = 0; else if (r.son) { const f = r.son; r.son = null; f(e); if (!e.ray) return; } } }
}
if (e.type === 'bomber' && t && (r.son || !r.i) && hyp(t[0] - e.x, t[1] - e.z) < 2600) e.bomT = W.t + 3; // the doors open on the bomb run
r.vh = approach(r.vh, r.i >= r.p.length && r.dur ? 0 : r.v, dt * (r.yer ? 3 : 8)); const v = r.vh, c = Math.sin(r.h * D2R), s = -Math.cos(r.h * D2R), y0 = e.y; e.x += c * v * dt; e.z += s * v * dt; r.x = e.x; r.z = e.z;
if (r.yer) { const y = gy(e.x, e.z), q = gy(e.x + c * 8, e.z + s * 8); e.y = y + (r.top || 0); Q.hpr(r.h, Math.atan2(q - y, 8) * R2D, 0, e.q); e.vy = 0; }
else if (r.deniz) { Q.hpr(r.h, 0, 0, e.q); }
else { const want = r.agl ? Math.max(gy(e.x + c * v * 3, e.z + s * v * 3), gy(e.x + c * v * 8, e.z + s * v * 8), gy(e.x, e.z)) + r.agl : Math.max(t ? t[2] : r.y, gy(e.x + c * v * 5, e.z + s * v * 5) + 120), vy = clamp((want - r.y) * .25, -(r.tir || 12), r.tir || (r.agl ? 45 : 14)); r.y += vy * dt; if (r.y < gy(e.x, e.z) + 12) r.y = gy(e.x, e.z) + 12; e.y = r.y; Q.hpr(r.h, Math.atan2(vy, Math.max(20, v)) * R2D * (e.k === 'heli' ? .3 : 1) - (e.k === 'heli' ? 3 : 0), r.r, e.q); e.vy = vy; if (dt) e.vy = (e.y - y0) / dt; }
e.vx = c * v; e.vz = s * v; e.hdg = r.h; e.tas = v; e.mach = v / AIR.a(e.y); e.alt = e.y / FT; e.ra = e.y - gy(e.x, e.z); if (e.k !== 'kara' && e.k !== 'gemi') { e.ias = v / KT * Math.sqrt(AIR.rho(e.y)); e.pit = 0; e.rol = r.r; e.thrN = .8; e.g = 1; if (e.ctl) { e.ctl.pit = e.ctl.rol = e.ctl.yaw = 0; e.ctl.gear = 0; } }
}
const enYakin = l => { let b = null, d = 1e12; for (const e of l) if (e.alive) { const q = hyp(e.x - W.me.x, e.z - W.me.z); if (q < d) { d = q; b = e; } } return b; };
const KOS = {
vur(o) { const l = G(o.grp), al = l.filter(e => e.alive).length; o.max = Math.min(o.kac || 999, l.length + (o.gelecek || 0)); o.n = Math.min(o.max, l.length - al); const sc = W.me.kilit && W.me.kilit.hedef; o.e = al > 1 && sc && sc.alive && l.includes(sc) && !SILAH.yolda(sc) ? sc /* the target in the player's sight and the marker are the same one */ : al > 1 && l.find(e => e.alive && SILAH.yolda(e)) && enYakin(l.filter(e => !SILAH.yolda(e))) || enYakin(l); if (l.length && (al === 0 && !o.gelecek || o.kac && o.n >= o.kac)) o.ok = true; },
git(o) { if (o.yr === undefined) o.yr = o.p; const a = o.kim ? G(o.kim)[0] : null, p = a ? [a.x, a.z] : P(o.yr), d = hyp(p[0] - W.me.x, p[1] - W.me.z); o.pos = a ? null : { x: p[0], z: p[1], y: o.y || gy(p[0], p[1]) + 1200 }; o.e = a; if (o.d0 === undefined) o.d0 = d; o.p = clamp(1 - (d - o.r) / Math.max(1, o.d0 - o.r), 0, 1); o.max = 0; if (d < o.r) o.ok = true; },
kapi(o) {
const l = G(o.grp), m = W.me; o.max = l.length; o.i = o.i || 0; const e = l[o.i]; o.e = e || null; o.n = o.i;
if (!e) { o.ok = true; return; } const nx = l[o.i + 1], f = Q.rot(e.q, 0, 0, -1, KOS.a), geride = (m.x - e.x) * f[0] + (m.z - e.z) * f[2], d = dist(m, e);
if (o.dm === undefined || o.di !== o.i) { o.dm = d; o.di = o.i; } o.dm = Math.min(o.dm, d);
if (nx && dist(m, nx) < d && geride > 0 || geride > 900 || o.dm < 1600 && d > o.dm + 420) { halkaGec(e, o, false); } // a missed ring never sends anybody back
},
foto(o) {
const l = G(o.grp), m = W.me; o.max = l.length; let b = null, bd = 1e9; for (const e of l) if (!e.foto) { const d = dist(e, m); if (d < bd) { bd = d; b = e; } } o.e = b; o.n = l.filter(e => e.foto).length; if (!b) { o.ok = true; o.p = 1; return; }
if (!b.alive) { b.foto = 1; o.n++; if (o.n >= o.max) o.ok = true; C.soz('g', 'Onu vurdun, enkazı uydudan çektik. Bu kare de tamam.', 2); return; } // shot before the picture: never a dead end
const f = Q.inv(m.q, b.x - m.x, b.y - m.y, b.z - m.z, KOS.a), on = bd < (o.uz || 5200) && -f[2] > bd * .35 && GEO.los({ x: b.x, y: b.y + 25, z: b.z }, m); b.cek = clamp((b.cek || 0) + (on ? .2 / 2.2 : -.03), 0, 1); o.p = b.cek; if (on && b.cek > .05 && !b.fs) { b.fs = 1; C.not('Kamera kayıtta, burnunu hedefte tut', 'iyi'); }
if (b.cek >= 1) { b.foto = 1; S.ist.foto++; KAR.ist.foto++; puanla(250, 'Fotoğraf çekildi'); C.ses('foto'); o.n++; C.not('Fotoğraf tamam: ' + (b.ad || 'hedef'), 'iyi'); if (o.n >= o.max) o.ok = true; }
},
kal(o) { o.t = (o.t || 0) + .2; o.max = 0; o.p = clamp(o.t / o.sn, 0, 1); o.kalan = Math.max(0, o.sn - o.t); if (o.grp) o.e = enYakin(G(o.grp)); if (o.t >= o.sn) o.ok = true; },
koru(o) { const l = G(o.grp), al = l.filter(e => e.alive); o.max = l.length; o.n = al.length; o.p = al.length ? al.reduce((a, e) => a + e.hp, 0) / l.length : 0; o.e = null; o.koru = 1; if (l.length && al.length < (o.min || 1)) o.fail = true; else if (o.min > 1 || o.uyar) { const w = al.find(e => e.hp < .35 && !e.uyar); if (w) { w.uyar = 1; C.soz('g', (w.ad || 'Koruduğumuz hedef') + ' ağır yaralı, acele et!', 2); } } },
vardi(o) { const l = G(o.grp); o.max = l.length; o.n = l.filter(e => e.vardi).length; o.e = enYakin(l); o.koru = 1; const a = l.filter(e => e.alive); if (a.length) o.p = Math.max(...a.map(e => e.ray ? (e.ray.i + .5) / e.ray.p.length : 1)); if (a.length && a.every(e => e.vardi)) o.ok = true; },
alcak(o) { const m = W.me; if (o.basla !== undefined && S.faz < o.basla) return; if (o.son !== undefined && S.faz > o.son) { o.ok = !o.fail; return; } if (m.ra > o.m) { o.t = (o.t || 0) + .2; if (o.t > 1.5 && !o.uy) { o.uy = 1; C.soz('g', 'Çok yüksektesin, seni görecekler. Alçal!', 2); } if (o.t > o.sn) { o.fail = true; if (o.gordu) o.gordu(C); } } else { o.uy = 0; o.t = Math.max(0, (o.t || 0) - .1); } o.p = clamp(1 - (o.t || 0) / o.sn, 0, 1); },
sure(o) { o.kalan = Math.max(0, o.sn - S.t); o.p = o.kalan / o.sn; if (o.kalan <= 0) o.fail = true; },
temiz(o) { if (S.sivil > 0) o.fail = true; }, topla(o) { o.max = o.kac || 1; o.n = Math.min(o.max, S.vur.top); if (o.n >= o.max) o.ok = true; }, ciziksiz(o) { if (W.me.hp < (o.hp || .5)) o.fail = true; o.p = W.me.hp; },
in(o) { const m = W.me, y = YER[o.us || 'anka']; o.pos = { x: y.x, z: y.z, y: gy(y.x, y.z) + 5 }; if (m.gnd && m.alive && Math.abs(m.ias) < 45 && hyp(m.x - y.x, m.z - y.z) < y.len * .8 + 600) { o.dur = (o.dur || 0) + .2; if (o.dur > .6) o.ok = true; } },
us(o) { const m = W.me, v = usV(); let b = o.us && usYer(o.us); if (!b || b.kapali) b = usSec() || b; o.max = 0; if (!b) { o.ok = true; return; } o.isK = 'us'; o.usId = o.is === 'kalk' ? '' : b.id; o.pos = { x: b.x, z: b.z, y: b.y + 250 }; o.isAd = usAd(b.id); if (o.is === 'kalk') { if (!m.gnd && m.ra > 60) o.ok = true; return; } if (!v) return; if (o.us && b.id === o.us && v.us !== o.us && (v.ph === 'cagri' || v.ph === 'yaklasma')) US.iste(o.us); if (!m.gnd || o.us && b.id === o.us && v.us !== o.us) return; if (o.is === 'bakim') { o.p = v.ilerle || 0; if (!v.basla && (/hazir|taksi2|pistbasi/.test(v.ph) || o.erken && v.ph === 'bakim' && v.t > o.erken)) o.ok = true; } else if (/park|bakim|hazir/.test(v.ph) || o.is === 'in' && v.ph === 'taksi') o.ok = true; },
ozel(o) { const r = o.f(C, o); if (r === true) o.ok = true; else if (r === false) o.fail = true; }, a: [0, 0, 0]
};
function halkaGec(e, o, ok) { if (e.gecti !== undefined) return; e.gecti = ok; o.i++; o.n = o.i; o.gec = (o.gec || 0) + (ok ? 1 : 0); e.alive = false; if (ok) { S.ist.halka++; KAR.ist.halka++; puanla(60, 'Halka', true); C.ses('tamam'); BUS.emit('halka', e); lafS('gecis', 25, 0); } else { S.kacan = (S.kacan || 0) + 1; } W.del(e); if (!G(o.grp)[o.i]) o.ok = true; }
function puanla(p, txt, sessiz) { if (!S || S.tur === 'menu') return; p = Math.round(p); S.puan = Math.max(0, S.puan + p); OPS_.puan = S.puan; BUS.emit('puan', { p, txt, kombo: S.kombo.n, sessiz }); }
function komboArt() { const k = S.kombo; k.n = T - k.z < 16 ? k.n + 1 : 1; k.z = T; k.t = 1; if (k.n > S.ist.enKombo) S.ist.enKombo = k.n; if (k.n > KAR.ist.enKombo) KAR.ist.enKombo = k.n; if (k.n === 2) lafS('ikili', 40, 2); else if (k.n === 3) lafS('uclu', 40, 2); else if (k.n > 3) lafS('dortlu', 60, 2); return 1 + Math.min(8, k.n - 1) * .25; }
const kimin = by => by ? by.by && by.by.k ? by.by : by : null, benim = by => !!by && !!W.me && (by === W.me || kimin(by) === W.me);
const DEGER = { bomber: 500, awacs: 600, tanker: 450, heli: 180, iha: 70, seyirF: 120, gemi_f: 900, gemi_k: 600, denizalti: 900, gemi_c: 500, gemi_y: 350, sam_u: 350, sam_k: 250, sam_atar: 250, radar: 260, ewr: 300, aaa: 140, tank: 140, zpt: 120, arac: 80, kamyon: 80, siginak: 1200, komuta: 700, kopru: 700, gokkiran: 5000, hangar: 300, depo: 280, cephane: 350, yakit: 250, petrol_tank: 220, jenerator: 400, pist: 350, ucak_yer: 260 };
const deger = e => e.as ? 1500 : JET[e.type] ? 200 + 20 * (JET[e.type].cev + JET[e.type].hiz + JET[e.type].giz - 12) : DEGER[e.tur0] || DEGER[e.type] || clamp(e.hpMax, 60, 600);
const hava = e => e.k === 'jet' || e.k === 'heli' || e.k === 'iha';
function onKill(d) {
const e = d.e, me = W.me; if (!S || !e || e.sayildi || e.k === 'fuze' || e.k === 'bomba' || e.k === 'parasut' || e.k === 'isaret') return; e.sayildi = 1; e.oldu = T; const by = kimin(d.by), ben = benim(d.by);
if (e === me) { olum(); return; }
if (e.tr === 2 || e.k === 'sivil') { if (ben) sivilVur(e); return; }
if (e.tr === 0) { if (e.kisi && S.kanat.includes(e)) { if (!e.atS) radyoKisi('kanatDustu', e.kisi, 3); S.kanatKayip++; } else if (ben) { puanla(-500, 'Dost vuruldu'); laf('dost', 3); } return; }
const v = deger(e);
if (ben) {
const m = komboArt(), top = d.why === 'top'; puanla(v * m * (top ? 1.25 : 1), e.ad + (top ? ' (topla)' : ''));
if (hava(e)) { if (e.k === 'iha') { S.vur.iha++; KAR.ist.iha++; } else { S.vur.hava++; KAR.ist.hava++; if (e.hpMax > 200 && !e.as) KAR.ist.agir++; } if (top) { S.vur.top++; KAR.ist.top++; } if (e.as) KAR.ist.as++; KAR.ist.tip[e.type] = (KAR.ist.tip[e.type] || 0) + 1; }
else if (e.k === 'gemi') { S.vur.gemi++; KAR.ist.gemi++; } else { S.vur.yer++; KAR.ist.yer++; if (/sam|aaa|radar|ewr/.test(e.type)) KAR.ist.sam++; }
if (S.kombo.n < 2 || R() < .35) { if (e.sozlu) { } else if (hava(e)) { if (e.hpMax > 200) lafS('vurduBuyuk', 8, 2); else lafS(top ? 'vurduTop' : 'vurdu', 4, 2); if (R() < .3 && S.tur !== 'egitim') lafS('dusman', 22, 1); } else lafS(e.k === 'gemi' ? 'vurduGemi' : 'vurduYer', 6, 2); }
const s = S.kanat.find(k => k.alive && k.dert === e.id); if (s) { s.dert = 0; radyoKisi('tesekkur', s.kisi, 2); KAR.ist.yardim++; puanla(150, 'Kanat arkadaşını kurtardın'); }
} else { if (e.benT && T - e.benT < 18) { puanla(v * .5, 'Yardım: ' + e.ad); } if (by && by.kisi && orada(by.kisi)) { if (T - (soguk.kv || -99) > 7) { soguk.kv = T; radyoKisi('kanatVurdu', by.kisi, 1); } } }
if (e.type === 'gokkiran') { const w = mkE({ k: 'isaret', type: 'gokkiran', ad: 'Enkaz', tr: 2, x: e.x, y: e.y, z: e.z, r: 1, hpMax: 1e9, q: e.q.slice() }); w.kirik = 1; w.tut = 0; W.add(w); w.noPic = false; try { FX.fire(e.x, e.y + 60, e.z, 6); } catch (x) { } }
if (S.M && S.M.kill) S.M.kill(C, e, ben);
}
const radyoKisi = (ev, w, pr) => laf(ev, pr, w);
function sivilVur(e) { if (e && e.svs) return; if (e) e.svs = 1; if (T - (soguk.sv || -99) < 1) return; soguk.sv = T; S.sivil++; KAR.ist.sivil++; puanla(-400, 'Sivil bölge'); laf('sivil', 4); C.not('Sivil bölgeye ateş ettin: 400 puan ceza', 'kotu'); if (S.sivil === 8 && S.tur === 'gorev') bitir(false, 'Sivil bölgeye tekrar tekrar ateş ettin. Komuta seni geri çağırdı.'); }
function karistir() { if (T <= (S.jamT || 0)) return; const sn = Math.round(10 + 3 * S.yar + (KAR.zorluk === 'zor' ? 0 : clamp((S.ft - 170) / 8, 0, 35))), l = W.list.filter(q => q.alive && q.tr === 1 && YERK[q.k] && !q.sus) ; if (!l.length) return; S.jamT = T + sn + 14 - 2 * S.yar; for (const q of l) q.sus = true; radyo('g', S.jamN++ ? 'Radarları yine sustu, ' + sn + ' saniyen var!' : 'Radarlarını karıştırıyorum! ' + sn + ' saniyen var, şimdi vur!', 4); C.sonra(sn, () => { for (const q of l) q.sus = false; }, 1); }
function onHit(d) {
if (!S || !d.e) return; const e = d.e, me = W.me;
if (e === me && S.yar > 1 && d.by && YERK[d.by.k]) karistir();
if (e === me) { S.ist.yara++; if (e.hp < .3 && T - (soguk.ay || -99) > 30) { soguk.ay = T; laf('agirYara', 3); } else lafS('yara', 14, 2); return; }
if (benim(d.by)) { e.benT = T; if (d.why === 'fuze' || d.why === 'bomba' || d.why === 'roket') { S.ist.isabet++; KAR.ist.isabet++; } if (e.tr === 0) lafS('dost', 15, 3); if (hostile(e, me) && e.alive && e.hp < .7 && e.hp > 0) lafS('isabet', 12, 1); if (hostile(e, me)) S.sonIs = T; }
else if (hostile(e, me) && kimin(d.by) && kimin(d.by).kisi && d.pts < 900 && !e.wy) { e.wy = 1; if (e.hp <= 0) e.hp = Math.max(e.hp + .5 * d.pts / e.hpMax, .22); else e.hp += .4 * d.pts / e.hpMax; } // the first hit of a wingman only wounds: the kill is for the player
else if (e.kisi && S.kanat.includes(e) && e.alive) { if (T - (e.yT || -99) > 25) { e.yT = T; radyoKisi('kanatYara', e.kisi, 1); } }
}
function onLaunch(d) { if (!S || !d) return; const m = d.e || d.fuze || {}, by = kimin(d.by || m.by); if (by === W.me) { S.ist.atis++; KAR.ist.atis++; S.sonIs = S.atT = T; S.cekil = 0; if (m.type && SIL[m.type]) S.sarf.sil[m.type] = (S.sarf.sil[m.type] || 0) + 1; return; } if (d.at === W.me && by && by.tr === 1) { const yer = by.k === 'kara' || by.k === 'gemi'; if (yer) lafS('sam', 12, 4) || lafS('fuze', 7, 4); else lafS('fuze', 7, 4); if (R() < .3) lafS('dusmanAtes', 30, 1); } else if (by && by.kisi && by.tr === 0 && R() < .4) { if (T - (soguk.kf || -99) > 18) { soguk.kf = T; radyoKisi('kanatFuze', by.kisi, 0); } } }
function onMiss(d) { if (!S || !d) return; const m = d.e || d, by = kimin(m.by || d.by); if (m.S && m.S.tur !== 'hava') return; if (by === W.me) lafS('iska', 14, 1); else if ((m.hedef || m.son || d.at || d.hedef) === W.me) { KAR.ist.kacis++; S.ist.kacis++; puanla(50, 'Füzeden kaçtın', true); lafS('kurtuldu', 14, 2); } }
const OPS_ = { gorev: null, hint: '', uyari: '', end: null, isaret: null, puan: 0, kombo: { n: 0, t: 0 }, istenen: '', istenenT: -99, atlaVar: false, kapali: false };
const dene = { id: '', n: 0 };
function yeni(M, tur, cfg) {
if (usVar()) US.reset(); if (typeof ARIZA !== 'undefined') ARIZA.reset(); W.clear(); W.t = 0; W.on = true; T = 0; RAD.q.length = 0; RAD.bit = 0; RAD.pr = 0; for (const k in soguk) delete soguk[k]; said.clear(); dedi.clear(); for (const k in SOZ) for (const l of SOZ[k]) l.z = -999 + R() * 60; R = rng((Date.now() ^ KAR.ist.ucus * 7919) >>> 0); if (cfg.tohum) R = rng(cfg.tohum);
S = { M, tur, cfg, t: 0, ft: 0, faz: -1, G: {}, hed: [], kal: [], ray: [], zam: [], kanat: [], puan: 0, kombo: { n: 0, z: -99, t: 0 }, vur: { hava: 0, yer: 0, gemi: 0, iha: 0, top: 0 }, ist: { atis: 0, isabet: 0, yara: 0, kacis: 0, halka: 0, foto: 0, enKombo: 0 }, sivil: 0, kanatKayip: 0, sonIs: 0, bitT: 0, tik: 0, d: {}, kontrol: 0, sirada: null, ikm: null, sah: [], sahK: {}, bos: 0, yar: dene.id === M.id ? Math.min(6, dene.n) : 0, olT: 0, jamN: 0, hz: null, bek: false, donus: null, sarf: { sil: {}, yakit: 0, top: 0, fisek: 0, hasar: 0, us: 0 }, inis: null, usN: '', usNT: -99, usSay: 0 };
Object.assign(OPS_, { gorev: { ad: M.ad, tur, bolum: M.bolumAd || '', faz: 0, fazN: M.faz.length, fazAd: '', hedefler: [], sure: 0, kalan: null, sirada: null }, hint: 'Hazır ol', uyari: '', end: null, isaret: null, puan: 0, kombo: S.kombo, atlaVar: false, atlaAd: '', bekle: false, usOneri: null, donus: null }); rapor = null;
}
function bulutDisi(o) { if (katman || o.y - gy(o.x, o.z) < 700 || typeof WORLD === 'undefined' || !WORLD.cloudAt) return o.y; let b = o.y, m = 1e9; try { /* clouds stand on the height of the land around the jet, so the weather has to know the place first */ const me = W.me; W.me = { x: o.x, y: o.y, z: o.z }; try { WORLD.set({ wx: WORLD.env.wx, now: true }); } finally { W.me = me; } for (const d of [0, 400, -400, 800, -700, 1200, 1700]) { const y = o.y + d; let s = Math.abs(d) * 1e-4; for (let f = -60; f < 2400; f += 270) { const q = cv(o.x, o.z, o.hdg, f); if (y < gy(q[0], q[1]) + 450) s += 1; s += WORLD.cloudAt(q[0], y, q[1]) * (f < 1000 ? 1.5 : 1); } if (!(s >= m)) { m = s; b = y; } if (m < .15) break; } } catch (e) { return o.y; } return b; }
function ben(type, yuk, o) { const j = JET[type] ? type : 'kaan', e = mkJet(j, { tr: 0, yuk, pilotAd: KAR.ad }); donat(e, j); e.grp = 'ben'; const pos = { x: o.x, z: o.z, y: bulutDisi(o), hdg: o.hdg, kt: o.kt || 440, alt: o.alt || 220 }; init(e, pos); W.add(e); W.me = e; return e; }
function basla(M, tur, cfg, dev) {
yeni(M, tur, cfg); S.dev = !!dev; if (!dev) duydu.clear(); wset({ tod: M.tod, wx: M.wx }); const b = typeof M.bas === 'function' ? M.bas(cfg) : M.bas, d = dev && dev.me, type = cfg.type || (tur === 'gorev' ? KAR.secili : 'kaan'), yuk = cfg.yuk || KAR.yuk[type] && tur !== 'gorev' && KAR.yuk[type] || M.yuk || 'hava';
ben(type, yuk, d ? { x: d.x, z: d.z, y: Math.max(d.y, onGy(d.x, d.z, d.hdg) + 400), hdg: d.hdg, kt: 430, alt: 500 } : b); S.yuk = yuk; S.type = type; gemiKur(M, cfg); usAc(M); if (S.yar) { W.me.hpMax = Math.round(W.me.hpMax * (1 + .36 * S.yar)); if (S.yar === 2) C.sonra(4, () => C.not('Yer ekibi jetine ek zırh taktı', 'iyi'), true); }
if (!cfg.sade) for (const k of new Set([M.yer, M.merkez, ...(M.sahne || [])])) if (k) C.sahne(k, M.sahneL || 2, M.sahneO);
KAR.ist.ucus++; KAR.ist.jet[type] = (KAR.ist.jet[type] || 0) + 1; if (!dev && ustenKur(M, cfg, b)) { isaretle(); ipucu(); return OPS_; } icerik(dev); isaretle(); ipucu(); return OPS_;
}
function icerik(dev) {
const M = S.M, cfg = S.cfg; if (M.kur) M.kur(C); if (M.kanat && !cfg.yalniz) C.kanat(...M.kanat); for (const o of M.kal || []) S.kal.push(hedef(o));
if (dev && dev.faz > 0) { // rebuild the world up to the checkpoint: earlier phases are set up silently, then their targets vanish
S.sessiz = true; for (let i = 0; i < dev.faz && i < M.faz.length; i++) { S.faz = i; const f = M.faz[i]; if (f.kur) f.kur(C); for (const o of f.hed || []) if (o.k !== 'koru' && o.k !== 'vardi' && o.grp) for (const e of G(o.grp).slice()) if (e.tr !== 0) { e.sayildi = 1; W.del(e); } S.zam.length = 0; if (f.bit) f.bit(C); } S.sessiz = false; RAD.q.length = 0;
for (const k in dev.ray || {}) { const q = dev.ray[k]; for (const g in S.G) for (const e of S.G[g]) if (e.kod === k) { if (!q.a) { e.sayildi = 1; W.del(e); continue; } e.x = q.x; e.y = q.y; e.z = q.z; e.hp = Math.max(.5, q.hp); if (e.ray) { e.ray.i = Math.min(q.i, e.ray.p.length); e.ray.y = q.y; e.ray.x = q.x; e.ray.z = q.z; e.ray.h = q.h; } if (q.v) e.vardi = true; } }
S.puan = OPS_.puan = num(dev.puan); S.t = num(dev.t); S.kontrol = num(dev.kez) + 1; if (dev.el) S.d = clone(dev.el); for (let i = 0; i < S.kal.length; i++) if (dev.kal && dev.kal[i]) { if (dev.kal[i].f && S.kal[i].opt) S.kal[i].fail = true; }
fazaGir(dev.faz, true); // never restart in the middle of a missile site
for (const o of S.hed) if (o.k === 'vur' && !o.opt) { const l = G(o.grp).filter(e => e.alive && !hava(e)); if (!l.length) continue; const m = W.me, e = enYakin(l); if (dist(e, m) < 8500) { const q = cv(e.x, e.z, dist(e, m) > 1500 ? brgOf(e.x, e.z, m.x, m.z) : m.hdg + 180, 9200); let y = 0; for (let i = 0; i < 8; i++) y = Math.max(y, gy(lerp(q[0], e.x, i / 10), lerp(q[1], e.z, i / 10))); init(m, { x: q[0], z: q[1], y: Math.max(y + 260, gy(q[0], q[1]) + 300), hdg: brgOf(q[0], q[1], e.x, e.z), kt: 430, alt: 250 }); S.kanat.forEach((w, i) => { const p = cv(...cv(q[0], q[1], m.hdg + 90, (i % 2 ? 1 : -1) * 220 * (1 + (i >> 1))), m.hdg, -200); init(w, { x: p[0], z: p[1], y: m.y + 60, hdg: m.hdg, kt: 430 }); }); } break; }
uzakBas();
} else fazaGir(0);
}
function uzakBas() {
const m = W.me, L = S.hed.filter(o => !o.opt); if (!m || m.gnd || usV() || L.some(o => o.k === 'us' || o.k === 'kapi' || o.k === 'git')) return; const o = L.find(o => o.k === 'vur' && G(o.grp).some(e => e.alive)), e = o ? enYakin(G(o.grp).filter(e => e.alive)) : (L.find(o => o.k === 'vardi' && o.e && o.e.alive) || {}).e; if (!e || hyp(e.x - m.x, e.z - m.z) < 24000) return;
const b = brgOf(e.x, e.z, m.x, m.z), q = cv(e.x, e.z, b, 13000), h = wrap360(b + 180), y = Math.max(m.y, onGy(q[0], q[1], h) + 500); init(m, { x: q[0], z: q[1], y, hdg: h, kt: 430, alt: 400 }); S.kanat.forEach((w, i) => { if (!w.alive) return; const p = cv(...cv(q[0], q[1], h + 90, (i % 2 ? 1 : -1) * 220 * (1 + (i >> 1))), h, -200); init(w, { x: p[0], z: p[1], y: y + 60, hdg: h, kt: 430 }); });
}
const hedef = o => Object.assign({ ok: false, fail: false, opt: false, e: null, n: 0, max: 0, p: 0 }, o);
function kayit() { const m = W.me, ray = {}; for (const g in S.G) for (const e of S.G[g]) if (e.ray && !e.tk && e.tr === 0) ray[e.kod] = { a: e.alive ? 1 : 0, x: e.x, y: e.y, z: e.z, hp: e.hp, i: e.ray.i, h: e.ray.h, v: e.vardi ? 1 : 0 }; let el = {}; try { el = clone(S.d); } catch (e) { } return { gorev: S.M.id, tur: S.tur, faz: S.faz, type: S.type, yuk: S.yuk, me: { x: Math.round(m.x), y: Math.round(m.y), z: Math.round(m.z), hdg: Math.round(m.hdg) }, ray, puan: S.puan, t: S.t, kez: S.kontrol, kal: S.kal.map(o => ({ f: o.fail ? 1 : 0 })), el }; }
function fazaGir(i, dev) {
const f = S.M.faz[i]; S.faz = i; S.ft = 0; S.zam = S.zam.filter(z => z.faz === -1); S.hed.length = 0; S.gecT = 0; S.yard = 0; S.sonIs = T; S.oneri = 0; const g = OPS_.gorev;
if (!dev) { S.kayit = kayit(); if (S.tur === 'gorev' && i > 0) { KAR.devam = S.kayit; kaydet(); } } else S.kayit = Object.assign(kayit(), { t: S.t });
if (i > 0 && !dev && W.me.alive) { const m = W.me, u = KAR.zorluk === 'zor' ? .12 : .3; if (m.hp < 1 && !usV() && !canli()) m.hp = Math.min(1, m.hp + u); const fm = m.sil.flMax || 24; if (m.sil.fl < fm) m.sil.fl = Math.min(fm, m.sil.fl + (KAR.zorluk === 'kolay' ? 10 : KAR.zorluk === 'orta' ? 6 : 3)); }
for (const w of S.kanat) if (w.alive) { w.hp = Math.min(1, w.hp + .35); for (const q of w.sil.list) q.n = Math.max(q.n, 1); if (w.J.fuel) w.fuel = Math.max(w.fuel, w.J.fuel * .6); }
if (f.us && (i === 0 || dev)) usteKoy(f.us, f.usO); if (f.kur) f.kur(C); hedKur(f.hed); g.faz = i + 1; g.fazAd = f.ad || ''; g.sirada = null; listele(); S.sirada = f.sirada || (S.M.faz[i + 1] && S.M.faz[i + 1].ad ? 'Sırada: ' + S.M.faz[i + 1].ad : 'Bu son aşama');
for (const s of f.soz || []) C.sonra(s[0], () => hikaye(s[1], s[2], s[3] || 3)); if (f.muzik) try { SND.music(f.muzik); } catch (e) { }
BUS.emit('phase', { i: i + 1, n: S.M.faz.length, ad: f.ad || '', dev: !!dev }); if (i > 0 && f.dalga !== false && !dev && !f.canli && S.tur !== 'egitim') lafS('dalga', 20, 1); silahOner(); if (dev && S.kontrol) C.sonra(1, () => radyo('g', 'Kontrol noktasındasın. Kaldığımız yerden devam.', 3));
}
function hedKur(l) { for (const o of l || []) { const h = hedef(o); if (h.k === 'kapi') h.e = G(h.grp)[0] || null; else if (h.k === 'git') { if (h.kim) h.e = G(h.kim)[0] || null; else { const q = P(h.p); h.pos = { x: q[0], z: q[1], y: h.y || gy(q[0], q[1]) + 1200 }; } } else if (h.k === 'us') KOS.us(h); else if (h.grp) h.e = enYakin(G(h.grp)); S.hed.push(h); } }
function listele() { OPS_.gorev.hedefler = [...S.hed, ...S.kal]; }
const YERK = { kara: 1, bina: 1, gemi: 1 }, uygun = (id, e) => { const t = SIL[id].tur; if (id === 'radarsav' && e && !/sam|radar|ewr|gemi/.test(e.type)) return false; return e ? hava(e) ? t === 'hava' : e.k === 'gemi' ? t === 'gemi' || t === 'yer' : t === 'yer' : t === 'hava'; };
function silahOner() { const m = W.me, e = anaHedef(); if (!m || !m.sil || m.ai && !S.bot) return; const l = m.sil.list, c = l[m.sil.sec]; if (e && !(c && c.n > 0 && uygun(c.id, e))) { const d = dist(m, e); let b = -1; for (let i = 0; i < l.length; i++) { const s = SIL[l[i].id]; if (l[i].n > 0 && uygun(l[i].id, e) && (b < 0 || hava(e) && d < 7000 && l[i].id === 'isi' || e.k === 'gemi' && s.tur === 'gemi')) b = i; } if (b >= 0) { m.sil.sec = b; BUS.emit('silah', { e: m, id: l[b].id, oneri: 1 }); } } if (e && (hava(e) || dist(m, e) < 25000) && (!m.kilit.hedef || !m.kilit.hedef.alive)) { try { SILAH.sec(m, e.id); } catch (x) { } } }
function anaHedef(yalniz) { for (const o of S.hed) if (!o.ok && !o.fail && !o.opt && o.e && o.e.alive && o.e.tr === 1) return o.e; for (const o of S.hed) if (!o.ok && !o.fail && o.e && o.e.alive && o.e.tr === 1) return o.e; if (yalniz) return null; const b = enYakin(W.list.filter(a => a.alive && a.tr === 1 && a.k !== 'fuze' && a.k !== 'bomba' && a.k !== 'parasut')); return b; }
function olum() { if (S.olu) return; S.olu = T; KAR.ist.dusus++; }
function bitir(ok, neden) { if (S.bitti) return; if (S.donus) ok = true; S.bitti = { ok, neden: neden || '', t: T }; OPS_.usOneri = OPS_.donus = null; OPS_.atlaVar = false; if (S.donus) { OPS_.hint = 'Görev tamam. Harika iş çıkardın!'; return; } if (ok) { if (S.tur !== 'gosteri') laf('zafer', 3); } else if (S.olu) laf('yenilgi', 3, 'kgpm'.split('').filter(orada).join('')); if (S.M.son && ok) for (const s of S.M.son) radyo(s[0], s[1], 3); try { SND.music(ok ? 'zafer' : 'yenilgi'); } catch (e) { } if (ok) OPS_.hint = S.tur === 'gosteri' ? 'Gösteri bitti. Bu alkış sana!' : S.tur === 'egitim' ? 'Ders tamam. Eline sağlık!' : 'Görev tamam. Harika iş çıkardın!'; }
const H5 = .2;
function tick(dt) {
if (!S || !W.on || OPS_.end || S.tur === 'menu') return; T += dt; const bek = S.bek = bekliyor(); if (!bek) { S.ft += dt; if (!S.donus) S.t += dt; }
for (let i = S.ray.length - 1; i >= 0; i--) { const e = S.ray[i]; if (!e.alive || !e.ray) { S.ray.splice(i, 1); continue; } if (bek) rayDur(e, dt); else { if (e.rayB) rayBirak(e); rayla(e, dt); } }
const h = S.hed; for (let i = 0; i < h.length; i++) if (h[i].k === 'kapi' && !h[i].ok) { const e = G(h[i].grp)[h[i].i || 0]; if (e && e.alive && dist(e, W.me) < e.r + 25) halkaGec(e, h[i], true); }
if (S.ikm && S.ikm.alive && dist(S.ikm, W.me) < S.ikm.r + 40) ikmalAl();
if (S.tk) takimTik(dt); if ((S.tik += dt) < H5) return; S.tik -= H5; beslik();
}
function beslik() {
const m = W.me, g = OPS_.gorev, M = S.M; radTik(); if (m && !(m.ai && !S.bot)) { const c = m.ctl; if (Math.abs(c.pit) > .07 || Math.abs(c.rol) > .07 || Math.abs(c.yaw) > .15 || c.brk > .4 || Math.abs(c.thr - (S.thr0 === undefined ? c.thr : S.thr0)) > .04) S.girT = T; S.thr0 = c.thr; } g.sure = S.t; S.kombo.t = clamp(1 - (T - S.kombo.z) / 16, 0, 1); if (S.kombo.t <= 0) S.kombo.n = 0;
if (S.bitti) { const b = S.bitti; if (T - b.t > (b.ok ? Math.min(9, Math.max(3.2, RAD.q.some(q => q.pr === 3) ? 9 : 3.2)) : 2.8)) sonuc(); return; }
if (S.olu || !m.alive) { olum(); if (S.donus) { bitir(true, 'Görev tamamdı, jet dönüş yolunda kaldı.'); return; } if (T - S.olu > .1) bitir(false, S.oluNeden || (m.ra < 30 ? 'Yere çarptın.' : 'Jetin vuruldu, paraşütle atladın.')); return; }
KAR.ist.sure += H5; KAR.ist.km += m.tas * H5 / 1000; if (m.ra < 150 && !m.gnd) KAR.ist.alcak += H5; if (m.mach > 1 && !S.sonik) { S.sonik = 1; KAR.ist.sonik++; if (R() < .6) lafS('sonik', 200, 0); }
sarfBak(m); OPS_.bekle = S.bek; if (S.bek) { bekleTik(); return; } if (S.tutN) { S.tutN = 0; saliver(); } if (S.donus) { donusTik(); return; }
for (const z of S.zam.slice()) if (S.t >= z.t) { S.zam.splice(S.zam.indexOf(z), 1); try { z.f(C); } catch (e) { console.error('OPS olay', e); } if (S.bitti) return; }
const f = FZ(); if (f.her) f.her(C, S.ft); if (M.her && !S.hz) M.her(C, S.ft); if (S.bitti) return;
let hepsi = true; const L = g.hedefler; for (let i = 0; i < L.length; i++) { const o = L[i]; if (o.ok || o.fail) { if (!o.ok && !o.opt) hepsi = false; continue; } if (o.sonra && !L[i - 1].ok) { hepsi = false; continue; } KOS[o.k](o); if (o.ok) { BUS.emit('obj', { i, ok: true, o }); if (o.odul !== 0) puanla(o.odul || (o.opt ? 500 : 200), o.kisa || (o.opt ? 'Ek hedef' : '')); C.ses('gorev'); } else if (o.fail) { BUS.emit('obj', { i, ok: false, o }); if (!o.opt) { bitir(false, o.neden || o.txt + ': başaramadık.'); return; } if (o.kacti) C.soz('g', o.kacti, 2); } if (!o.ok && !o.opt && !o.koru0 && S.hed.includes(o)) hepsi = false; }
if (hepsi && S.hed.length && !S.gecT) S.gecT = T; if (S.gecT && T - S.gecT > (molaVar() ? 16 : f.ara === undefined ? 2.2 : f.ara) && !yoldaBekle()) { if (f.bit) f.bit(C); if (S.hz) { S.hz = null; S.t = 0; S.zam.length = 0; S.hed.length = 0; if (S.cfg.usten) KAR.ist.usten++; icerik(); return; } if (S.faz + 1 < M.faz.length) { const o = f.sonSoz; if (o) for (const s of o) radyo(s[0], s[1], 3); fazaGir(S.faz + 1); } else { for (const o of S.kal) if (!o.ok && !o.fail && !o.olay && (o.k !== 'topla' || !o.opt)) { o.ok = true; if (o.opt) puanla(500, o.kisa || 'Ek hedef tamam'); } if (donusOlur()) donusBasla(); else bitir(true); } return; }
bakim(); isaretle(); if (((S.n5 = (S.n5 || 0) + 1) & 1) === 0) { ipucu(); } telsizBak(); atlaBak();
}
function bakim() {
const m = W.me; S.b1 = (S.b1 || 0) + H5; if (S.b1 < 1) return; S.b1 = 0;
for (const e of W.list) if (e.gorev) e.gorev = 0; for (const o of OPS_.gorev.hedefler) if (o.k === 'vur' && !o.ok && !o.fail) for (const e of G(o.grp)) if (e.alive) e.gorev = 1; if (S.tur === 'gorev') olayBak(); temizle(m); if (S.tur !== 'gosteri') usOnerT();
if (S.tur === 'gosteri') return; usSes(m); if (S.hz || S.tur === 'serbest') return;
for (const o of S.hed) if (o.k === 'vur' && !o.ok) for (const e of G(o.grp)) if (e.alive && e.k === 'jet' && !e.ray && e.tr === 1) { const d = dist(e, m); if (d > 26000) { if (S.yolda && T - S.yolda < 420) continue; e.uz = (e.uz || 0) + 1; if (e.uz % 10 === 5) emir(e, 'saldir', m); if (e.uz > 75) { e.alive = false; e.sayildi = 1; W.del(e); C.not('Bir düşman savaş alanından kaçtı', 'bilgi'); } } else e.uz = 0; }
if (S.tur === 'gorev' || S.tur === 'hizli') { if (ISR.d > 32000 && Math.abs(ISR.brg) > 70 && ISR.k !== 'ikmal' && ISR.k !== 'us' && !usV() && !(S.yolda && T - S.yolda < 420) && !(m.ai && m.ai.oto)) { S.terk = (S.terk || 0) + 1; if (S.terk === 18) radyo('g', 'Savaş alanından uzaklaşıyorsun. İşaret arkanda, geri dön.', 3); if (S.terk === 60) { radyo('k', 'Evlat, savaş öbür tarafta. Hemen dön, yoksa görevi iptal ederim.', 3); C.not('Savaş alanını terk ediyorsun', 'kotu'); } if (S.terk > 100) { bitir(false, 'Savaş alanını terk ettin.'); return; } } else S.terk = Math.max(0, (S.terk || 0) - 3); }
if (S.tur !== 'egitim' && S.tur !== 'serbest' && !usV() && !m.gnd && !(m.ai && m.ai.oto && m.ai.k !== 'duz')) { const q = m.ctl, sg = m.sil.gun + m.sil.fl; if (S.sonIs > (S.pasT || 0) || T - (S.girT || 0) < 1.5 || sg !== S.pasG) { S.pas = 0; S.pasT = T; S.pasY = 0; } else if (ISR.d > 7000 && Math.abs(ISR.brg) < 20 && (S.pasY = (S.pasY || 0) + 1) < 120) { } else S.pas = (S.pas || 0) + 1; S.pasG = sg; if (S.pas === 40) radyo('k', 'Evlat, orada mısın? Kumanda sende. İşarete doğru uç.', 3); if (S.pas === 68) { radyo('g', 'Jetin kendi kendine uçuyor. Kumandaya dokunmazsan seni üsse çağıracağız.', 3); C.not('Kumandaya dokun, yoksa görev bitecek', 'kotu'); } if (S.pas > 100) { bitir(false, 'Uzun süre kumandaya dokunmadın. Komuta seni üsse geri çağırdı.'); return; } }
if (S.tur !== 'egitim' && T - (S.ilgT || 0) > (KAR.zorluk === 'kolay' ? 16 : 9)) { S.ilgT = T; let b = null, bd = 18000, v = 0; for (const q of W.list) if (q.alive && q.k === 'jet' && q.tr === 1 && !q.ray && !q.yem && q.ai) { if (q.ai.h === m && dist(q, m) < 9000) v++; const d = dist(q, m); if (d < bd) { bd = d; b = q; } } if (!v && b) emir(b, 'saldir', m); }
if (S.tur !== 'egitim' && T - (S.dolT || 0) > (KAR.zorluk === 'kolay' ? 18 : 20)) { S.dolT = T; const e = W.list.find(q => q.alive && q.k === 'jet' && q.tr === 1 && !q.ray && !q.yem && q.sil && q.sil.list.length && dist(q, m) < 16000 && !q.sil.list.some(w => w.n > 0 && SIL[w.id].tur === 'hava')); if (e) { const w = e.sil.list.find(a => a.id === 'isi') || e.sil.list.find(a => SIL[a.id].tur === 'hava'); if (w) w.n = 1; } }
if (S.tur !== 'egitim' && KAR.zorluk !== 'zor' && S.yar < 2 && S.ft > 8 && T - Math.max(S.uyT || 0, S.sesT || 0) > 34 && m.hp > .4) { let b = null, bd = 13000; for (const q of W.list) if (q.alive && q.k === 'jet' && q.tr === 1 && !q.ray && !q.yem && !q.tut && q.ai && q.sil && q.sil.list.length) { const d = dist(q, m); if (d > 1500 && d < bd) { bd = d; b = q; } } if (b) { S.sesT = T - 14; const w = b.sil.list.find(a => SIL[a.id].tur === 'hava' && SIL[a.id].menzil > bd * 1.2); if (w && w.n < 1) w.n = 1; if (b.ai.k !== 'bombala') emir(b, 'saldir', m); b.ai.fT = 0; b.ai.pat = 9; } }
if ((S.yar > 3 || KAR.zorluk !== 'zor' && S.ft > (KAR.zorluk === 'kolay' ? 110 : 190) && T - S.sonIs > 40) && T > (S.jamT || 0)) { const q = enYakin(W.list.filter(e => e.alive && e.tr === 1 && YERK[e.k] && !e.sus && /sam|gemi/.test(e.type))); if (q && dist(q, m) < (S.ft > 170 ? 18000 : 9000)) karistir(); }
const h0 = anaHedef(true), h = h0 && S.hed.every(o => o.ok || o.fail || o.opt || o.grp && o.k === 'vur' && G(o.grp).every(e => !e.alive || SILAH.yolda(e))) ? null : h0 /* the last bombs are still falling: wait for them before sending the player to a base */, top = m.sil.gun > 20, sl = m.sil.list.some(w => w.n > 0 && (h ? uygun(w.id, h) : SIL[w.id].tur !== 'tank')), yak = m.fuel < num(m.J.fuel, 5000) * .14, can = m.hp < .34; S.slz = h && !sl ? (S.slz || 0) + 1 : 0; S.ihtiyac = h && !sl && !(hava(h) && top && (S.M.topOkul || dist(h, m) < 3000 && S.slz < 40)) ? 'silah' : yak ? 'yakit' : can && KAR.zorluk !== 'zor' ? 'tamir' : m.sil.fl < 1 && KAR.zorluk !== 'zor' ? 'fisek' : '';
if (S.M.topOkul && m.sil.gun <= 20) { m.sil.gun = Math.max(m.sil.gun, m.sil.gunMax || m.J.gunN || 480); C.ses('ikmal'); if (!S.d.tm) C.not('Top mermin yenilendi', 'iyi'); if (!S.d.tm) radyo('o', 'Mermin bitti, yenisini verdim. Kısa kısa bas, hepsini birden harcama.', 2); S.d.tm = 1; }
if (S.ihtiyac && S.tur === 'egitim' && S.M.id !== 'e2') { if (S.ihtiyac === 'silah' && !usV()) dersDoldur(); }
else if (S.ihtiyac && halkaVar() && !usV() && !m.gnd && !(S.ikm && S.ikm.alive) && !S.M.ikmalsiz && T - (S.ikmT || -99) > 25) ikmalKoy();
if (S.ikm && S.ikm.alive) { const d = dist(S.ikm, m), b = Math.abs(wrap180(brgOf(m.x, m.z, S.ikm.x, S.ikm.z) - m.hdg)); S.ikK = b > 95 && d > 700 ? (S.ikK || 0) + 1 : 0; if (d > 700) S.ikm.y = approach(S.ikm.y, Math.max(clamp(m.y, 400, 6000), gy(S.ikm.x, S.ikm.z) + 380), 45); if (d > 16000 || S.ikK > 5) { S.ikN = (S.ikN || 0) + 1; W.del(S.ikm); S.ikm = null; S.ikK = 0; if (S.ihtiyac) ikmalKoy(4200, true); } }
const f = FZ(), sabir = f.sabir || (KAR.zorluk === 'kolay' ? 170 : 300), o = S.hed.find(q => q.k === 'vur' && !q.ok && !q.opt && !q.tek); if (o && !o.fail && S.ft > sabir && o.e && (T - S.sonIs < 90 || S.ft > sabir * 1.6 && dist(o.e, m) < 9000) && T - (S.yard || 0) > 14 && dist(o.e, m) < 30000) { const e = o.e, w = S.kanat.find(k => k.alive); S.yard = T; if (e.as || KAR.zorluk === 'zor' && e.hp > .08) { e.hp = Math.max(.05, e.hp - .12); if (e.as && e.hp < .2 && !e.yrg) { e.yrg = 1; C.soz('g', 'Yakıtı bitiyor, yoruldu. Şimdi bitir!', 2); } } else { if (w) radyoKisi('kDestek', w.kisi, 2); else laf('destek', 2); C.sonra(2.5, () => C.vur(e, 9999, w || null, 'fuze')); } }
}
const OLAYSIZ = ['g20', 'g21', 'g22', 'g23', 'g08', 'g11', 'g12', 'g14', 'g16', 'g18', 'g19'], OLAY = {
sos(c) { const p = c.on(R() < .5 ? -48 : 48, 6500), h = W.me.hdg + 60, y = clamp(W.me.y + 300, 1500, 5000), a = c.jet('f16', { at: p, y, hdg: h, tr: 0, skill: .3, grp: 'olayD', ad: 'Martı 3', rol: 'ray', hp: 6 }); c.ray(a, [[...cv(p[0], p[1], h + 60, 9000), y], [...cv(p[0], p[1], h + 180, 9000), y + 300], [p[0], p[1], y]], 210, { loop: true, don: 7 }); const e = c.jet('mig29', { at: cv(p[0], p[1], h, -1400), y: y + 80, hdg: h, skill: .2, grp: 'olay', hp: .8 }); for (const w of e.sil.list) w.n = 0; emir(e, 'saldir', a); radyo('g', 'Yardım çağrısı! Martı 3\'ün peşinde bir MiG-29 var. Yakındaysan yetiş.', 3); c.sonra(6, () => radyo('n', 'Burada Martı 3! Kuyruğuma yapıştı, silkeleyemiyorum!', 3), true); return { txt: 'Martı 3\'ü kovalayan MiG-29\'u düşür', kisa: 'Martı 3 kurtuldu', sn: 110, iyi: ['n', 'Temizlendi! Sana bir çay borcum var Şafak.'], kacti: 'Martı 3 kendi başına sıyrıldı. Sen göreve bak.' }; },
kacak(c) { const p = c.on(R() < .5 ? -40 : 40, 5200), h = W.me.hdg + 100, e = c.hava('heli', { at: p, y: gy(...p) + 260, hdg: h, grp: 'olay', v: 62, ad: 'Kaçan komutan' }); c.ray(e, [[...cv(p[0], p[1], h, 30000), 0]], 62, { agl: 200, don: 8 }); radyo('g', 'Fırsat hedefi: bir Pakt komutanı helikopterle kaçıyor. Düşürürsen telsizleri susar.', 3); return { txt: 'Kaçan komutanın helikopterini düşür', kisa: 'Komutan kaçamadı', sn: 100, iyi: ['p', 'Paraşütle indi. Yürüyerek dönecek, spor olur.'], kacti: 'Helikopter ufukta kayboldu. Önemli değil.' }; },
casus(c) { const p = c.on(R() < .5 ? -30 : 30, 5000), h = W.me.hdg + 80, y = Math.max(W.me.y, gy(...p) + 500), e = c.hava('iha', { at: p, y, hdg: h, grp: 'olay', v: 70, ad: 'Casus İHA' }); c.ray(e, [0, 90, 180, 270].map(a => [...cv(p[0], p[1], h + a, 2600), y]), 70, { loop: true, don: 8 }); radyo('g', 'Yakınında küçük bir iz: casus İHA. Bizi izliyor, gözünü kapat.', 3); return { txt: 'Casus İHA\'yı düşür', kisa: 'Casus göz kapandı', sn: 100, iyi: ['m', 'Bizi izliyordu, şimdi balıkları izliyor.'], kacti: 'Casus İHA uzaklaştı. Göreve devam.' }; },
ikram(c) { if (S.ikm && S.ikm.alive) return null; ikmalKoy(4600, true); if (!S.ikm) return null; S.ikr = T; radyo('g', 'Dost nakliye önüne bir ikmal halkası bıraktı. Yolun üstündeyse geç, bedava.', 3); return null; }
};
function olayBak() {
const o = S.kal.find(q => q.olay); if (o) { if (!o.ok && !o.fail) { o.kalan = Math.max(0, o.bit - T); if (T > o.bit) { o.fail = true; for (const g of ['olay', 'olayD']) for (const e of G(g)) if (e.alive) { e.sayildi = 1; W.del(e); } BUS.emit('obj', { i: OPS_.gorev.hedefler.indexOf(o), ok: false, o }); radyo('g', o.kacti, 2); } } else if (o.ok && !o.dedi) { o.dedi = 1; radyo(o.iyi[0], o.iyi[1], 2); C.sonra(12, () => { for (const e of G('olayD')) if (e.alive) { e.sayildi = 1; W.del(e); } }, true); } return; }
if (S.olB || OLAYSIZ.includes(S.M.id) || S.kontrol) return; if (!S.olT) S.olT = 45 + R() * 70; if (S.t < S.olT || S.ft < 12 || S.gecT || W.me.mws.length || RAD.q.length || FZ().muzik === 'boss' || W.me.hp < .4 || usV() || W.me.gnd) return;
S.olB = 1; const ad = Object.keys(OLAY).filter(k => k !== 'ikram' || halkaVar()), v = OLAY[S.cfg.olay || ad[R() * ad.length | 0]](C); if (v) { S.kal.push(hedef({ k: 'vur', grp: 'olay', opt: true, olay: 1, txt: v.txt, kisa: v.kisa, bit: T + v.sn, iyi: v.iyi, kacti: v.kacti, odul: 600 })); listele(); C.not('Ek hedef: ' + v.txt, 'bilgi'); }
}
function ikmalKoy(yakin, sus) { const m = W.me; const q = C.on(0, yakin || 5200); S.ikm = mkE({ k: 'isaret', type: 'ikmal', ad: 'İkmal', tr: 2, x: q[0], z: q[1], y: Math.max(clamp(m.y, 400, 6000), gy(q[0], q[1]) + 450), r: 230 + 80 * Math.min(4, S.ikN || 0), hpMax: 1e9, q: Q.hpr(m.hdg, 0, 0) }); W.add(S.ikm); if (sus) { } else if (S.ihtiyac === 'yakit') laf('yakit', 3); else if (S.ihtiyac === 'silah') laf('bitti', 3); else if (S.ihtiyac === 'tamir') radyo('g', 'Hasarın var. İkmal halkasından geç, seni toparlayalım.', 3); else if (S.ihtiyac === 'fisek') radyo('g', 'Isı fişeğin bitti. İkmal halkasından geç, yenisini alalım.', 3); BUS.emit('ikmal', { e: S.ikm }); }
function ikmalAl() { const m = W.me; S.ikN = 0; W.del(S.ikm); S.ikm = null; S.ikmT = T; for (const w of m.sil.list) w.n = Math.max(w.n, w.max); m.sil.gun = Math.max(m.sil.gun, m.sil.gunMax || m.J.gunN || 0); m.sil.fl = Math.max(m.sil.fl, m.sil.flMax || 24); m.fuel = Math.max(m.fuel, num(m.J.fuel, 5000)); m.hp = Math.max(m.hp, Math.min(1, m.hp + .6)); if (m.hasar) for (const k in m.hasar) m.hasar[k] = 0; C.ses('ikmal'); laf('ikmal', 2); C.not('İkmal tamam: silah, yakıt ve zırh yenilendi', 'iyi'); BUS.emit('ikmal', { al: 1 }); silahOner(); }
const ISR = { x: 0, y: 0, z: 0, ad: '', e: null, k: 'hedef', d: 0, brg: 0, sn: 0 };
function isaretle() {
const m = W.me; let e = null, pos = null, k = 'hedef', ad = ''; const uy = usYon(m); if (uy) { pos = uy; k = 'us'; ad = uy.ad; } else if (S.ikm && S.ikm.alive && S.ihtiyac === 'silah') { e = S.ikm; k = 'ikmal'; ad = 'İkmal'; }
if (!e && !pos) for (const o of S.hed) if (!o.ok && !o.fail && !o.opt && (o.e && o.e.alive || o.pos)) { e = o.e && o.e.alive ? o.e : null; pos = e ? null : o.pos; k = o.isK || (o.k === 'git' ? 'nokta' : e ? e.halka ? 'halka' : e.tr === 1 ? 'hedef' : 'koru' : 'nokta'); ad = o.isAd || (e ? e.ad : o.kisa || 'Nokta'); ISR.us = o.usId || ''; if (k !== 'koru') break; }
if (k === 'koru' || !e && !pos) { const t = enYakin(W.list.filter(a => a.alive && a.tr === 1 && a.k !== 'fuze' && a.k !== 'bomba' && a.k !== 'parasut' && !a.sus && (S.tur !== 'hayatta' || hava(a)) && (k !== 'koru' || dist(a, m) < 22000 && (hava(a) || a.gorev)) && (hava(a) || a.gorev || dist(a, m) < 25000) && (!S.gecT || hava(a) && dist(a, m) < 12000))); if (t) { e = t; pos = null; k = 'hedef'; ad = t.ad; } }
if (!e && !pos) for (const o of S.hed) if (!o.ok && o.opt && o.e && o.e.alive) { e = o.e; ad = e.ad; }
if (!e && !pos) { const y = S.M.merkez ? P(S.M.merkez) : [m.x + Math.sin(m.hdg * D2R) * 8000, m.z - Math.cos(m.hdg * D2R) * 8000]; pos = { x: y[0], z: y[1], y: m.y }; k = 'nokta'; ad = 'Bölge'; ISR.bos = !!S.gecT && !usV(); } else ISR.bos = false;
const p = e || pos; ISR.x = p.x; ISR.y = p.y; ISR.z = p.z; ISR.e = e; ISR.k = k; ISR.ad = ad; ISR.d = hyp(p.x - m.x, p.y - m.y, p.z - m.z); ISR.brg = wrap180(brgOf(m.x, m.z, p.x, p.z) - m.hdg); ISR.sn = ISR.d / Math.max(80, m.tas); OPS_.isaret = ISR.bos || S.d.ak && !uy && !e || S.tur === 'gosteri' && FG() && MANEVRA.on || !uy && k === 'us' && !ISR.us ? null : ISR; /* between two phases there is nowhere to go: no marker that sends the player away */
const g = OPS_.gorev; let kl = null; for (const o of g.hedefler) if (!o.ok && !o.fail && o.kalan !== undefined && !(o.opt && kl !== null)) kl = o.kalan; g.kalan = kl; g.sirada = { txt: S.gecT ? 'Sonraki aşama hazırlanıyor' : S.sirada, sn: S.gecT ? 2 : Math.round(ISR.sn) };
}
let mob; const dokun = () => { if (mob === undefined) { try { const u = ex(typeof UI !== 'undefined' ? UI : null, 'dokunmatik'); mob = typeof u === 'function' ? !!u() : u !== undefined ? !!u : typeof matchMedia === 'function' && matchMedia('(pointer:coarse)').matches; } catch (e) { mob = false; } } return mob; };
const TUS = { ates: ['ATEŞ', 'F'], top: ['TOP', 'Boşluk'], silah: ['SİLAH', 'R'], hedef: ['HEDEF', 'T'], flare: ['FİŞEK', 'X'], gaz: ['GAZ', 'Shift'], fren: ['FREN', 'B'], gorus: ['GÖRÜŞ', 'V'], cubuk: ['sol başparmağın', 'W A S D ya da fare'], takim: ['TEKER', 'G'], kanat: ['KANAT', 'Z'], figur: ['MANEVRA', 'Y'] };
const tus = k => { try { if (typeof UI !== 'undefined' && UI.tusAd) { const s = UI.tusAd(k); if (s) return s; } } catch (e) { } return TUS[k][dokun() ? 0 : 1]; };
const fareAd = s => s.replace(/^(sağ|sol) tık ya da /, '$1 tıkla ya da '), bas = k => dokun() ? tus(k) + ' düğmesine bas' : fareAd(tus(k)) + ' tuşuna bas', basili = k => tus(k) + (dokun() ? ' düğmesini basılı tut' : ' tuşunu basılı tut'), kol = () => tus('figur') === 'LB ve RB';
const yon = b => Math.abs(b) < 12 ? 'tam önünde' : Math.abs(b) > 150 ? 'arkanda' : b > 0 ? 'sağında' : 'solunda', km = d => d < 950 ? Math.round(d / 50) * 50 + ' m' : nfmt(d / 1000, d < 9500 ? 1 : 0) + ' km';
const yonA = b => b > 0 ? 'sağa' : 'sola';
function ipucu() {
const m = W.me, I = ISR, f = FZ(), w = m.sil.list[m.sil.sec], K = m.kilit || {}; let u = '', h = '';
if (m.mws && m.mws.length) { const e = m.mws[0], b = wrap180(brgOf(m.x, m.z, e.x, e.z) - m.hdg), yn = m.mwsYon ? m.mwsYon : b > 0 ? 1 : -1; h = u = 'Füze geliyor! ' + bas('flare') + (typeof V !== 'undefined' && V.w < 1000 ? '' : ', sert ' + (yn > 0 ? 'sağa' : 'sola') + ' dön'); /* on a phone the warning bar already names the side */ }
else if (m.ra < 260 && m.vy < -18 && !m.gnd && m.ra / -m.vy < 7 && !(f.ders === 'inis') && !(usV() && m.ctl.gear > .5)) h = u = 'Yer çok yakın! Burnunu yukarı kaldır';
else if (S.gkU) h = u = S.gkU;
else if (usV() && US.ipucu) h = US.v.ph === 'cagri' && !OPS_.atlaVar && !m.gnd && T % 14 < 5 && W.list.some(e => e.alive && e.tr === 1 && hava(e) && !e.tutuk && !e.rayB && dist(e, m) < 12000) ? 'Düşman yakın. Ondan uzaklaşınca yolu atlayabilirsin' : US.ipucu;
else if (S.donus) h = donusSoz(m); else if (OPS_.usOneri && OPS_.usOneri.neden !== 'mola' && !(S.ikm && S.ikm.alive) && (I.k === 'us' || T % 36 < 7)) h = oneriSoz(m);
else if (S.ikm && S.ikm.alive && (S.ihtiyac === 'silah' || S.ihtiyac === 'tamir')) h = (S.ihtiyac === 'silah' ? 'Bu hedefe uygun silahın bitti. ' : 'Hasarın ağır. ') + 'Parlayan ikmal halkasından geç: ' + yon(wrap180(brgOf(m.x, m.z, S.ikm.x, S.ikm.z) - m.hdg)) + ', ' + km(dist(m, S.ikm));
else if (S.ikm && S.ikm.alive) h = (S.ihtiyac === 'fisek' ? 'Isı fişeğin bitti. ' : S.ihtiyac === 'yakit' ? 'Yakıtın az. ' : '') + 'İkmal halkasından geç: ' + yon(wrap180(brgOf(m.x, m.z, S.ikm.x, S.ikm.z) - m.hdg)) + ', ' + km(dist(m, S.ikm));
if (!h && !S.d.ak && FG() && MANEVRA.on) h = MANEVRA.on.ad + ' çiziliyor, ' + dokunma();
if (!h && f.ipucu && !I.bos) h = typeof f.ipucu === 'function' ? f.ipucu(C, I) : S.ft < 9 || I.d > 14000 ? f.ipucu : '';
if (!h) h = genel(m, I, w, K);
if (typeof h === 'string') h = h.replace(/(^|[.!?] )(\p{Ll})/gu, (q, a, b) => a + b.toLocaleUpperCase('tr'));
OPS_.uyari = u; if (u !== S.uy0) { S.uy0 = u; BUS.emit('uyari', u); } if (h !== OPS_.hint) { OPS_.hint = h; BUS.emit('hint', h); }
}
function genel(m, I, w, K) {
const e = I.e, y = yon(I.brg), d = km(I.d);
if (I.bos) return 'Güzel! ' + (/^Sırada/.test(S.sirada || '') ? S.sirada : 'Hepsi tamam');
if (I.k === 'us' && !ISR.us) return W.me.gnd ? 'Gazı sonuna kadar aç ve kalk' : 'Güzel, yükselmeye devam';
if (I.k === 'us') return I.ad + ' ' + y + ', ' + d + '. Üsse in düğmesine bas, kule seni karşılasın';
if (!e || I.k === 'nokta') return I.ad + ' ' + y + ', ' + d + '. İşarete doğru uç'; if (I.k === 'ikmal') return 'İkmal halkası ' + y + ', ' + d; if (I.k === 'halka') return Math.abs(I.brg) > 100 ? 'Halka arkanda kaldı. Geniş bir dönüş yap' : 'Halkanın içinden geç: ' + y + ', ' + d; if (I.k === 'koru') return e.ad + ' ' + y + ', ' + d + '. Yanında kal ve koru';
const t = K.hedef === e, sw = w && w.n > 0 && uygun(w.id, e), dy = hava(e) && !e.gnd ? e.y - m.y : 0, dk = dy < -700 && -dy > I.d * .16 ? 'aşağı' : dy > 900 && dy > I.d * .2 ? 'yukarı' : '';
if (dk === 'aşağı' && typeof WORLD !== 'undefined' && WORLD.inCloud > .6) return 'Bulutun içindesin, ' + e.ad + ' aşağıda. Burnunu eğ';
const eng = t && sw ? K.soz : '', rdr = eng === 'BULUT VAR' && m.sil.list.some(q => q.n > 0 && q.id !== w.id && uygun(q.id, e) && SIL[q.id].gud === 'radar');
if (Math.abs(I.brg) < 45) {
if (eng === 'BULUT VAR') return rdr ? 'Arada bulut var, ısı güdümlü göremez. Radar füzesine geç: ' + tus('silah') : 'Arada bulut var. Görüşün açılana kadar yaklaş';
if (eng === 'ENGEL VAR') return 'Arada dağ var. Biraz yüksel ve burnunu hedefte tut'; if (eng === 'FÜZE YOLDA') return 'Füzen yolda, burnunu hedefe yakın tut'; if (eng === 'RADARI KAPALI') return 'Radarı kapalı, radar avcısı göremez. Başka silah seç: ' + tus('silah');
}
if (I.d > 13000 && OPS_.atlaVar && S.atlaK === 'yol') return e.ad + ' ' + y + ', ' + d + '. İstersen yolu atla';
if (!hava(e) && !e.gnd && e.k !== 'gemi') { if (I.d < 2400 && Math.abs(I.brg) > 60) S.gecE = e; else if (S.gecE && (S.gecE !== e || I.d > 4300 || Math.abs(I.brg) < 35)) S.gecE = null; if (S.gecE) return e.ad + ' geride kaldı. Düz uç, biraz uzaklaşınca geri dön'; }
if (Math.abs(I.brg) > 45) return e.ad + ' ' + y + ', ' + d + '. Burnunu ' + (Math.abs(I.brg) > 150 ? 'ona' : yonA(I.brg)) + (dk ? ' ve ' + dk : '') + ' çevir';
if (hava(e)) {
if (I.d < TOP.menzil * 1.2 && m.sil.gun > 0) return 'Çok yakın! ' + tus('top') + ' ile topu kullan'; if (!sw && m.sil.list.some(q => q.n > 0 && uygun(q.id, e))) return 'Hava füzesine geç: ' + tus('silah');
if (t && K.k === 'kilit') return K.iyi === false && I.d > 3000 ? 'Kilit tamam ama uzak. Biraz daha yaklaş' : 'Kilit tamam! ' + tus('ates') + ' ile füzeyi gönder'; if (t && (K.k === 'takip' || K.k === 'arama') && sw && I.d < SIL[w.id].menzil) return 'Kilit oturuyor, burnunu ' + e.ad + ' üstünde tut';
return e.ad + ' ' + y + ', ' + d + '. Yaklaş, kilit kendiliğinden başlar';
}
if (!sw && m.sil.list.some(q => q.n > 0 && uygun(q.id, e))) return (e.k === 'gemi' ? 'Gemi için silah seç: ' : 'Yer silahına geç: ') + tus('silah');
if (sw && SIL[w.id].gud !== 'yok') { if (t && K.k === 'kilit') return I.d < SIL[w.id].menzil * .9 ? 'Hedef kilitli! ' + tus('ates') + ' ile bırak' : 'Hedef kilitli, menzile gir: ' + d; return I.d < SIL[w.id].menzil ? 'Burnunu ' + e.ad + ' üstünde tut, kilit oturuyor' : e.ad + ' ' + y + ', ' + d + '. İşarete doğru uç'; }
if (sw) return I.d < 3500 ? 'Nişan halkası hedefe gelince ' + tus('ates') : e.ad + ' ' + y + ', ' + d + '. Hafif alçalarak yaklaş'; return I.d < 1500 ? tus('top') + ' ile topu kullan, sonra yüksel' : e.ad + ' ' + y + ', ' + d + '. Alçalarak yaklaş';
}
function telsizBak() {
const m = W.me; if (RAD.q.length > 2 || usV() || m.gnd) return; const yk = W.list; let dus = 0, ark = null, bd = 1e9;
for (const e of yk) if (e.alive && e.tr === 1 && !e.yem) { if (e.k === 'jet' && !e.ray) { const d = dist(e, m); if (d < 20000) dus++; if (d < 1800 && d < bd) { const q = Q.inv(m.q, e.x - m.x, e.y - m.y, e.z - m.z, KOS.a), r = Q.inv(e.q, m.x - e.x, m.y - e.y, m.z - e.z); if (q[2] > d * .6 && -r[2] > d * .75) { ark = e; bd = d; } } } else if (dist(e, m) < 9000) dus++; }
if (ark) { S.ark = (S.ark || 0) + H5; if (S.ark > 1.6) lafS('kuyruk', 22, 2); } else S.ark = 0;
if (m.ra < 90 && m.vy < -12 && !m.gnd) lafS('alcak', 16, 4); if (m.fuel < num(m.J.fuel, 5000) * .25 && !S.yk) { S.yk = 1; laf('yakit', 2); }
for (const k of S.kanat) if (k.alive && !k.dert && T - (k.dertT || -60) > 60) { const e = yk.find(a => a.alive && a.tr === 1 && a.k === 'jet' && !a.ray && dist(a, k) < 1500 && Q.inv(a.q, k.x - a.x, k.y - a.y, k.z - a.z)[2] < -dist(a, k) * .85); k.dertN = e ? (k.dertN || 0) + 1 : 0; if (k.dertN > 14) { k.dertN = 0; k.dertT = T; k.dert = e.id; radyoKisi('kanatSikisti', k.kisi, 2); } } else if (k.dert && T - k.dertT > 40) k.dert = 0;
const o = S.hed.find(q => q.k === 'vur' && !q.opt && !q.ok); if (o && o.max >= 3) { if (o.max - o.n === 1 && !o.sb) { o.sb = 1; lafS('sonBir', 45, 1); } else if (o.n >= o.max / 2 && !o.yr && o.max >= 4) { o.yr = 1; lafS('yari', 60, 1); } }
if (S.tur === 'gosteri') return; if (!dus && T - RAD.son > 13 && S.ft > 6 && S.tur !== 'egitim') lafS('bosluk', 26, 0); else if (dus && T - RAD.son > 24 && S.tur !== 'egitim') { if (R() < .5) lafS('sans', 90, 0); else lafS('dusman', 40, 0); }
if (S.d.ak) return; /* aerobatics: there is no way to lose */ if (ISR.d > 9000 && Math.abs(ISR.brg) > 100) { S.uzT = (S.uzT || 0) + H5; if (S.uzT > 14) { S.uzT = 0; lafS('uzak', 45, 2); } } else S.uzT = 0;
}
function atlaBak() { const m = W.me; S.at = (S.at || 0) + H5; if (S.at < .8) return; S.at = 0; if (usAtla(m)) return; S.atlaK = 'yol'; OPS_.atlaAd = 'Yolu atla'; OPS_.atlaVar = !m.gnd && !S.hz && S.tur !== 'serbest' && ISR.d > 17000 && !m.mws.length && (!S.M.atlamaz || donmus()) && (donmus() || S.hed.some(o => !o.ok && !o.fail && !o.opt) && !S.hed.some(o => o.k === 'kapi' && !o.ok && !o.opt)) /* never over a row of rings, never in the pause between two phases */ && !W.list.some(e => e.alive && e.tr === 1 && e.k !== 'bina' && !e.sus && dist(e, m) < 14000); }
const donmus = () => !!S.yolda && T - S.yolda < 420; // on the way back from a base: the war has waited
/** highest ground on the next 7 km: after a jump nobody wakes up in front of a mountain */ const onGy = (x, z, h) => { let g = gy(x, z); for (let f = 150; f <= 7000; f += 150) { /* close steps: a mountain ridge is only 300 m wide */ const q = cv(x, z, h, f); g = Math.max(g, gy(q[0], q[1]) - Math.max(0, f - 2800) * .086); } return g; };
function atla() { if (!S || !OPS_.atlaVar) return false; if (S.atlaK !== 'yol') return usAtlaYap(); const m = W.me, h = brgOf(m.x, m.z, ISR.x, ISR.z), d = hyp(ISR.x - m.x, ISR.z - m.z) - 11500; if (d < 1500) return false; for (const e of [m, ...S.kanat]) { if (!e.alive) continue; const q = cv(e.x, e.z, h, d), v = Math.max(330, e.ias || 400); FDM.init(e, { x: q[0], z: q[1], y: Math.max(e.y, onGy(q[0], q[1], h) + 500), hdg: h, kt: v }); } if (!S.bek && !donmus()) S.t += d / 270; OPS_.atlaVar = false; isaretle(); BUS.emit('atla', {}); C.not('Bölgeye geldin', 'bilgi'); return true; }
const usVar = () => typeof US !== 'undefined' && !!US.list && typeof GEO.us === 'function', usV = () => usVar() ? US.v : null, FZ = () => S.hz || S.M.faz[S.faz] || BOSF, BOSF = {};
const halkaVar = () => !usVar() || S && S.M.id === 'e2' || !!ex(typeof UI !== 'undefined' && UI.opt || {}, 'halka');
const usAd = id => id === 'poyraz' ? 'Yakamoz' : YER[id] ? YER[id].kisa || YER[id].ad.split(' ')[0] : 'Üs', usYer = id => usVar() ? US.list().find(q => q.id === id) || null : null;
const canli = () => !!FZ().canli || S.hed.some(o => !o.ok && !o.opt && (o.k === 'us' || o.k === 'in'));
function usSec() { if (!usVar()) return null; let b = null, bd = 1e12; for (const q of US.list()) { const d = q.d * (q.gemi ? 1.7 : 1); if (!q.kapali && d < bd) { bd = d; b = q; } } return b; }
function usSahne(id) { if (id !== 'poyraz' && YER[id]) C.sahne(id, 2, { tr: 0 }); }
function usAc(M) { if (!usVar()) return; for (const [id, g, b] of [['marti', 'g06', 0], ['buzul', 'g12', 1], ['serap', 'g18', 2]]) { const ok = !!KAR.gorev[g] && !(M && (M.bolum <= b || M.id === 'hizli' && M.merkez === id)); try { if (ok) US.acik(id); else if (US.acikMi(id)) US.kapat(id, 'Cephe hattı'); } catch (e) { } } }
function gemiKur(M, cfg) { if (typeof GEMI === 'undefined' || cfg.gemi === false) return; const g = M.gemi || cfg.gemi || S.tur === 'hizli' && /liman0|bogaz|mercan|marti/.test(M.merkez); if (!g) return; try { GEMI.kur(...(Array.isArray(g) ? g : [-56000, -34000, 20, 20])); } catch (e) { console.error('OPS gemi', e); } }
function usteKoy(id, o) { if (!usVar()) return; const m = W.me; usSahne(id); m.F = null; m.ai = null; m.hp = 1; if (!US.basla(id, Object.assign({ siper: true }, o))) { console.warn('OPS üs', US.neden); init(m, { x: m.x, z: m.z, y: m.y, hdg: m.hdg, kt: 420, alt: 500 }); } }
function bekliyor() {
if (!usVar() || S.hz || S.donus || S.bitti || S.tur === 'serbest' || S.tur === 'egitim' || canli()) return false; const v = US.v; if (!v) S.cekil = 0; else if (S.cekil && (v.ph === 'cagri' || v.ph === 'yaklasma') && FDM.assist !== 'gercek' && W.t < v.bekSon) return true;
if (!US.bekle || !v && S.kalkB) return false; return !!v || !((S.atT || -99) > (S.kalkT || 0) || ISR.k !== 'us' && ISR.d < 15000);
}
function tutukla(e) { const a = e.ai; if (!a || e.k !== 'jet' || e.tr !== 1 || e.ray || e.grp === 'baskin' || e.tutuk) return; e.tutuk = { k: a.k, arg: a.arg, rol: a.rol }; const v = usV(), b = v && usYer(v.us) || W.me; let x = e.x, z = e.z; const d = hyp(x - b.x, z - b.z); if (d < 26000) { const h = d < 50 ? 0 : brgOf(b.x, b.z, x, z), q = cv(b.x, b.z, h, 28000); x = q[0]; z = q[1]; } emir(e, 'cember', { x, z, y: Math.max(3500, gy(x, z) + 1500), r: 5000 }); a.rol = 'cember'; }
function saliver() { S.yolda = T; for (const e of W.list) if (e.tutuk) { const q = e.tutuk, a = e.ai; e.tutuk = null; if (!e.alive || !a) continue; a.rol = q.rol; if (!q.arg || q.k === 'saldir' || q.k === 'serbest' || q.arg.alive === false) emir(e, dist(e, W.me) < 30000 ? 'saldir' : 'serbest', W.me); else emir(e, q.k, q.arg); } }
function rayDur(e, dt) {
if (!e.rayB) { const r = e.ray; e.rayB = r; if (r.yer || r.deniz || r.v < 1) { e.vx = e.vz = 0; return; } e.ray = { p: [0, 90, 180, 270].map(h => [...cv(e.x, e.z, h, Math.max(900, r.v * 14)), r.y]), i: 0, v: r.v, vh: r.vh, h: r.h, don: 14, r: 0, y: r.y, top: 0, agl: r.agl, loop: true, x: e.x, z: e.z }; }
if (e.ray !== e.rayB) rayla(e, dt);
}
function rayBirak(e) { const r = e.rayB, q = e.ray; e.rayB = null; if (q !== r) { r.x = q.x; r.z = q.z; r.y = q.y; r.h = q.h; r.vh = q.vh; e.ray = r; } }
const BEKT = ['sonIs', 'gecT', 'yard', 'pasT', 'ilgT', 'dolT', 'sesT', 'uyT', 'jamT', 'nefT', 'ikmT', 'atT0'];
function bekleTik() {
for (const k of BEKT) if (S[k]) S[k] += H5; const o = S.kal.find(q => q.olay && !q.ok && !q.fail); if (o) o.bit += H5; S.tutN = 1; for (const e of W.list) if (e.alive && e.tr === 1 && e.ai && !e.tutuk) tutukla(e);
if ((S.b1 = (S.b1 || 0) + H5) >= 1) { S.b1 = 0; temizle(W.me); } isaretle(); ipucu(); usBos(); atlaBak();
}
function usBos() { const v = usV(); if (!v || v.ph !== 'bakim' || RAD.q.length || T - RAD.son < 16 || T - (soguk.usb === undefined ? -99 : soguk.usb) < 40) return; soguk.usb = T; const w = S.kanat.find(e => e.alive && 'pmyz'.includes(e.kisi)), L = [['k', 'Acele etme evlat, cephe şimdilik sakin. Yer ekibi işini bilir.'], ['g', 'Göğü ben izliyorum. Sen bir yudum su iç.'], w && w.kisi === 'p' && ['p', 'Biz buradayız. Çay varsa bana da ayır.'], w && w.kisi === 'm' && ['m', 'Burayı ben tutuyorum! Sen rahat rahat doldur!'], w && w.kisi === 'y' && ['y', 'Bekliyoruz. Sakin.'], w && w.kisi === 'z' && ['z', 'Hava sahası izleniyor. Pil seviyem de iyi, sorduğunuz için teşekkürler.']].filter(Boolean), q = L[(S.usBn = (S.usBn || 0) + 1) % L.length]; radyo(q[0], q[1], 1); }
function temizle(m) { for (const e of W.list.slice()) { if (!Number.isFinite(e.x + e.y + e.z) && e !== m) { e.sayildi = 1; W.del(e); continue; } if (!e.alive && e !== m && hava(e) && !e.dus && T - (e.oldu || (e.oldu = T)) > 20) W.del(e); } }
function dersDoldur() { for (const w of W.me.sil.list) w.n = Math.max(w.n, w.max); S.ihtiyac = ''; radyo('o', 'Silahın bitti, yenisini yolladım. Derste cephane benden.', 3); C.not('Silahların yenilendi', 'iyi'); silahOner(); }
const USOZ = {
silah: [['g', 'Silahın bitti. En yakın üs {us}, {km}. İn, doldur, geri dön.'], ['k', 'Cephane al, geri dön evlat. {us} hazır, cephe seni bekler.'], ['p', 'Boş atış mı o? {us} seni bekliyor, ben buraları oyalarım.']],
yakit: [['g', 'Yakıtın azalıyor. {us} {km} uzakta, pisti hazırlattım.'], ['m', 'Yakıtın azalmış! Haydi {us} pistine, hemen!'], ['k', 'Boş depoyla kahramanlık olmaz. {us} pistine in evlat.']],
tamir: [['g', 'Jetin yaralı. {us} tamir ekibini hazırladı, gel.'], ['k', 'O jetle dövüşülmez evlat. {us} pistine in, toparlasınlar.']],
fisek: [['g', 'Isı fişeğin bitti. İstersen {us} pistinde yenileriz.']]
};
function oneriYaz(b, neden) { return Object.assign(OPS_.usOneri || {}, { id: b.id, ad: b.ad, kisa: usAd(b.id), x: b.x, z: b.z, y: b.y, d: b.d, gemi: !!b.gemi, neden }); }
function usOnerT() {
const m = W.me, n = S.ihtiyac || ''; if (usV() || m.gnd || S.hz || S.donus || !usVar()) { OPS_.usOneri = null; return; }
if (S.tur === 'serbest') { const b = usSec(); OPS_.usOneri = b ? oneriYaz(b, 'serbest') : null; if (b && b.d < 45000) usSahne(b.id); return; }
if (molaVar()) { const b = usSec(); if (!b) return; if (!OPS_.usOneri || OPS_.usOneri.neden !== 'mola') { usSahne(b.id); C.not('Kısa ara: istersen ' + usAd(b.id) + ' üssüne in', 'bilgi'); radyo('g', 'Dalga bitti, kısa bir ara var. İstersen ' + usAd(b.id) + ' pistine in, sonraki dalga seni bekler.', 3); } OPS_.usOneri = oneriYaz(b, 'mola'); return; }
if (!n || S.tur === 'egitim' || canli() || S.M.ussuz) { OPS_.usOneri = null; if (!n) S.usN = ''; return; }
if (halkaVar() && S.tur !== 'hayatta') { OPS_.usOneri = null; return; } const b = usSec(); if (!b) { OPS_.usOneri = null; if (!(S.ikm && S.ikm.alive)) ikmalKoy(); return; }
OPS_.usOneri = oneriYaz(b, n); if (S.usN === n || S.tur === 'hayatta') return; S.usN = n; usSahne(b.id); if (T - S.usNT < 45) return; S.usNT = T; const L = USOZ[n].filter(q => orada(q[0])), q = L[S.usSay++ % L.length]; radyo(q[0], q[1].replace('{us}', usAd(b.id)).replace('{km}', km(b.d)), 3); BUS.emit('usoneri', { id: b.id, neden: n });
}
const yoldaBekle = () => { const v = usV(), n = S.M.faz[S.faz + 1]; return !!v && !!n && S.tur === 'gorev' && !S.hz && T - S.gecT < 600 && !n.us && !canli() && !S.hed.some(o => o.k === 'us') && !(n.hed || []).some(o => o.k === 'us'); };
const molaVar = () => S.tur === 'hayatta' && !!S.gecT && S.faz % 3 === 2 && S.molaF !== S.faz && usVar();
function usYon(m) { const v = usV(); if (S.donus && !v) { const b = usYer(S.donus.us); if (b) return { x: b.x, z: b.z, y: b.y + 250, ad: usAd(b.id) }; } if (v) { if (US.isaret) return US.isaret; if (!m.gnd) { const b = usYer(v.us); if (b) return { x: b.x, z: b.z, y: b.y + 250, ad: usAd(b.id) }; } return null; } const o = OPS_.usOneri; if (!o || S.donus || !/silah|yakit|tamir|serbest/.test(o.neden) || S.ikm && S.ikm.alive) return null; if (o.neden === 'tamir') for (const e of W.list) if (e.alive && e.tr === 1 && hava(e) && !e.tutuk && !e.rayB && dist(e, m) < 7000) return null; return { x: o.x, z: o.z, y: o.y + 300, ad: o.kisa }; }
function oneriSoz(m) { const o = OPS_.usOneri, y = yon(wrap180(brgOf(m.x, m.z, o.x, o.z) - m.hdg)) + ', ' + km(hyp(o.x - m.x, o.z - m.z)); return (o.neden === 'silah' ? 'Silahın bitti. ' : o.neden === 'yakit' ? 'Yakıtın az. ' : o.neden === 'tamir' ? 'Hasarın ağır. ' : o.neden === 'fisek' ? 'Isı fişeğin bitti. ' : '') + 'En yakın üs ' + o.kisa + ': ' + y; }
function usSes(m) { if (m.gnd || usV() && usV().ph === 'kalkis') S.yerT = T; if (T - (S.yerT === undefined ? -99 : S.yerT) < 75 || usV() || m.gnd || !m.alive || m.mws.length || T - (S.sesUs || -99) < 20) return; const o = OPS_.usOneri, id = S.donus ? S.donus.us : ISR.k === 'us' && !o ? ISR.us : o && o.id; if (!id) return; const b = usYer(id); if (!b || b.kapali || hyp(b.x - m.x, b.z - m.z) > (o && !S.donus ? m.ctl.gear > .5 ? 15000 : 0 : 13500) || (b.x - m.x) * m.vx + (b.z - m.z) * m.vz < 0) return; S.sesUs = T; try { US.iste(id); } catch (e) { } }
function usGit(id) {
if (!S || !usVar()) return false; const m = W.me, v = usV(); if (!v || id && v.us !== id) { const b = id || OPS_.usOneri && OPS_.usOneri.id || (usSec() || {}).id; if (!US.iste(b)) { C.not(US.neden || 'Şu an olmaz', 'uyari'); return false; } } if (S.donus) S.donus.sec = 1; if (!m.mws.length && !canli()) { S.cekil = 1; if (FDM.assist !== 'gercek') { S.tutN = 1; for (const e of W.list) if (e.alive) { tutukla(e); if (e.ray && e.tr === 1 && !e.rayB) rayDur(e, 0); } } }
if (!US.gec('yol')) { if (US.neden && !/son yaklaşma/.test(US.neden)) C.not(US.neden, 'uyari'); return 'yol'; } return true;
}
function usAtla(m) {
const v = usV(); let k = '', ad = ''; S.atlaK = 'v'; S.atlaN = '';
if (v) {
const p = v.ph; if (p === 'cagri' || p === 'yaklasma') { const b = usYer(v.us); if (b && hyp(b.x - m.x, b.z - m.z) > 11500 && !m.mws.length && !W.list.some(e => e.alive && e.tr === 1 && hava(e) && !e.tutuk && !e.rayB && dist(e, m) < 12000)) { k = 'yol'; ad = 'Yolu atla'; } else if (b && p === 'yaklasma' && !m.mws.length && US._.sonD && US._.sonD() > 5200) { k = 'yol'; ad = v.gemi ? 'Gemiye yaklaş' : 'Piste yaklaş'; } } else if (p === 'teker') { if (m.gnd && m.tas < 55) { k = 'taksi'; ad = 'Taksiyi atla'; } } else if (p === 'taksi') { k = 'taksi'; ad = 'Taksiyi atla'; } else if (p === 'park' || p === 'bakim') { k = 'bakim'; ad = 'Bakımı atla'; } else if (p === 'hazir' || p === 'taksi2') { k = 'kalkis'; ad = 'Pist başına atla'; }
S.atlaN = k;
} else if (S.hz) { if (!m.gnd && m.ra > 60 && ISR.d > 6500) { k = S.atlaK = 'hz'; ad = 'Göreve atla'; } }
else if (S.donus || OPS_.usOneri && (ISR.k === 'us' || OPS_.usOneri.neden === 'mola' || S.tur === 'serbest')) { const b = usSec(); if (b && !m.gnd && !m.mws.length && b.d > 11500) { k = S.atlaK = 'us'; ad = 'Üsse atla'; } } else { const o = S.hed.find(q => !q.ok && !q.fail && !q.opt); const G1 = FZ().gec; if (G1 && !m.gnd && !m.mws.length && G1.var(C)) { k = S.atlaK = 'faz'; ad = G1.ad; } else if (!(o && o.k === 'us' && !m.gnd)) return false; else if (hyp(o.pos.x - m.x, o.pos.z - m.z) > 11500 && !m.mws.length) { k = S.atlaK = 'us'; ad = 'Üsse atla'; } }
OPS_.atlaVar = !!k; OPS_.atlaAd = ad; return true;
}
function usAtlaYap() {
const m = W.me; OPS_.atlaVar = false; if (S.atlaK === 'v') { if (US.gec(S.atlaN)) return true; if (US.neden) C.not(US.neden, 'uyari'); return false; } if (S.atlaK === 'us') { const o = S.hed.find(q => !q.ok && q.k === 'us'); return !!usGit(!S.donus && o && o.us || undefined); }
if (S.atlaK === 'faz' && FZ().gec) { FZ().gec.yap(C); isaretle(); BUS.emit('atla', {}); return true; }
if (S.atlaK === 'hz' && S.hz) { const b = S.hzB; init(m, b); m.gearPos = 0; m.ctl.gear = 0; for (const o of S.hed) if (o.k === 'git') { o.yr = [b.x, b.z]; KOS.git(o); } isaretle(); BUS.emit('atla', {}); C.not('Görev bölgesine geldin', 'bilgi'); return true; } return false;
}
function ustenKur(M, cfg, b) {
if (!cfg.usten || !usVar() || !/^(gorev|hizli|hayatta)$/.test(S.tur) || M.faz[0].us) return false; const q = cfg.us && usYer(cfg.us) || usSec(); if (!q) return false; const id = q.id, ad = usAd(id), g = OPS_.gorev; S.hzB = Object.assign({}, b); S.faz = 0;
S.hz = { ad: ad + ', üsten kalkış', canli: 1, muzik: 'devriye', ara: .4, hed: [{ k: 'us', us: id, is: 'kalk', txt: 'Motoru çalıştır, piste git ve kalk', odul: 100 }, { k: 'git', p: [b.x, b.z], y: b.y, r: 6000, sonra: 1, txt: 'Görev bölgesine uç', isAd: 'Görev bölgesi', odul: 50 }], ipucu: (c, I) => 'Görev bölgesi ' + yon(I.brg) + ', ' + km(I.d) + (OPS_.atlaVar ? '. Yolu atlayabilirsin' : '') };
usteKoy(id, { siper: cfg.siper !== false }); hedKur(S.hz.hed); g.faz = 0; g.fazAd = S.hz.ad; S.sirada = 'Sırada: ' + (M.faz[0].ad || M.ad); listele(); try { SND.music('devriye'); } catch (e) { } BUS.emit('phase', { i: 0, n: M.faz.length, ad: S.hz.ad, dev: false });
C.sonra(1.5, () => radyo('k', q.gemi ? 'Günaydın evlat. Jetin Yakamoz\'un güvertesinde, dolu ve hazır.' : 'Jetin ' + ad + ' sığınağında, dolu ve hazır. Acele yok, kontrolleri yap.', 3)); C.sonra(11, () => radyo('g', 'Kalkınca seni görev bölgesine götüreceğim. İşaret hep önünde.', 2)); return true;
}
const donusOlur = () => usVar() && (S.tur === 'gorev' || S.tur === 'hizli') && !S.cfg.donusYok && !S.M.donusYok && W.me.alive && !W.me.gnd && !usV() && !!usSec();
function donusBasla() {
const b = usSec(), id = b.id, ad = usAd(id), m = W.me; S.donus = { t: T, sec: 0, us: id, tam: 0, para: 0 }; OPS_.usOneri = null; usSahne(id); for (const e of W.list) if (e.alive && e.tr === 1) { e.sayildi = 1; if (hava(e)) { if (e.ai) emir(e, 'kac'); if (e.sil) for (const w of e.sil.list) w.n = 0; if (e.sil) e.sil.gun = 0; } else e.sus = true; } if (S.ikm) { W.del(S.ikm); S.ikm = null; }
S.kal = S.kal.filter(o => { if (!o.olay || o.ok || o.fail) return true; for (const g of ['olay', 'olayD']) for (const e of G(g)) if (e.alive) { e.sayildi = 1; W.del(e); } return false; }); // a surprise that is still open must not run down while flying home
S.zam.length = 0; S.gecT = 0; S.hedS = S.hed.slice(); S.hed.length = 0; hedKur([{ k: 'us', is: 'park', opt: true, txt: 'İstersen ' + ad + ' üssüne dön ve in', kisa: 'Eve dönüş', odul: 0 }]); listele(); OPS_.gorev.fazAd = 'Görev tamam'; S.sirada = 'İstersen üsse in, istersen bitir'; try { SND.music('zafer'); } catch (e) { } laf('zafer', 3); if (S.M.son) for (const s of S.M.son) radyo(s[0], s[1], 3);
OPS_.donus = { kalan: DONSN, sec: false, us: id, ad: b.ad, kisa: ad, d: b.d, para: donusPara(80) }; BUS.emit('donus', OPS_.donus); C.not('Görev tamam! Üsse dönüp inersen ek ödül var', 'iyi'); donusTik();
}
const DONSN = 14, donusPara = p => Math.round((500 + p * 9) * Z().od / 50) * 50;
function donusSoz(m) { const d = S.donus, b = usYer(d.us); if (d.tam) return 'Eve hoş geldin. Yer ekibi seni bekliyor'; return d.sec ? 'Üsse dönüyorsun: ' + usAd(d.us) + ' ' + yon(ISR.brg) + ', ' + km(ISR.d) : 'Görev tamam! İstersen ' + usAd(d.us) + ' üssüne in, ek ödül al' + (b ? ' (' + km(b.d) + ')' : ''); }
function donusTik() {
const d = S.donus, v = usV(), m = W.me; if (d.tam && !(v && (v.ph === 'park' || v.ph === 'bakim'))) { bitir(true); return; } // home already, "Atla" once more ends the day
if ((S.b1 = (S.b1 || 0) + H5) >= 1) { S.b1 = 0; temizle(m); for (const e of W.list) if (e.alive && e.tr === 1 && hava(e) && T - d.t > 20 && dist(e, m) > 9000) { W.del(e); break; } }
if (v) { d.sec = 1; d.us = v.us; if (v.ph === 'park' || v.ph === 'bakim' || v.ph === 'hazir') { if (!d.tam) { d.tam = T; const p = v.puan ? v.puan.puan : 60; d.puan = p; d.txt = v.puan ? v.puan.txt : ''; d.para = donusPara(p); KAR.ist.donus++; puanla(200 + p * 3, 'Üsse dönüş'); S.hed[0].ok = true; C.ses('tamam'); } else if (T - d.tam > 5) { bitir(true); return; } } } else if (d.sec && !m.gnd && !d.tam) { d.sec = 0; d.t = T; }
const D = OPS_.donus || (OPS_.donus = {}), b = usYer(d.us); D.sec = !!d.sec; D.us = d.us; D.kisa = usAd(d.us); D.ad = b ? b.ad : D.kisa; D.d = b ? b.d : 0; D.kalan = d.sec ? null : Math.max(0, Math.ceil(DONSN - (T - d.t))); D.para = d.para || donusPara(80); if (!d.sec && T - d.t > DONSN) { bitir(true); return; } KOS.us(S.hed[0]); isaretle(); ipucu(); atlaBak();
}
function donusSec(ev) { if (!S || !S.donus || S.bitti) return false; if (!ev) { bitir(true); return true; } return usGit(); }
function usOlay(d) {
if (!S || S.tur === 'menu') return; const v = usV(), I = KAR.ist, m = W.me;
if (d.k === 'cagri') { usSahne(d.us); OPS_.usOneri = null; if (S.ihtiyac && m && !m.mws.length) S.cekil = 1; if (S.ikm && S.tur !== 'hayatta') { W.del(S.ikm); S.ikm = null; } }
else if (d.k === 'park' && v && !v.basla && !v.yazildi) { v.yazildi = 1; const p = v.puan ? v.puan.puan : 50; S.inis = { us: v.us, ad: v.ad, puan: p, txt: v.puan ? v.puan.txt : '', gemi: !!v.gemi, acil: !!v.acil }; I.inis++; I.us[v.us] = (I.us[v.us] || 0) + 1; I.enInis = Math.max(I.enInis, p); if (v.gemi) I.kanca++; if (v.acil) I.acil++; S.inN = (S.inN || 0) + 1; if (!S.donus && S.inN < 4) puanla(60 + p, 'İniş: ' + (S.inis.txt || p + ' puan')); (S.usG = S.usG || {})[v.us] = 1; }
else if (d.k === 'hazir' && !d.basla && v) { if (!v.say1) { v.say1 = 1; I.servis++; S.sarf.us++; } /* changing the order again is still one visit */ if (!v.say2 && US.sip && !US.sip.hizli && !(v.alarm && !v.alarm.bitti)) { v.say2 = 1; I.tamServis++; } S.ihtiyac = ''; S.usN = ''; S.yk = 0; S.uyar0 = 1; silahOner(); }
else if (d.k === 'alarm') { const f = FZ(); if (f.alarm) f.alarm(C, d); }
else if (d.k === 'kalk') { if (v && v.alarm && !v.alarm.bitti) I.alarm++; }
else if (d.k === 'atla') { const q = RAD.q.filter(r => r.pr > 3); RAD.q.length = 0; RAD.q.push(...q); S.at = 9; }
else if (d.k === 'bitti') { S.cekil = 0; if (d.neden === 'kalkti') { S.kalkT = T; S.kalkB = canli() || S.tur === 'hayatta'; S.molaF = S.faz; if (S.gecT) S.gecT = T - 12; S.yolda = T; S.ihtiyac = ''; S.usN = ''; if (S.tur !== 'serbest') C.sonra(2, () => silahOner(), true); } }
}
function sarfBak(m) { const s = S.sarf, a = S.sarf0; if (a) { if (m.fuel < a.f) s.yakit += a.f - m.fuel; if (m.sil.gun < a.g) s.top += a.g - m.sil.gun; if (m.sil.fl < a.s) s.fisek += a.s - m.sil.fl; if (m.hp < a.h) s.hasar += a.h - m.hp; a.f = m.fuel; a.g = m.sil.gun; a.s = m.sil.fl; a.h = m.hp; } else S.sarf0 = { f: m.fuel, g: m.sil.gun, s: m.sil.fl, h: m.hp }; }
const FIYAT = { isi: 380000, radar: 950000, uzun: 1900000, hassas: 28000, bomba: 4000, minik: 45000, radarsav: 820000, seyir: 1100000, gemi: 1300000, roket: 2500, tank: 90000 };
function fatura() { const s = S.sarf, L = [], ek = (ad, adet, t) => { if (t >= 1) L.push({ ad, adet, tutar: Math.round(t / 10) * 10 }); }; ek('Yakıt', nfmt(Math.round(s.yakit / 10) * 10) + ' kg', s.yakit * 1.1); for (const k in s.sil) if (SIL[k]) ek(SIL[k].ad, nfmt(s.sil[k]) + ' adet', s.sil[k] * (FIYAT[k] || 5e4)); ek('Top mermisi', nfmt(s.top) + ' adet', s.top * 30); ek('Isı fişeği', nfmt(s.fisek) + ' adet', s.fisek * 90); ek('Tamir', '%' + nfmt(Math.min(300, s.hasar * 100)) + ' hasar', s.hasar * 2.4e6); ek('Yer hizmeti', s.us + ' ziyaret', s.us * 6500); const t = L.reduce((a, q) => a + q.tutar, 0); return { satir: L, toplam: t, birim: '$', not: 'Temsilî fiyatlar. Kredinden düşülmez.', soz: t > 12e6 ? 'Usta Bora: Faturayı komutana ben götürmem.' : t > 4e6 ? 'Usta Bora: Pahalı bir gün ama jet evde.' : 'Usta Bora: Tutumlu uçmuşsun, sevdim.' }; }
const defter = () => { const I = KAR.ist; return { inis: I.inis, enIyi: I.enInis, kanca: I.kanca, servis: I.servis, tamServis: I.tamServis, acil: I.acil, alarm: I.alarm, usten: I.usten, donus: I.donus, usler: Object.keys(I.us).map(k => ({ id: k, ad: k === 'poyraz' ? 'Uçak gemisi Yakamoz' : YER[k].ad, n: I.us[k] })).sort((a, b) => b.n - a.n), son: usVar() && US.defter || [], rekor: usVar() && US.enIyi || null }; };
const usler = () => [...Object.keys(YER).filter(k => YER[k].k === 'us').map(k => ({ id: k, ad: YER[k].ad, kisa: usAd(k), not: YER[k].yol ? 'Otoyol pisti, dar' : YER[k].ileri ? 'İleri üs' : YER[k].u === 'vatan' ? 'Ana üs' : 'Ele geçirilen üs', gemi: false })), ...(typeof GEMI !== 'undefined' ? [{ id: 'poyraz', ad: 'Uçak gemisi Yakamoz', kisa: 'Yakamoz', not: 'Hareketli, kısa güverte', gemi: true }] : [])];
const BOLUM = [
{ ad: 'Orvan Adaları', ulke: 'orvan', txt: 'Demir Pakt boğazı kapattı. Şafak Filosu yolu açacak.' }, { ad: 'Karanya', ulke: 'karanya', txt: 'Karlı dağların arkasında bir şey yapılıyor. Ve Kuzgun orada bekliyor.' },
{ ad: 'Zerhan', ulke: 'zerhan', txt: 'Kum, kanyon ve Engerek. Gökkıran\'ın izi çölde.' }, { ad: 'Final', ulke: 'zerhan', txt: 'Gökkıran uyanmadan önce son uçuş.' }
];
const YK = {
yer: ['isi', 'isi', 'hassas', 'hassas', 'minik', 'hassas', 'radar', 'radar', 'hassas', 'minik', 'radarsav', 'isi'], sead: ['isi', 'isi', 'radarsav', 'radarsav', 'minik', 'radarsav', 'radar', 'radar', 'radarsav', 'hassas', 'hassas', 'isi'],
deniz: ['isi', 'isi', 'gemi', 'gemi', 'hassas', 'gemi', 'radar', 'radar', 'hassas', 'gemi', 'minik', 'isi'], hava: ['isi', 'isi', 'radar', 'radar', 'isi', 'isi', 'radar', 'radar', 'uzun', 'uzun', 'radar', 'radar'], karma: ['isi', 'isi', 'radar', 'radar', 'minik', 'hassas', 'isi', 'radar', 'hassas', 'radarsav', 'radar', 'uzun']
};
const VO = (c, x, z, y, hdg) => ({ x, z, y, hdg, kt: 440 });
function kacsin(e, w, t) { if (!e || !e.alive) return; e.sayildi = 1; e.yem = true; if (t) C.soz(w, t); const h = brgOf(W.me.x, W.me.z, e.x, e.z), q = cv(e.x, e.z, h, 40000); C.ray(e, [[q[0], q[1], e.y + 3000]], 520, { don: 25, tir: 90 }); e.ab = 1; C.sonra(16, () => { if (e.alive) { W.del(e); } }, true); }
function dostOl(e, w) { e.tr = 0; e.tut = 0; e.hpMin = 0; e.hp = 1; e.ray = null; e.kisi = w; e.as = false; e.sayildi = 0; e.grp = 'kanat'; S.kanat.push(e); pil(e, { skill: .9, rol: 'kanat' }); e.lead = W.me.id; }
const darbe = (e, grp, pts) => { const l = G(grp).filter(a => a.alive); if (!l.length) return; let b = l[0]; for (const a of l) if (dist(a, e) < dist(b, e)) b = a; boom('bomba', b.x, b.y + 5, b.z, 40); C.vur(b, pts, e, 'bomba'); };
const birlikte = (grp, dw, ad) => ({
ad, var() { const l = G(grp).filter(e => e.alive && e.ray && !e.vardi); if (!l.length || G(dw).some(q => q.alive)) return false; return l.every(e => { const r = e.ray; let d = 0, x = e.x, z = e.z; for (let i = r.i; i < r.p.length; i++) { d += hyp(r.p[i][0] - x, r.p[i][1] - z); x = r.p[i][0]; z = r.p[i][1]; } return d > r.v * 24; }); },
yap() {
const l = G(grp).filter(e => e.alive && e.ray && !e.vardi), m = W.me; let q0 = null, h0 = 0; l.forEach((e, i) => { const r = e.ray, n = r.p.length - 1, a = n > r.i ? r.p[n - 1] : [e.x, e.z], t = r.p[n], h = brgOf(a[0], a[1], t[0], t[1]), D = Math.min(hyp(t[0] - a[0], t[1] - a[1]) * .9, r.v * 11), q = cv(t[0], t[1], h + 180, D); if (!i) { S.t += hyp(q[0] - e.x, q[1] - e.z) / r.v; q0 = q; h0 = h; } r.i = n; r.x = e.x = q[0]; r.z = e.z = q[1]; r.h = h; if (r.agl) r.y = gy(...q) + r.agl; rayla(e, 0); });
[m, ...S.kanat].forEach((w, i) => { if (!w.alive || w.gnd) return; const p = cv(...cv(q0[0], q0[1], h0 + 180, 1700 + i * 250), h0 + 90, i % 2 ? 380 : -280); init(w, { x: p[0], z: p[1], y: Math.max(l[0].y + 350, gy(...p) + 500), hdg: h0, kt: 350 }); });
}
});
const GOREV = [
{ id: 'g01', bolum: 0, ad: 'Şafak Alarmı', alt: 'Gün doğarken siren çaldı. Zeytinli Limanı saldırı altında.', tod: 'safak', wx: 'parcali', yuk: YK.hava, zor: 1, sure: '4-6 dk', para: 4000, xp: 500, yer: 'liman0', kanat: ['p'],
jet: ['kaan', 'f16'], neden: 'Hepsi hava hedefi. Isı güdümlü füzeler ve top yeter.', dusman: [['iha', 6], ['f16', 3], ['mig29', 2], ['bomber', 1]], ipuc: ['İHA\'lar yavaştır: topla vurmak en keyiflisi.', 'Kilit sesi uzayınca ateş et.', 'Bombardıman uçağına arkadan yaklaş.'],
brif: [['k', 'Günaydın diyemeyeceğim. Demir Pakt bu sabah savaş açtı.'], ['k', 'İnsansız uçaklar Zeytinli Limanı\'na geliyor. Arkalarında jetler var.'], ['g', 'Ben Gözcü. Yukarıdan her şeyi görüyorum, sana yolu söyleyeceğim.'], ['p', 'Ben Poyraz. Sağ kanadındayım. Çayım masada kaldı, çabuk bitirelim.']],
bas: { x: -107500, z: 80500, y: 900, hdg: 334, kt: 420 }, merkez: 'liman0', rota: [[-96000, 88000], [-107500, 80500], [-112000, 68000]],
kur(c) { const p = P('liman0'); for (const [t, b, d] of [['depo', 60, 700], ['yakit', 130, 900], ['kule', 95, 500]]) { const a = c.kara(...cv(p[0], p[1], b, d)); c.yer('liman', t, a[0], a[1], { tr: 0, hp: 2, ad: 'Liman tesisi' }); } },
kal: [{ k: 'koru', grp: 'liman', min: 1, txt: 'Limanı koru', neden: 'Liman yandı. Bir dahaki sefere daha hızlı olalım.' }, { k: 'koru', grp: 'liman', min: 3, opt: true, txt: 'Hiçbir liman tesisi kaybetme', kisa: 'Liman sapasağlam', kacti: 'Bir tesisi kaybettik. Kalanını koru.' }, { k: 'topla', kac: 1, opt: true, txt: 'Topla bir düşman düşür' }],
faz: [
{ ad: 'İnsansız akın', muzik: 'savas', kur(c) { const p = P('liman0'), n = 6, vv = c.zor === 'kolay' ? 40 : 55; for (let i = 0; i < n; i++) { const a = [p[0] - 1500 + i * 600, p[1] - 6000 - (i % 3) * 900 - (i > 3 ? 2200 : 0)], e = c.hava('iha', { at: a, y: 650 + (i % 3) * 60, hdg: 180, grp: 'iha', v: vv }); c.ray(e, [[p[0] - 300 + i * 110, p[1] - 2500, 600], [p[0] + 200, p[1] + 300, 60]], vv, { tir: 14, son(q) { boom('yer', q.x, q.y, q.z, 22); darbe(q, 'liman', 130); q.sayildi = 1; W.del(q); } }); } },
hed: [{ k: 'vur', grp: 'iha', txt: 'İnsansız uçakları düşür' }], soz: [[1.5, 'k', 'Kalkış tamam, hoş geldin evlat. İnsansız uçaklar kuzeyden limana iniyor.'], [8, 'g', 'Küçük ve yavaşlar. Yaklaş, topla da vurabilirsin.']], ipucu: 'İşarete doğru uç. İHA\'lar limana gidiyor', sirada: 'Sırada: düşman jetleri' },
{ ad: 'Jetler geliyor', kur(c) { c.grup('jet1', 'f16', 3, { at: c.git('liman0', 350, 14000), y: 2400, skill: .3 }); }, hed: [{ k: 'vur', grp: 'jet1', txt: 'Düşman F-16\'ları düşür' }], soz: [[1, 'g', 'Üç jet yaklaşıyor, bunlar insanlı. Dikkat!'], [6, 'p', 'Sağdaki benim. Yok, soldaki. Neyse, sen seç.']], sirada: 'Sırada: ağır bombardıman uçağı' },
{ ad: 'Büyük kuş', kur(c) { const a = c.git('liman0', 340, 15000), e = c.hava('bomber', { at: a, y: 2600, hdg: 160, grp: 'agir', v: 165, hp: .7 }); c.ray(e, [[...P('liman0'), 2300], [...c.git('liman0', 180, 25000), 2600]], 165, { don: 4 }); let b = 0; e.at0 = c; c.sonra(1, function g() { if (!e.alive) return; if (hyp(e.x - YER.liman0.x, e.z - YER.liman0.z) < 1300 && b < 4) { b++; darbe(e, 'liman', 260); } c.sonra(1, g); }); c.grup('koruma', 'mig29', 2, { at: c.git('liman0', 335, 16500), y: 3000, skill: c.zor === 'zor' ? .2 : .3 }); },
hed: [{ k: 'vur', grp: 'agir', txt: 'Bombardıman uçağını durdur' }, { k: 'vur', grp: 'koruma', txt: 'Korumalarını düşür' }], soz: [[1, 'g', 'Büyük bir iz! Ağır bombardıman uçağı limana dönüyor!'], [6, 'k', 'O uçak limanın üstüne varmamalı. Arkasına geç ve bitir.']], sonSoz: [['k', 'Orvan Adaları bu savaşa yanlış tarafta girdi. Yarın onların kapısını çalacağız.']] }
], son: [['p', 'Çayım hâlâ sıcaktır belki. Haydi eve.']] },
{ id: 'g02', bolum: 0, ad: 'Boğaz Devriyesi', alt: 'Denizin üstünde sessiz bir sabah. Fazla sessiz.', tod: 'gunduz', wx: 'acik', yuk: YK.hava, zor: 1, sure: '5-7 dk', para: 4500, xp: 600, yer: 'fener', kanat: ['p', 'm'], jet: ['kaan', 'f16'], neden: 'Uzun menzilli füzeler radar uçağına erişir.', dusman: [['f16', 3], ['mig29', 4], ['awacs', 1]], ipuc: ['Bilinmeyen uçağa ateş etme, önce yanına git.', 'Radar uçağı hızlı kaçamaz ama uzağı görür.'],
brif: [['k', 'Orvan Boğazı\'nda kimliği belirsiz bir uçak var. Yaklaş ve bak.'], ['g', 'Sivil olabilir. Ateş etmeden önce gözünle gör.'], ['m', 'Merhaba! Ben Meltem! İlk devriyem! Çok heyecanlıyım, belli oluyor mu?'], ['p', 'Hiç belli olmuyor.']],
bas: { x: -90000, z: 6000, y: 2600, hdg: 15, kt: 440 }, merkez: 'fener', rota: [[-90000, 6000], [-84000, -14000], [-74000, -36000]],
kal: [{ k: 'temiz', opt: true, txt: 'Sivillere zarar verme', kisa: 'Temiz devriye' }, { k: 'sure', sn: 420, opt: true, txt: '7 dakikada bitir', kisa: 'Hızlı devriye' }],
faz: [
{ ad: 'Bilinmeyen uçak', muzik: 'devriye', kur(c) { const a = c.on(10, 3400), e = c.hava('tanker', { at: a, y: 2900, hdg: W.me.hdg + 70, grp: 'sivil', tr: 2, ad: 'Bilinmeyen uçak', v: 110, hp: 4 }); e.liv = 'sivil'; e.kargo = 1; c.ray(e, [[...cv(a[0], a[1], W.me.hdg + 62, 60000), 3200]], 110); }, hed: [{ k: 'git', kim: 'sivil', r: 1900, txt: 'Uçağın yanına git ve bak', isK: 'nokta', isAd: 'Bilinmeyen uçak' }], soz: [[1.5, 'g', 'Hedef tam önünde, sana cevap vermiyor. Yanına git, silahlar emniyette.'], [10, 'p', 'Ateş etme, sadece bak. Vitrin gezer gibi.']], ipucu: (c, I) => 'Ateş etme! Bilinmeyen uçağın yanına uç: ' + yon(I.brg) + ', ' + km(I.d), sirada: 'Sırada: kimlik belli olacak', her(c, t) { const o = S.hed[0]; if (o && t > 80) o.r = 1400 + (t - 80) * 60; }, bit(c) { const e = G('sivil')[0]; if (e) e.ad = 'Kargo uçağı'; } },
{ ad: 'Tuzak', kur(c) { c.soz('s', 'Biz sivil kargoyuz, telsizimiz karıştırılıyor! Peşimizde silahlı jetler var!'); c.grup('avci', 'f16', 3, { at: c.on(-20, 11000), y: 3600, skill: .32 }); }, muzik: 'savas', hed: [{ k: 'vur', grp: 'avci', txt: 'Kargo uçağını kovalayanları düşür' }], soz: [[6, 'm', 'Sivil uçağa saldırıyorlar! Buna izin vermem!'], [11, 'g', 'Üç düşman jeti. Saldırı serbest.']], sirada: 'Sırada: karıştırmanın kaynağı' },
{ ad: 'Kör göz', kur(c) { const a = c.git('fener', 215, 9000), e = c.hava('awacs', { at: a, y: 5200, hdg: 90, grp: 'awacs', hp: .8, v: 150 }); c.ray(e, [[...c.git('fener', 160, 9000), 5300], [...c.git('fener', 60, 9000), 5300], [...c.git('fener', 300, 9000), 5300]], 150, { loop: true }); c.grup('eskort', 'mig29', 2, { at: cv(a[0], a[1], 200, 2500), y: 5400, skill: .35 }); },
hed: [{ k: 'vur', grp: 'awacs', txt: 'Düşman radar uçağını düşür' }, { k: 'vur', grp: 'eskort', txt: 'Korumalarını temizle' }], soz: [[1, 'g', 'Karıştırma bir radar uçağından geliyor. Benim kötü ikizim gibi düşün.'], [7, 'k', 'O gözü kapat. Orvan yarın bizi göremesin.']], sirada: 'Sırada: kargodan haber var' },
{ ad: 'Çay kolileri', muzik: 'savas', kur(c) { const e = G('sivil')[0]; c.grup('son', 'mig29', 2, { at: e && e.alive ? cv(e.x, e.z, 330, 9000) : c.on(0, 13000), y: 3300, skill: .33 }); }, her(c) { avla(c, 'son', 'sivil', 0); }, hed: [{ k: 'vur', grp: 'son', txt: 'Kargonun peşindeki jetleri düşür' }, { k: 'koru', grp: 'sivil', min: 1, opt: true, txt: 'Kargo uçağı sağ kalsın' }], soz: [[.8, 's', 'Şafak, telsiz düzeldi ama arkamızda iki jet daha var! Yetişin!'], [8, 'p', 'Ne taşıyorsunuz ki bu kadar peşinizdeler?'], [12, 's', 'Çay. Dokuz ton çay.'], [16, 'p', 'Herkes tam gaz. Bu artık kişisel.']], sonSoz: [['s', 'Kurtulduk! Üssünüze iki koli bırakıyoruz.'], ['g', 'Karıştırma da kesildi. Gökyüzü yine bizim.']] }
], son: [['m', 'İlk devriyem bitti! Yarın da var mı? Lütfen olsun!']] },
{ id: 'g03', bolum: 0, ad: 'Fener Sönüyor', alt: 'Suyun üstünden sürünerek git, radarı kör et.', tod: 'gunduz', wx: 'parcali', yuk: YK.sead, zor: 2, sure: '5-7 dk', para: 5500, xp: 700, yer: 'fener', kanat: ['p'], jet: ['kaan', 'f16'], neden: 'Radar avcısı füzeler açık radarı uzaktan bulur.', dusman: [['radar', 2], ['sam_u', 1], ['sam_k', 2], ['f16', 2]], ipuc: ['450 metrenin altında radar seni zor görür.', 'Radar avcısı füzeyi uzaktan bırak ve dön.'],
brif: [['k', 'Fener Radarı adaların bütün girişini görüyor. Bu gece görmeyecek.'], ['g', 'Suya yakın uç. 450 metrenin altında kalırsan geç fark ederler.'], ['p', 'Islanmak yok ama. Bu kaskı yeni aldım.']],
bas: { x: -66500, z: -38000, y: 320, hdg: 12, kt: 460, alt: 250 }, merkez: 'fener', rota: [[-66500, -38000], [-63000, -50000], [-62000, -58000]],
kal: [{ k: 'alcak', m: 450, sn: 12, son: 0, opt: true, txt: 'İlk hedefe kadar 450 m altında kal', kisa: 'Görünmeden yaklaştın', kacti: 'Seni gördüler. Artık sessiz olmaya gerek yok.' }],
kur(c) { const q = c.savunma('sam', 'fener', [['sam_u', 200, 900], ['sam_k', 120, 1300], ['sam_k', 300, 1200]]); for (const e of q) e.sus = true; c.savunma('aaa', 'fener', [['aaa', 170, 1500], ['aaa', 250, 1500]]); const a = c.kara(...P('fener')); c.yer('radar', 'ewr', a[0], a[1], { ad: 'Fener Radarı', hp: 1.6 }); const b = c.kara(...c.git('fener', 60, 450)); c.yer('radar', 'komuta', b[0], b[1], { ad: 'Radar merkezi' }); },
faz: [
{ ad: 'Suyun üstünde', muzik: 'devriye', kur(c) { const a = c.deniz(...c.git('fener', 190, 8500)), b = c.deniz(...c.git('fener', 205, 7000)); for (const p of [a, b]) { const e = c.yer('bot', 'gemi_k', p[0], p[1], { ad: 'Nöbetçi gemi', hdg: 90, hp: .35 }); e.sus = c.zor === 'kolay'; } }, hed: [{ k: 'vur', grp: 'bot', txt: 'Nöbetçi gemileri batır' }], soz: [[1.5, 'g', 'İki nöbetçi gemi var. Onlar haber vermeden batır.'], [9, 'p', 'Bu kadar alçaktan balıkları sayabiliyorum.']], ipucu: 'Alçakta kal, gemilere doğru uç', sirada: 'Sırada: füze bataryaları' },
{ ad: 'Füze bataryaları', muzik: 'savas', kur(c) { for (const e of G('sam')) e.sus = false; }, hed: [{ k: 'vur', grp: 'sam', txt: 'Füze bataryalarını yok et' }, { k: 'vur', grp: 'aaa', opt: true, txt: 'Uçaksavarları sustur' }], soz: [[.5, 'g', 'Bataryalar uyandı! Radar avcısı füzeler tam onlara göre.'], [7, 'k', 'Önce uzun menzilli bataryayı vur, sonra kısa menzillileri.']], sirada: 'Sırada: Fener Radarı' },
{ ad: 'Işığı kapat', hed: [{ k: 'vur', grp: 'radar', txt: 'Fener Radarı\'nı ve merkezi yok et' }], soz: [[.5, 'k', 'Yol açık. Şimdi asıl hedef: Fener.']], sirada: 'Sırada: gelen jetler' },
{ ad: 'Öfkeli komşular', kur(c) { c.grup('jet', ['f16', 'mig29'], 3, { at: c.git('fener', 330, 15000), y: 2600, skill: c.zor === 'zor' ? .24 : .35 }); }, hed: [{ k: 'vur', grp: 'jet', txt: 'Gelen jetleri düşür' }], soz: [[1, 'g', 'Martı Adası\'ndan jetler kalktı, buraya geliyorlar.'], [6, 'p', 'Işıklarını söndürdük, kızmışlar.']], sonSoz: [['g', 'Adaların kuzeyi kör. Müttefikler bize F-35 gönderiyor, hak ettin.']] }
], son: [['k', 'Müttefiklerimiz F-35 anahtarını masama bıraktı. Hangarda seni bekliyor.']] },
{ id: 'g04', bolum: 0, ad: 'Kartal Boğazı', alt: 'İkmal konvoyu köprünün altından geçiyor. Geçemesin.', tod: 'aksam', wx: 'acik', yuk: YK.deniz, zor: 2, sure: '6-8 dk', para: 6500, xp: 800, yer: 'bogaz', kanat: ['p', 'm'], jet: ['f35', 'kaan'], neden: 'Gemisavar füzeler uzaktan, güdümlü bombalar köprüye.', dusman: [['mig29', 2], ['gemi_f', 1], ['gemi_k', 2], ['su57', 1]], ipuc: ['Gemisavar füzeyi 10 km\'den bırakabilirsin.', 'Köprü için güdümlü bomba seç.'],
brif: [['k', 'Orvan\'ın cephanesi boğazdan gemiyle geçiyor. Önce gemiler, sonra köprü.'], ['m', 'Gemi vurmak! Yaşasın! Yani, anlaşıldı komutanım.'], ['g', 'Bir şey daha var: telsizde yeni bir ses duyuyoruz. Kendine Kuzgun diyor.'], ['p', 'Karga gibi mi, kuzgun gibi mi? Arada fark var.']],
bas: { x: -76000, z: -67000, y: 2200, hdg: 335, kt: 440 }, merkez: 'bogaz', rota: [[-76000, -67000], [-84000, -86000]],
kur(c) { const q = P('bogaz'); c.yer('kopru', 'kopru', q[0], q[1], { ad: 'Kartal Boğazı Köprüsü', hp: .8, hdg: GEO.bogaz ? GEO.bogaz.hdg : 90 }); if (GEO.bogaz) G('kopru')[0].y = 0; const d = c.savunma('kiyi', 'bogaz', [['sam_k', 60, 1500], ['aaa', 290, 1300]]); },
kal: [{ k: 'sure', sn: 480, opt: true, txt: '8 dakikada bitir', kisa: 'Yıldırım baskın' }],
faz: [
{ ad: 'Boğazın bekçileri', muzik: 'savas', kur(c) { c.grup('cap', 'mig29', 2, { at: c.on(0, 13000), y: 2800, skill: .35 }); }, hed: [{ k: 'vur', grp: 'cap', txt: 'Koruma jetlerini düşür' }], soz: [[1.5, 'g', 'İki MiG-29, tam karşından geliyor.'], [7, 'm', 'Üçümüz varız, onlar iki. Matematiği severim!']], sirada: 'Sırada: gemi konvoyu' },
{ ad: 'Konvoy', kur(c) { const q = P('bogaz'); [['gemi_f', 'Fırkateyn', .55], ['gemi_c', 'Cephane gemisi', .5], ['gemi_k', 'Korvet', .6]].forEach((t, i) => { const p = c.deniz(q[0] + 3500 + i * 900, q[1] + 6500 + i * 1100, 450), e = c.yer('konvoy', t[0], p[0], p[1], { ad: t[1], hp: t[2], hdg: 330 }); }); }, hed: [{ k: 'vur', grp: 'konvoy', txt: 'Gemi konvoyunu batır' }], soz: [[1, 'k', 'Konvoy göründü. Gemisavar füzeler serbest.'], [8, 'p', 'Şunun üstünde yanıcı madde yazıyor. Ne nazik.']], sirada: 'Sırada: köprü' },
{ ad: 'Köprü', hed: [{ k: 'vur', grp: 'kopru', txt: 'Köprüyü yık' }], soz: [[1, 'g', 'Köprüde sivil yok, trafik saatler önce kesildi. Saldırı serbest.']], ipucu: (c, I) => I.d > 9000 ? 'Köprü ' + yon(I.brg) + ', ' + km(I.d) + '. Güdümlü bomba seç: ' + tus('silah') : '', sirada: 'Sırada: telsizdeki yeni ses' },
{ ad: 'Kuzgun', muzik: 'boss', kur(c) { const e = c.jet('su57', { at: c.on(25, 9000), y: W.me.y + 1200, skill: .7, grp: 'kuzgun', ad: 'Kuzgun', as: true, hp: 4 }); e.hpMin = .3; e.liv = 'kuzgun'; e.sozlu = 1; S.d.kz = 0; }, hed: [{ k: 'ozel', grp: 'kuzgun', txt: 'Kuzgun\'la çarpış, hayatta kal', f(c, o) { const e = G('kuzgun')[0]; o.e = e; o.max = 0; o.p = clamp(Math.max(S.ft / 75, (1 - e.hp) / .55), 0, 1); if (S.ft > 34 && (!e.alive || e.hp < .55) || S.ft > 75) return true; } }], soz: [[1, 'g', 'Yeni bir temas, çok hızlı! Bu bir Su-57!'], [5, 'u', 'Demek Şafak dedikleri sensin. Görelim bakalım.'], [16, 'm', 'Bana döndü! Peşimde! Kurtula...'], [18, 'm', 'Vuruldum! Atlıyorum!', 4], [22, 'g', 'Meltem\'in paraşütü açıldı! Adaların üstüne iniyor!'], [30, 'p', 'Seni karga bozuntusu! Bunu ödeyeceksin!']],
her(c, t) { const u = G('kuzgun')[0]; if (t < 34 && u && u.alive && u.hp < .5) u.hp = .5; /* the first meeting is a scene, one lucky missile must not end it */ if (t > 18 && !S.d.mel) { S.d.mel = 1; const k = S.kanat.find(e => e.kisi === 'm'); if (k && k.alive) { k.sayildi = 1; boom('hava', k.x, k.y, k.z, 20); BUS.emit('eject', k); W.del(k); } } }, bit(c) { const e = G('kuzgun')[0]; if (e && e.alive) kacsin(e, 'u', 'Bugünlük bu kadar. Yakıtım senden kıymetli. Dağlarda görüşürüz.'); else c.soz('u', 'Güzel atış Şafak. Atlıyorum. Ama başka jetim de var.'); } }
], son: [['k', 'Boğaz kapandı ama Meltem orada. Onu bırakmayız. Yarın ilk iş.']] },
{ id: 'g05', bolum: 0, ad: 'Pelikan', alt: 'Meltem adada bekliyor. Kurtarma helikopterini koru.', tod: 'safak', wx: 'acik', yuk: YK.karma, zor: 2, sure: '6-8 dk', para: 6500, xp: 850, yer: 'orvan0', kanat: ['p', 'z'], jet: ['f35', 'kaan', 'f16'], neden: 'Hem hava hem yer hedefi var. Karma yük en iyisi.', dusman: [['mig29', 4], ['arac', 4], ['heli', 2]], ipuc: ['Helikopterden uzaklaşma.', 'Kamyonlar için küçük güdümlü mühimmat yeter.'], atlamaz: true,
brif: [['k', 'Meltem adanın güney kıyısında saklanıyor. Pelikan onu alacak.'], ['h', 'Burası Pelikan. Yavaşım, şişmanım ve silahım yok. Bana iyi bakın.'], ['g', 'Yeni kanat arkadaşın Kızıl: insansız jet. Kahve içmez, şikâyet etmez.'], ['z', 'Düzeltme: kahve kavramı incelenmektedir.']],
bas: { x: -100500, z: -71000, y: 1500, hdg: 350, kt: 400 }, merkez: 'orvan0', rota: [[-101000, -76000], [-99000, -89000]],
kur(c) { const lz = c.kara(-99500, -89500); S.d.lz = lz; const e = c.hava('heli', { at: [-100500, -80500], y: 400, hdg: 0, tr: 0, grp: 'pelikan', ad: 'Pelikan', hp: 5, kisi: 'h' }); c.ray(e, [[lz[0], lz[1] + 200]], 52, { agl: 130, don: 14, son(q) { q.vardi = true; q.ray.v = 0; q.ray.dur = 1; } }); },
kal: [{ k: 'koru', grp: 'pelikan', min: 1, txt: 'Pelikan\'ı koru', neden: 'Pelikan düştü. Ekip atladı ama görev bitti.' }, { k: 'ozel', opt: true, txt: 'Pelikan yarıdan fazla sağlam kalsın', kisa: 'Pelikan çiziksiz', f() { const e = G('pelikan')[0]; if (e && e.hp < .5) return false; } }],
faz: [
{ ad: 'Adaya doğru', muzik: 'savas', kur(c) { const h = G('pelikan')[0]; c.grup('d1', 'mig29', 2, { at: cv(h.x, h.z, 60, 12000), y: 1800, skill: .3 }); for (let i = 0; i < 3; i++) { const e = c.hava('iha', { at: cv(h.x, h.z, 320 + i * 20, 9000), y: 700, hdg: 150, grp: 'd1', v: 60 }); c.ray(e, [[h.x, h.z - 3000, 300]], 60, { her: 1 }); e.av = 'pelikan'; } }, her(c) { avla(c, 'd1', 'pelikan', 60); }, hed: [{ k: 'vur', grp: 'd1', txt: 'Pelikan\'a saldıranları düşür' }, { k: 'vardi', grp: 'pelikan', txt: 'Pelikan iniş yerine varsın', isK: 'koru' }], gec: birlikte('pelikan', 'd1', 'Pelikan ile ilerle'), soz: [[1.5, 'h', 'Pelikan yolda. Solumda, sağımda, her yerimde olun lütfen.'], [7, 'g', 'İki jet ve insansız araçlar geliyor. Pelikan\'a yaklaşmasınlar.'], [20, 'm', 'Burası Meltem! Bir ağacın altındayım! Bir de keçi var!']], ipucu: 'Pelikan\'ın yanında kal, yaklaşan düşmanı düşür', sirada: 'Sırada: Meltem\'i almak' },
{ ad: 'Meltem\'i al', kur(c) { const lz = S.d.lz; for (let i = 0; i < 4; i++) { const a = c.kara(...cv(lz[0], lz[1], 20 + i * 12, 3600 + i * 260)), e = c.yer('kamyon', i === 0 ? 'zpt' : 'arac', a[0], a[1], { ad: i === 0 ? 'Zırhlı araç' : 'Kamyon' }); c.ray(e, [[lz[0] + i * 50, lz[1] + 60]], 11, { yer: true, don: 40, son(q) { C.vur(G('pelikan')[0], 90, q, 'top'); } }); } }, hed: [{ k: 'vur', grp: 'kamyon', txt: 'Yaklaşan araçları durdur' }, { k: 'kal', sn: 40, txt: 'Meltem binene kadar dayan' }], soz: [[1, 'h', 'İndik! Meltem koşuyor! Keçi de koşuyor!'], [6, 'g', 'Araçlar iniş yerine geliyor, dört tane. Onları durdur.'], [26, 'm', 'Bindim! Keçi gelmedi. Biraz kırgınım.']], ipucu: '', sirada: 'Sırada: eve dönüş' },
{ ad: 'Eve dönüş', kur(c) { const e = G('pelikan')[0]; e.vardi = false; c.ray(e, [[e.x - 800, e.z + 4000], [e.x - 1000, e.z + 8500]], 60, { agl: 140, don: 14, son(q) { q.vardi = true; } }); c.grup('d2', ['mig29', 'f16'], 3, { at: cv(e.x, e.z, 45, 13000), y: 2200, skill: .35 }); }, her(c) { avla(c, 'd2', 'pelikan', 0); }, hed: [{ k: 'vur', grp: 'd2', txt: 'Peşindeki jetleri düşür' }, { k: 'vardi', grp: 'pelikan', txt: 'Pelikan güvenli denize çıksın' }], gec: birlikte('pelikan', 'd2', 'Pelikan ile ilerle'), soz: [[1, 'h', 'Kalktık! Bütün koltuklar dolu, gidiyoruz!'], [5, 'g', 'Son bir grup jet, Pelikan\'ın peşinde.'], [15, 'z', 'Pelikan\'ın hayatta kalma olasılığı artıyor. Bu güzel bir sayı.']], sonSoz: [['h', 'Pelikan açık denizde. Meltem uyudu bile. Teşekkürler Şafak.']] }
], son: [['m', 'Herkese borçlandım! Sana iki tatlı, Kızıl\'a bir pil!']] },
{ id: 'g06', bolum: 0, ad: 'Mercan Fırtınası', alt: 'Orvan donanması limanda. Bugün son günü.', tod: 'gunduz', wx: 'firtina', yuk: YK.deniz, zor: 3, sure: '7-9 dk', para: 9000, xp: 1200, yer: 'mercan', kanat: ['p', 'm', 'z'], jet: ['f35', 'kaan'], neden: 'Liman dolu gemi ve depo. Gemisavar ve güdümlü bomba al.', dusman: [['f35', 2], ['gemi_f', 2], ['denizalti', 1], ['depo', 3]], ipuc: ['Önce hava savunmasını sustur.', 'Silahın biterse ikmal halkası çıkar, korkma.'],
brif: [['k', 'Orvan donanması Mercan Üssü\'nde toplandı. Fırtına bizi saklayacak.'], ['g', 'Limanda iki fırkateyn, bir denizaltı ve depolar var. Şehir uzakta, sivil yok.'], ['m', 'Geri döndüm! Ve bu sefer keçisiz!'], ['p', 'Hoş geldin. Yokluğunda ortalık sessizdi. Özlemişim, kimseye söyleme.']],
bas: { x: -95000, z: -52000, y: 2000, hdg: 8, kt: 440 }, merkez: 'mercan', rota: [[-95000, -52000], [-92000, -72000]],
kur(c) { const q = P('mercan'); const s = [['gemi_f', 'Fırkateyn Dalga', 200, 1900, .6], ['gemi_f', 'Fırkateyn Köpük', 235, 2300, .6], ['denizalti', 'Denizaltı', 180, 1500, .7]]; for (const [t, ad, b, d, hp] of s) { const p = c.deniz(...cv(q[0], q[1], b, d), 180); const e = c.yer('gemi', t, p[0], p[1], { ad, hp, hdg: 70 }); e.sus = true; } c.savunma('hs', 'mercan', [['sam_k', 80, 1300], ['aaa', 20, 1100], ['aaa', 310, 1300]]); for (const [t, ad, b, d] of [['cephane', 'Torpido deposu', 45, 500], ['petrol_tank', 'Yakıt deposu', 350, 700], ['hangar', 'Bakım hangarı', 100, 650]]) { const a = c.kara(...cv(q[0], q[1], b, d)); c.yer('depo', t, a[0], a[1], { ad, hp: .8 }); } },
kal: [{ k: 'temiz', opt: true, txt: 'Sivil bölgeyi vurma', kisa: 'Temiz baskın' }, { k: 'topla', kac: 1, opt: true, txt: 'Topla bir düşman düşür' }],
faz: [
{ ad: 'Bulutların içinden', muzik: 'savas', kur(c) { c.grup('cap', 'f35', 2, { at: c.on(5, 13500), y: 2600, skill: .38 }); }, hed: [{ k: 'vur', grp: 'cap', txt: 'Nöbetçi F-35\'leri düşür' }], soz: [[1.5, 'g', 'İki F-35, radarda zor görünüyorlar. Gözünü dört aç.'], [8, 'z', 'Yıldırım çarpma olasılığı: düşük. Yine de not aldım.']], sirada: 'Sırada: limandaki gemiler' },
{ ad: 'Donanma', kur(c) { for (const e of G('gemi')) e.sus = false; }, hed: [{ k: 'vur', grp: 'gemi', txt: 'Limandaki savaş gemilerini batır' }, { k: 'vur', grp: 'hs', opt: true, txt: 'Liman savunmasını sustur' }], soz: [[1, 'k', 'Gemiler demirli. Şimdi ya da hiç.'], [8, 'p', 'Hedef o kadar büyük ki ıskalarsan ben utanırım.']], sirada: 'Sırada: depolar' },
{ ad: 'Depolar', hed: [{ k: 'vur', grp: 'depo', txt: 'Depoları yok et' }], soz: [[1, 'g', 'Gemiler bitti. Depolar da giderse bu üs bir daha açılmaz.']], sirada: 'Sırada: son direniş' },
{ ad: 'Orvan\'ın son kozu', kur(c) { c.grup('son', ['mig29', 'f16', 'f35'], 4, { at: c.git('mercan', 20, 15000), y: 3000, skill: c.zor === 'zor' ? .3 : .4 }); }, hed: [{ k: 'vur', grp: 'son', txt: 'Son jetleri düşür' }], soz: [[1, 'g', 'Martı Adası elinde ne varsa gönderiyor!'], [6, 'm', 'Hepsi buysa bu iş bitti demektir!']], sonSoz: [['d', 'Burası Orvan komutası. Ateşi kesiyoruz. Tekrar ediyorum, ateşi kesiyoruz.'], ['k', 'Orvan Adaları teslim oldu. Demir Pakt\'ın ilk halkası kırıldı!']] }
], son: [['g', 'Adalarda bulunan belgelerde bir isim geçiyor: Gökkıran. Kuzeyde, Karanya\'da yapılıyor.']] }
];
function avla(c, grp, av, v) { const t = G(av).find(e => e.alive); if (!t) return; for (const e of G(grp)) { if (!e.alive) continue; if (e.ray && v) { e.ray.p[0] = [t.x, t.z, t.y]; e.ray.i = 0; if (dist(e, t) < 60) { boom('yer', e.x, e.y, e.z, 16); C.vur(t, 60, e, 'patlama'); e.sayildi = 1; W.del(e); } } else if (e.ai && !e.avT) { e.avT = 1; if (e.kod.endsWith('0')) emir(e, 'saldir', t); } } }
const VP = i => YER.vadi.pts[i], KP = i => YER.kanyon.pts[i], ara = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
GOREV.push(
{ id: 'g07', bolum: 1, ad: 'Buz Gözü', alt: 'Silah değil kamera konuşacak. Karanya\'yı fotoğrafla.', tod: 'gunduz', wx: 'parcali', yuk: YK.karma, zor: 2, sure: '5-7 dk', para: 7000, xp: 900, yer: 'gokdelen', kanat: ['p', 'm'], jet: ['f35', 'kaan'], neden: 'Hızlı ve zor görünen bir jet seç.', dusman: [['sam_u', 1], ['su35', 2], ['mig29', 2]], ipuc: ['Kamera kendiliğinden çeker: burnunu hedefe dön ve 5 km\'ye yaklaş.', 'Fotoğraf bitince hemen uzaklaş.'],
brif: [['k', 'Orvan bitti, Pakt bitmedi. Belgelerde bir silah adı var: Gökkıran.'], ['g', 'Üç yerin fotoğrafı lazım. Hedefe 5 kilometreye yaklaş ve burnunu çevir, kamera kendi çeker.'], ['m', 'Ben gülümseyeyim mi?'], ['y', 'Karayel. Dağlarda görüşürüz.']],
bas: { x: 17500, z: -10400, y: 2500, hdg: 32, kt: 460 }, merkez: 'gokdelen', rota: [[16000, -8000], [24000, -20000], [30000, -30000], [44000, -36000]],
kur(c) { const a = c.kara(24000, -20500), b = c.kara(...P('gokdelen')), d = c.kara(43000, -36500); const f = (g, t, p, ad, sus) => { const e = c.yer(g, t, p[0], p[1], { ad, hp: 1.4 }); e.sus = sus; return e; }; f('f1', 'komuta_arac', a, 'Hareketli karargâh', true); f('f1k', 'kamyon', [a[0] + 70, a[1] + 20], 'Kamyon', true); f('f2', 'sam_u', b, 'Gökçe Füze Üssü', true); f('f2k', 'radar', c.kara(b[0] + 500, b[1] - 300), 'Üs radarı', true); f('f3', 'cephane', d, 'Gizli depo', true); f('f3k', 'hangar', c.kara(d[0] + 260, d[1] + 200), 'Depo hangarı', true); },
kal: [{ k: 'ozel', opt: true, txt: 'Fotoğraflar bitmeden ateş etme', kisa: 'Hayalet gibi', f(c, o) { if (S.faz >= 3) return true; if (S.ist.atis > 0 && S.faz < 2) return false; } }, { k: 'sure', sn: 420, opt: true, txt: '7 dakikada bitir', kisa: 'Hızlı keşif' }],
faz: [
{ ad: 'İlk kare', muzik: 'devriye', hed: [{ k: 'foto', grp: 'f1', txt: 'Hareketli karargâhı fotoğrafla' }], soz: [[1.5, 'g', 'Hepsi uykuda. Sessizce yaklaş, burnunu hedefe çevir.'], [9, 'm', 'Burası çok soğuk! Kalorifer hangi düğmeydi?']], ipucu: (c, I) => I.d > 5200 ? 'Hedefe uç: ' + yon(I.brg) + ', ' + km(I.d) + '. Ateş etme' : 'Burnunu hedefte tut, kamera çekiyor', sirada: 'Sırada: Gökçe Füze Üssü' },
{ ad: 'Ayının ini', hed: [{ k: 'foto', grp: 'f2', txt: 'Gökçe Füze Üssü\'nü fotoğrafla' }], soz: [[1, 'g', 'Güzel kare. Sıradaki Gökçe Füze Üssü. Radarları kapalı, uyandırma.'], [9, 'p', 'Ayı ininde fotoğraf çekiyoruz. Harika fikir.']], ipucu: (c, I) => I.d > 5200 ? 'Füze üssüne uç: ' + yon(I.brg) + ', ' + km(I.d) : 'Burnunu üsse çevir, kamera çekiyor', sirada: 'Sırada: gizli depo', bit(c) { for (const g of ['f2', 'f2k']) for (const e of G(g)) e.sus = c.zor === 'kolay'; } },
{ ad: 'Fark edildik', muzik: 'savas', kur(c) { c.grup('av', 'su35', 2, { at: c.git('gokdelen', 60, 14000), y: 4200, skill: .4 }); }, hed: [{ k: 'vur', grp: 'av', txt: 'Peşindeki Su-35\'leri düşür' }], soz: [[.5, 'g', 'Bizi gördüler! İki Su-35 kalktı!'], [6, 'p', 'Flaşı kapatmayı unutan kimdi?']], sirada: 'Sırada: son fotoğraf' },
{ ad: 'Son kare', kur(c) { c.sonra(12, () => c.grup('av2', 'mig29', 2, { at: c.git([43000, -36500], 40, 12000), y: 3200, skill: c.zor === 'zor' ? .28 : .4 })); }, hed: [{ k: 'foto', grp: 'f3', txt: 'Gizli depoyu fotoğrafla' }, { k: 'ozel', txt: 'Gelen MiG-29\'ları düşür', f(c, o) { const l = G('av2'); o.e = enYakin(l); o.max = l.length; o.n = l.filter(e => !e.alive).length; return l.length && o.n === o.max ? true : undefined; } }], soz: [[1, 'g', 'Son yer: ağaçların altındaki depo.'], [14, 'g', 'İki MiG-29 daha geliyor. Fotoğrafı çek, sonra onlarla ilgilen.']], ipucu: (c, I) => I.e && I.e.k !== 'jet' ? I.d > 5200 ? 'Gizli depoya uç: ' + yon(I.brg) + ', ' + km(I.d) : 'Burnunu depoya çevir, kamera çekiyor' : '', sirada: 'Sırada: dağların arasından eve' },
{ ad: 'Kar tozu', kur(c) { const m = W.me, a = [m.x, m.z], h = brgOf(m.x, m.z, 16000, -8000), b = cv(a[0], a[1], h - 14, 6000), d = cv(b[0], b[1], h + 16, 6000), e = cv(d[0], d[1], h - 8, 4500), s = cv(a[0], a[1], h, 2600); c.halkalar('kac', [s, b, d, e], 2400, 380); c.sonra(9, () => c.savunma('pusu', d, [['aaa', 80, 700], ['aaa', 260, 900]])); }, hed: [{ k: 'kapi', grp: 'kac', txt: 'Dağların arasından geçerek kaybol' }], soz: [[.8, 'g', 'Kuzeyde yeni radarlar uyanıyor. Dağların arasına gir, seni göremesinler.'], [9, 'y', 'Kar tozuna karış. Ben üstündeyim.'], [22, 'm', 'Bu manzarayı da çekseydik keşke!']], ipucu: () => S.ft < 10 ? 'Alçaktan, halkaların içinden geçerek uzaklaş' : '', sonSoz: [['g', 'Fotoğraflar geldi. Burada dev bir namlunun parçaları var. Gökkıran gerçek.']] }
], son: [['k', 'Parçalar Kuzgun Vadisi\'nden geçiyor. O vadiye gireceğiz.']] },
{ id: 'g08', bolum: 1, ad: 'Kuzgun Vadisi', alt: 'Dağların arasında, radarın altında.', tod: 'gunduz', wx: 'acik', yuk: YK.sead, zor: 3, sure: '6-8 dk', para: 8000, xp: 1000, yer: 'vadi', kanat: ['y'], jet: ['f16', 'kaan'], neden: 'Dar vadide çevik jet rahat eder. Radar avcısı al.', dusman: [['radar', 2], ['sam_k', 3], ['sam_u', 1], ['heli', 2], ['su35', 2]], ipuc: ['Vadide gazı biraz kıs, dönüşler kolaylaşır.', 'Halka kaçarsa üzülme, sıradaki seni bekler.'],
brif: [['k', 'Karanya\'nın hava savunması dağların tepesinde. Vadinin dibi kör nokta.'], ['g', 'Halkalar güvenli yolu gösterir. İçinden geçtikçe hedefe varırsın.'], ['y', 'Ben bu dağlarda büyüdüm. Beni izle, konuşma.'], ['g', 'Karayel\'den duyduğum en uzun cümle buydu.']],
bas: () => { const a = VP(0), b = VP(1), h = brgOf(a[0], a[1], b[0], b[1]), q = cv(a[0], a[1], h + 180, 3500); return { x: q[0], z: q[1], y: gy(a[0], a[1]) + 700, hdg: h, kt: 400, alt: 420 }; }, merkez: 'vadi', rota: YER.vadi.pts.slice(0, 4),
kur(c) { const a = ara(VP(1), VP(2), .1), b = ara(VP(2), VP(3), .15); const q = c.savunma('ilk', a, [['radar', 40, 500], ['sam_k', 200, 700], ['aaa', 120, 500]]); const r = c.savunma('son', b, [['sam_u', 45, 700], ['sam_k', 300, 800], ['ewr', 90, 350], ['aaa', 200, 600]]); for (const e of [...q, ...r]) e.sus = true; for (const e of r) if (e.type === 'ewr' || e.type === 'radar') e.ad = 'Vadi radarı'; },
kal: [{ k: 'ozel', opt: true, txt: 'Halkaların en az yarısından geç', kisa: 'Vadi ustası', f(c, o) { o.n = S.ist.halka; o.max = 6; if (S.ist.halka >= 6) return true; } }, { k: 'ciziksiz', hp: .5, opt: true, txt: 'Zırhın yarının altına inmesin', kisa: 'Dağ gibi sağlam' }],
faz: [
{ ad: 'Vadiye giriş', muzik: 'devriye', kur(c) { c.halkalar('h1', [VP(0), ara(VP(0), VP(1), .85)], 3000, 330); const u = ara(VP(0), VP(1), .98); for (let i = 0; i < 2; i++) { const p = ara(VP(0), VP(1), .52 + i * .03), e = c.hava('heli', { at: cv(p[0], p[1], 90, i * 240 - 120), y: 600, hdg: brgOf(p[0], p[1], u[0], u[1]), grp: 'nobet', ad: 'Vadi nöbetçisi', hp: .6 }); c.ray(e, [[u[0] + i * 200, u[1]]], 58, { agl: 260, don: 14 }); } }, hed: [{ k: 'kapi', grp: 'h1', txt: 'Halkaları izleyerek vadiye gir' }, { k: 'vur', grp: 'nobet', opt: true, txt: 'Vadideki helikopterleri düşür' }], soz: [[1.5, 'y', 'Alçal. Halkaları izle.'], [12, 'g', 'Buradan seni zor görüyorum. Onlar da öyle.'], [22, 'g', 'Vadinin içinde iki nöbetçi helikopter var. Haber vermeden düşür.']], ipucu: '', sirada: 'Sırada: ilk radar' },
{ ad: 'İlk radar', muzik: 'savas', kur(c) { for (const e of G('ilk')) e.sus = false; }, hed: [{ k: 'vur', grp: 'ilk', txt: 'Vadi girişindeki savunmayı yok et' }], soz: [[.5, 'y', 'Radar ileride. Bitir.'], [8, 'g', 'Radarı vurursan füzeler de kör olur.']], sirada: 'Sırada: vadinin derinleri' },
{ ad: 'Derin vadi', kur(c) { c.halkalar('h2', [ara(VP(1), VP(2), .2), ara(VP(1), VP(2), .95)], 3000, 330); const u = ara(VP(1), VP(2), .15); for (let i = 0; i < 3; i++) { const p = ara(VP(1), VP(2), .5 + i * .06), e = c.hava('iha', { at: p, y: 700, hdg: brgOf(p[0], p[1], u[0], u[1]), grp: 'goz2', ad: 'Vadi İHA\'sı', hp: .6 }); c.ray(e, [[u[0], u[1]]], 50, { agl: 330 + i * 30, don: 14 }); } }, hed: [{ k: 'kapi', grp: 'h2', txt: 'Vadinin derinlerine uç' }, { k: 'vur', grp: 'goz2', opt: true, txt: 'Karşıdan gelen İHA\'ları vur' }], soz: [[1, 'y', 'Şimdi dar yer. Gazı kıs.'], [7, 'g', 'Karşıdan üç küçük İHA geliyor. Topla bile düşer.'], [14, 'y', 'Çocukken burada uçurtma uçururduk.'], [19, 'g', 'Karayel, bugün çok konuştun. İyi misin?']], sirada: 'Sırada: füze yuvası' },
{ ad: 'Füze yuvası', kur(c) { for (const e of G('son')) e.sus = false; }, hed: [{ k: 'vur', grp: 'son', txt: 'Füze yuvasını yok et' }], soz: [[.5, 'g', 'Ana batarya burada. Hepsini sustur.']], sirada: 'Sırada: dağ devriyesi' },
{ ad: 'Dağ devriyesi', kur(c) { c.grup('dev', 'su35', 2, { at: c.on(10, 13000), y: Math.max(3800, W.me.y + 800), skill: .45 }); }, hed: [{ k: 'vur', grp: 'dev', txt: 'Su-35 devriyesini düşür' }], soz: [[1, 'g', 'İki Su-35 tepeden iniyor!'], [6, 'y', 'Yüksel. Dağda dövüşülmez.']], sonSoz: [['u', 'Vadime benden izinsiz girmişsin Şafak. Cesurca. Bir dahaki sefere evde olacağım.']] }
], son: [['y', 'İyi uçtun.'], ['g', 'Bunu çerçeveletip duvara asacağım.']] },
{ id: 'g09', bolum: 1, ad: 'Ağır Yolcular', alt: 'Kervan Gökçe Üssü\'nü bombalayacak. Sen onları yaşat.', tod: 'gunduz', wx: 'parcali', yuk: YK.karma, zor: 3, sure: '5-7 dk', para: 8500, xp: 1050, yer: 'gokdelen', kanat: ['p', 'm'], jet: ['f35', 'kaan'], neden: 'Çok düşman jeti ve bir batarya. Karma yük.', dusman: [['mig29', 3], ['su35', 3], ['sam_u', 1]], ipuc: ['Kervan\'dan çok uzaklaşma.', 'Önce Kervan\'a en yakın düşmana git.'], atlamaz: true,
brif: [['k', 'Üç ağır bombardıman uçağımız Gökçe Füze Üssü\'nü silecek. Yolda savunmasızlar.'], ['v', 'Burası Kervan. Üç uçağız, yavaş gideriz ama söz verince varırız.'], ['p', 'Çoban köpeği olmak hep hayalimdi.']],
bas: { x: 4000, z: 6500, y: 4600, hdg: 38, kt: 430 }, merkez: 'gokdelen', rota: [[4000, 6500], [30000, -30000]],
kur(c) { const h = brgOf(6000, 2000, 30000, -30000), g = P('gokdelen'); for (let i = 0; i < 3; i++) { const p = cv(...cv(6500, 1500, h + 90, (i - 1) * 380), h, i === 1 ? 300 : 0), e = c.hava('bomber', { at: p, y: 4200, hdg: h, tr: 0, grp: 'kervan', ad: 'Kervan ' + (i + 1), hp: 2.2, v: 175, kisi: 'v', fl: 20 }), t = cv(g[0], g[1], h + 90, (i - 1) * 380); c.ray(e, [[t[0], t[1], 4200]], 175, { don: 3, son(q) { q.vardi = true; const d = cv(q.x, q.z, 200, 30000); q.ray.p = [[d[0], d[1], 4600]]; q.ray.i = 0; } }); } c.savunma('us', 'gokdelen', [['radar', 20, 300], ['depo', 100, 420], ['hangar', 200, 380], ['komuta', 300, 350]]); const s = cv(g[0], g[1], h + 180, 9500), a = c.kara(s[0], s[1]); const e = c.yer('sam', 'sam_u', a[0], a[1], { ad: 'Yol üstü batarya' }); e.sus = true; },
kal: [{ k: 'koru', grp: 'kervan', min: 1, uyar: 1, txt: 'Kervan\'ı koru (en az 1 uçak)', neden: 'Kervan\'ı kaybettik. Görev iptal.' }, { k: 'koru', grp: 'kervan', min: 3, opt: true, txt: 'Üç uçağın üçü de dönsün', kisa: 'Kervan eksiksiz', kacti: 'Bir Kervan uçağı düştü. Mürettebat atladı. Kalanlar sana emanet.' }],
faz: [
{ ad: 'Yol açık mı?', muzik: 'savas', kur(c) { c.grup('w1', 'mig29', 3, { at: c.on(-35, 11500), y: 4800, skill: .38 }); }, her(c) { avla(c, 'w1', 'kervan', 0); }, hed: [{ k: 'vur', grp: 'w1', txt: 'Kervan\'a gelen MiG-29\'ları düşür' }], soz: [[1.5, 'v', 'Kervan yolda. Pencereden sizi görüyoruz, güzel manzara.'], [7, 'g', 'Soldan üç MiG-29. Kervan\'a gidiyorlar.']], sirada: 'Sırada: yol üstündeki batarya' },
{ ad: 'Yoldaki diken', kur(c) { for (const e of G('sam')) e.sus = c.zor === 'kolay'; }, hed: [{ k: 'vur', grp: 'sam', txt: 'Yol üstündeki bataryayı yok et' }], soz: [[.5, 'g', 'Kervan\'ın yolunda uzun menzilli bir batarya var. Onlar varmadan vur.'], [8, 'v', 'O şey yerinde durursa biz durmayız, bilesin.']], sirada: 'Sırada: ikinci dalga' },
{ ad: 'İkinci dalga', kur(c) { c.grup('w2', 'su35', 3, { at: c.git('gokdelen', 30, 13000), y: 5200, skill: .42 }); }, her(c) { avla(c, 'w2', 'kervan', 0); }, hed: [{ k: 'vur', grp: 'w2', txt: 'Su-35\'leri Kervan\'dan uzak tut' }, { k: 'vardi', grp: 'kervan', txt: 'Kervan hedefe varsın' }], gec: birlikte('kervan', 'w2', 'Kervan ile ilerle'), soz: [[1, 'g', 'Üç Su-35 daha! Bunlar daha iyi uçuyor.'], [7, 'v', 'Hedefi görüyoruz. Az kaldı, tutun!']], bit(c) { for (const e of G('us').slice()) if (e.alive) { boom('agir', e.x, e.y + 5, e.z, 60); e.sayildi = 1; if (S.sessiz) W.del(e); else C.vur(e, 9999, null, 'bomba'); } }, sonSoz: [['v', 'Bombalar gitti! Gökçe Üssü artık yok!'], ['p', 'Çoban köpeği görevi tamamladı. Hav.']] }
], son: [['k', 'Üste sağlam bir Su-35 bulundu. Boyası sana kalmış.']] },
{ id: 'g10', bolum: 1, ad: 'Kara Gece', alt: 'Kuzey Komutanlığı gece ışık yakmaz. Bu gece yanacak.', tod: 'gece', wx: 'parcali', yuk: YK.yer, zor: 3, sure: '5-7 dk', para: 9500, xp: 1150, yer: 'komuta1', kanat: ['y', 'z'], jet: ['f35', 'kaan', 'su35'], neden: 'Gece ve derin savunma. Görünmez jet ve güdümlü bomba.', dusman: [['radar', 2], ['sam_k', 2], ['komuta', 1], ['su57', 2]], ipuc: ['Demirkent hemen batıda. Şehre ateş etme.', 'Gece hedefi işaretten bul, gözünü ekrandan ayırma.'],
brif: [['k', 'Karanya\'nın bütün emirleri tek binadan çıkıyor: Kuzey Komutanlığı.'], ['g', 'Batısında Demirkent var. Orada insanlar uyuyor, tek bir bomba bile düşmeyecek.'], ['z', 'Gece görüşü etkin. Karanlık bir insan sorunudur.'], ['y', 'Gece iyidir.']],
bas: { x: 120700, z: -70700, y: 1900, hdg: 316, kt: 440, alt: 500 }, merkez: 'komuta1', rota: [[120700, -70700], [112000, -78000]],
kur(c) { const s = c.savunma('goz', 'komuta1', [['radar', 90, 2600], ['jenerator', 60, 2100]]), h = c.savunma('hs', 'komuta1', [['sam_k', 120, 1700], ['sam_k', 20, 1800], ['aaa', 160, 1100], ['aaa', 70, 1000]]); for (const e of h) e.sus = true; const a = c.kara(...P('komuta1')); c.yer('merkez', 'komuta', a[0], a[1], { ad: 'Kuzey Komutanlığı', hp: 1.5 }); c.savunma('ek', 'komuta1', [['depo', 200, 420], ['hangar', 330, 460], ['yakit', 260, 520]]); },
kal: [{ k: 'temiz', opt: true, txt: 'Demirkent\'e zarar verme', kisa: 'Şehir uykusunda kaldı' }, { k: 'vur', grp: 'ek', opt: true, txt: 'Depo, hangar ve yakıtı da vur', kisa: 'Taş üstünde taş kalmadı' }],
faz: [
{ ad: 'Işıkları söndür', muzik: 'devriye', hed: [{ k: 'vur', grp: 'goz', txt: 'Radarı ve jeneratörü yok et' }], soz: [[1.5, 'g', 'Uyuyorlar. Önce radar ve jeneratör, sonra hepsi kör.'], [9, 'z', 'Bu noktadan görülen yıldız sayısı: 4.126.']], sirada: 'Sırada: hava savunması' },
{ ad: 'Uyandılar', muzik: 'savas', kur(c) { for (const e of G('hs')) e.sus = false; }, hed: [{ k: 'vur', grp: 'hs', txt: 'Hava savunmasını sustur' }], soz: [[.5, 'g', 'Uyandılar! Projektörler, uçaksavarlar, hepsi!'], [7, 'y', 'Düz uçma. Kır, vur, kır.']], sirada: 'Sırada: Kuzey Komutanlığı' },
{ ad: 'Merkez', hed: [{ k: 'vur', grp: 'merkez', txt: 'Kuzey Komutanlığı\'nı yok et' }], soz: [[.5, 'k', 'Şimdi asıl bina. Bütün emirler oradan çıkıyor.']], sirada: 'Sırada: gece avcıları' },
{ ad: 'Gece avcıları', muzik: 'boss', kur(c) { c.grup('gav', 'su57', 2, { at: c.on(-15, 13000), y: W.me.y + 1000, skill: .5 }); }, hed: [{ k: 'vur', grp: 'gav', txt: 'Su-57 gece avcılarını düşür' }], soz: [[1, 'g', 'İki Su-57! Ekranımda kayboluyorlar, dikkat!'], [8, 'z', 'Onlar gizli. Ben de. Durum adil.']], sonSoz: [['g', 'Kuzeyden emir çıkmıyor artık. Karanya birlikleri birbirine telsizle hava durumu soruyor.']] }
], son: [['k', 'Müttefikler gösteriyi izlemiş. Sana bir F-22 emanet ediyorlar. Çizme.']] },
{ id: 'g11', bolum: 1, ad: 'Dağın Kalbi', alt: 'Sığınak dağın içinde. Kapısı bir bomba boyu açık.', tod: 'gunduz', wx: 'parcali', yuk: YK.yer, zor: 4, sure: '5-8 dk', para: 11000, xp: 1300, yer: 'siginak', kanat: ['p', 'y'], jet: ['f35', 'kaan', 'su35'], neden: 'Sığınağı yalnızca güdümlü bomba deler. Bolca al.', dusman: [['sam_k', 2], ['aaa', 3], ['siginak', 1], ['su57', 2]], ipuc: ['Güdümlü bombayı 8 km\'den bırakıp dönebilirsin.', 'Top ve küçük bomba kapıya az işler.'],
brif: [['k', 'Gökkıran\'ın kalbi Kuzgun Sığınağı\'nda. Dağın içinde, kalın bir kapının arkasında.'], ['g', 'Kapıyı güdümlü bombayla dövmen gerek. Uzun namlulu her şey boşuna.'], ['p', 'Kapı çalmanın en gürültülü hâli.']],
bas: { x: 103500, z: -120500, y: 3400, hdg: 222, kt: 430, alt: 800 }, merkez: 'siginak', rota: [[103500, -120500], [96000, -112000]],
kur(c) { const h = c.savunma('hs', 'siginak', [['sam_k', 120, 1500], ['sam_k', 200, 1500], ['aaa', 90, 900], ['aaa', 180, 950], ['aaa', 250, 1000]]); const a = P('siginak'); c.yer('kapi', 'siginak', a[0], a[1], { ad: 'Kuzgun Sığınağı', hp: 1.25 }); },
kal: [{ k: 'sure', sn: 420, opt: true, txt: '7 dakikada bitir', kisa: 'Kapı çabuk açıldı' }, { k: 'temiz', opt: true, txt: 'Sivillere zarar verme', kisa: 'Temiz vuruş' }],
faz: [
{ ad: 'Kapı bekçileri', muzik: 'savas', hed: [{ k: 'vur', grp: 'hs', txt: 'Sığınağın savunmasını temizle' }], soz: [[1.5, 'g', 'Sığınağın önünde beş mevzi var. Temizlersen rahat çalışırsın.'], [9, 'y', 'Dağa yakın dön. Seni göremezler.']], sirada: 'Sırada: sığınağın kapısı' },
{ ad: 'Kapıyı çal', hed: [{ k: 'vur', grp: 'kapi', txt: 'Sığınağı güdümlü bombayla vur' }], soz: [[.5, 'k', 'Kapı göründü. Güdümlü bomba, birden fazla gerekecek.'], [14, 'p', 'Evde yoklar mı ne?']], ipucu: (c, I) => { const w = W.me.sil.list[W.me.sil.sec]; return w && !['hassas', 'seyir', 'bomba'].includes(w.id) && W.me.sil.list.some(q => q.id === 'hassas' && q.n > 0) ? 'Sığınak için güdümlü bomba seç: ' + tus('silah') : ''; }, bit(c) { const q = P('siginak'); if (!S.sessiz) for (let i = 1; i < 6; i++) c.sonra(i * .7, () => { const a = cv(q[0], q[1], R() * 360, 60 + R() * 260); boom('agir', a[0], gy(a[0], a[1]) + 6, a[1], 50 + R() * 40); }, true); }, sirada: 'Sırada: öfkeli muhafızlar' },
{ ad: 'Muhafızlar', muzik: 'boss', kur(c) { c.grup('muh', ['su57', 'su35'], 3, { at: c.git('siginak', 200, 14000), y: 5000, skill: .5 }); }, hed: [{ k: 'vur', grp: 'muh', txt: 'Muhafız jetlerini düşür' }], soz: [[1.5, 'g', 'Dağ içeriden yanıyor! Muhafızlar geliyor!'], [8, 'p', 'Kapıyı kırdık, ev sahibi kızdı.']], sonSoz: [['x', 'Şafak Filosu. Ben Mareşal Vorn. Sığınağım gitti ama namlum hazır. Çölde görüşeceğiz.']] }
], son: [['g', 'Vorn silahın kendisini Zerhan\'a taşımış. Ve Kuzgun seni barajın üstünde bekliyor.']] },
{ id: 'g12', bolum: 1, ad: 'Gümüş Barajı', alt: 'Bir düello. Sonra daha önemli bir şey.', tod: 'aksam', wx: 'parcali', yuk: YK.hava, zor: 4, sure: '6-9 dk', para: 14000, xp: 1700, yer: 'baraj', kanat: ['y'], jet: ['f22', 'su35', 'kaan'], neden: 'Yakın dövüş için kıvrak, bombardımanlar için füzesi bol bir jet.', dusman: [['su57', 1], ['su35', 1], ['bomber', 4]], ipuc: ['Kuzgun kobra yaparsa mesafe aç, sonra dön.', 'Bombardıman uçakları baraja varmadan düşmeli.'],
brif: [['u', 'Şafak. Gümüş Barajı\'nın üstünde, gün batarken. Sen ve ben.'], ['k', 'Bu bir tuzak olabilir. Ama onu yenmeden çöle inemeyiz.'], ['y', 'Kuzgun yalan söylemez. Aynı okuldaydık.'], ['g', 'Karayel, bunu neden şimdi söylüyorsun?']],
bas: { x: 48500, z: -44000, y: 3400, hdg: 40, kt: 450, alt: 800 }, merkez: 'baraj', sahneO: { tr: 0 }, rota: [[48500, -44000], [60000, -58000]],
kur(c) { const q = P('baraj'); c.yer('baraj', 'baraj', q[0], q[1], { tr: 0, ad: 'Gümüş Barajı', hp: 1 }); G('baraj')[0].hpMax = 1500; },
kal: [{ k: 'koru', grp: 'baraj', min: 1, uyar: 1, basla: 1, txt: 'Barajı koru', neden: 'Baraj yıkıldı. Vadi boşaltılmıştı ama görev bitti.' }, { k: 'ozel', opt: true, txt: 'Baraj yarıdan fazla sağlam kalsın', kisa: 'Baraj dimdik ayakta', f() { const e = G('baraj')[0]; if (e && e.hp < .5) return false; } }],
faz: [
{ ad: 'Düello', muzik: 'boss', kur(c) { const e = c.jet('su57', { at: c.on(6, 14500), y: 4300, skill: c.zor === 'zor' ? .58 : .72, grp: 'kuzgun', ad: 'Kuzgun', as: true, hp: 7, liv: 'kuzgun' }); e.hpMin = .3; e.tut = .3; e.sozlu = 1; e.taban = 1100; emir(e, 'saldir', W.me); }, her(c, t) { if (T - (S.d.duT || -9) < 4) return; S.d.duT = T; const e = G('kuzgun')[0], m = W.me; if (e && e.alive) { emir(e, 'saldir', m); for (const k of S.kanat) if (k.alive) emir(k, 'cember', { x: m.x + 5200, z: m.z, y: Math.max(m.y + 900, 5200), r: 3500, kt: 420 }); } }, hed: [{ k: 'ozel', grp: 'kuzgun', txt: 'Kuzgun\'u yen', f(c, o) { const e = G('kuzgun')[0]; o.e = e; if (e.alive && S.ft < 48) e.hp = Math.max(e.hp, S.ft < 30 ? .68 : .46); /* a duel of the story is not over after the first missile */ o.p = clamp((1 - e.hp) / .68, 0, 1); if (!e.alive || e.hp <= .33) return true; if (S.ft > (c.zor === 'kolay' ? 110 : c.zor === 'orta' ? 140 : 280) && (e.hp > .4 || S.ft > (c.zor === 'kolay' ? 170 : c.zor === 'orta' ? 200 : 400))) e.hp -= .004; } }], soz: [[1.5, 'u', 'Geldin. Güzel. Kimse karışmayacak, sözüm söz.'], [10, 'y', 'Ben geride duruyorum. Bu senin.'], [28, 'u', 'İyi öğretmişler sana. Ama dağ benim dağım.'], [60, 'u', 'Yoruldun mu Şafak? Ben de.']], sirada: 'Sırada: hiç beklenmeyen bir şey', bit(c) { for (const k of S.kanat) if (k.alive) emir(k, 'serbest'); const e = G('kuzgun')[0]; KAR.ist.as++; puanla(1500, 'Kuzgun yenildi'); if (e.alive) { dostOl(e, 'u'); } } },
{ ad: 'Vorn\'un emri', muzik: 'savas', kur(c) { S.d.b = 0; const n = c.zor === 'zor' ? 3 : 2; for (let i = 0; i < n; i++) barajBom(c, 'b1', i, 14500, 60); c.grup('e1', 'su35', 2, { at: c.git('baraj', 65, 15500), y: 5000, skill: c.zor === 'zor' ? .3 : .4 }); }, hed: [{ k: 'vur', grp: 'b1', txt: 'Bombardıman uçaklarını baraja varmadan düşür' }, { k: 'vur', grp: 'e1', opt: true, txt: 'Korumalarını düşür' }], soz: [[.5, 'u', 'Dur Şafak! Telsizi dinle. Vorn kendi bombardımanlarını gönderdi.'], [6, 'x', 'Barajı yıkın. Karanya benimle değilse suyun altında kalsın.'], [12, 'u', 'O vadide ailem yaşıyor. Yanındayım. Bugünden sonra hep.'], [18, 'g', 'Bombardımanlar kuzeydoğudan geliyor! Baraja iki dakika!']], ipucu: 'Bombardıman uçaklarına koş, baraja varmasınlar', sirada: 'Sırada: ikinci bombardıman kolu' },
{ ad: 'Son kol', kur(c) { const n = c.zor === 'kolay' ? 1 : 2; for (let i = 0; i < n; i++) barajBom(c, 'b2', i, 14000, 100); for (let i = 0; i < 3; i++) { const p = cv(...c.git('baraj', 95, 13000 + i * 700), 5, i * 260), e = c.hava('seyirF', { at: p, y: 2500, agl: 150, hdg: 275, grp: 'b2', v: 165 }); c.ray(e, [[...P('baraj'), 0]], 165, { agl: 190, don: 8, son(q) { boom('agir', q.x, q.y, q.z, 40); C.vur(G('baraj')[0], 230, q, 'fuze'); q.sayildi = 1; W.del(q); } }); } }, hed: [{ k: 'vur', grp: 'b2', txt: 'Son bombardımanı ve seyir füzelerini durdur' }], soz: [[1, 'g', 'Doğudan bir kol daha! Bu sefer seyir füzeleri de var!'], [7, 'u', 'Füzeler benim solumda. Sen büyüğü al.']], sonSoz: [['g', 'Hava temiz. Baraj ayakta. Vadide ışıklar yanıyor.'], ['u', 'Kartal gibi uçuyorsun Şafak. Su-57\'mden bir tane daha var. Senin olsun.']] }
], son: [['k', 'Karanya Pakt\'tan çekildi. Geriye çöl kaldı. Ve Gökkıran.']] }
);
function barajBom(c, grp, i, d, brg) { const p = cv(...c.git('baraj', brg, d + i * 1200), brg + 90, i * 500), e = c.hava('bomber', { at: p, y: 4300, hdg: brg + 180, grp, v: 135, hp: .75 }), q = P('baraj'); c.ray(e, [[q[0], q[1], 3600]], 135, { don: 4, son(b) { if (!b.alive) return; boom('agir', q[0], gy(q[0], q[1]) + 20, q[1], 60); C.vur(G('baraj')[0], 620, b, 'bomba'); C.soz('g', 'Baraja isabet! Bir uçak bombasını bıraktı!', 2); const s = cv(b.x, b.z, b.ray.h, 9000); b.ray.p = [[s[0], s[1], 4200], [q[0], q[1], 3600]]; b.ray.i = 0; b.ray.son = null; b.ray.son = x => { C.vur(G('baraj')[0], 620, x, 'bomba'); }; } }); return e; }
GOREV.push(
{ id: 'g13', bolum: 2, ad: 'Kızıl Yol', alt: 'Gökkıran\'ın parçaları kamyonlarla taşınıyor.', tod: 'gunduz', wx: 'acik', yuk: YK.yer, zor: 3, sure: '5-7 dk', para: 9500, xp: 1200, yer: 'petrol', kanat: ['m', 'z'], jet: ['f35', 'su35', 'kaan'], neden: 'Çok sayıda küçük hedef. Küçük güdümlü mühimmat biçilmiş kaftan.', dusman: [['kamyon', 8], ['zpt', 3], ['heli', 2], ['j10', 2]], ipuc: ['Konvoyun önünden geç, sırayla vur.', 'Küçük güdümlü mühimmattan her askı yerine dört tane sığar.'],
brif: [['k', 'Zerhan\'a hoş geldin. Sıcak, kuru ve Vorn\'un son evi.'], ['g', 'İki konvoy petrol sahasından doğuya gidiyor. Şehre ulaşırlarsa izlerini kaybederiz.'], ['m', 'Kum her yerde! Kaskımın içinde bile kum var!'], ['z', 'Kum, soğutma sistemim için ideal değildir.']],
bas: { x: 56500, z: 41500, y: 1500, hdg: 140, kt: 430 }, merkez: 'petrol', rota: [[56500, 41500], [65000, 50000], [78000, 56000]],
kur(c) { konvoy(c, 'k1', [62500, 50500], [80000, 47500], c.zor === 'kolay' ? 4 : 5, ['kamyon', 'kamyon', 'zpt', 'tanker_k', 'kamyon'], 13); konvoy(c, 'k2', [66000, 61500], [84000, 57500], c.zor === 'kolay' ? 5 : 6, ['zpt', 'kamyon', 'sam_atar', 'kamyon', 'kamyon', 'zpt'], 12); for (const e of G('k2')) e.sus = true; },
kal: [{ k: 'temiz', opt: true, txt: 'Petrol işçilerinin köyünü vurma', kisa: 'Köy huzurlu' }, { k: 'sure', sn: 420, opt: true, txt: '7 dakikada bitir', kisa: 'Yol temizliği' }],
faz: [
{ ad: 'İlk konvoy', muzik: 'savas', hed: [{ k: 'vur', grp: 'k1', txt: 'İlk konvoyu yok et' }, { k: 'ozel', opt: true, txt: 'Hiçbir araç kaçmasın', f(c, o) { if (G('k1').some(e => e.kacti)) return false; if (G('k1').every(e => !e.alive)) return true; } }], soz: [[1.5, 'g', 'Birinci konvoy yolda. Toz bulutunu takip et.'], [9, 'm', 'Karınca sürüsü gibiler! Çok sinirli karıncalar!']], ipucu: 'Toz bulutuna doğru uç, küçük güdümlü mühimmat seç', sirada: 'Sırada: helikopterler' },
{ ad: 'Tepedeki pervaneler', kur(c) { const a = G('k2').find(e => e.alive) || { x: 70000, z: 60000 }; for (let i = 0; i < 2; i++) { const p = cv(a.x, a.z, 60 + i * 40, 2500), e = c.hava('heli', { at: p, y: 700, hdg: 240, grp: 'hel', v: 45, ad: 'Koruma helikopteri', hp: 1 }); c.ray(e, [cv(a.x, a.z, 0, 2200), cv(a.x, a.z, 120, 2200), cv(a.x, a.z, 240, 2200)].map(q => [q[0], q[1], 0]), 45, { agl: 170, loop: true, don: 16 }); } }, hed: [{ k: 'vur', grp: 'hel', txt: 'Koruma helikopterlerini düşür' }], soz: [[1, 'g', 'İkinci konvoyun üstünde iki helikopter dönüyor.'], [7, 'z', 'Pervaneler tespit edildi. Eski teknoloji, yeni tehlike.']], sirada: 'Sırada: ikinci konvoy' },
{ ad: 'İkinci konvoy', kur(c) { for (const e of G('k2')) e.sus = false; }, hed: [{ k: 'vur', grp: 'k2', txt: 'İkinci konvoyu yok et' }], soz: [[1, 'g', 'Bu konvoyda hareketli füze aracı var. Önce onu vur.']], sirada: 'Sırada: gelen jetler' },
{ ad: 'Geç gelenler', kur(c) { c.grup('jet', 'j10', 2, { at: c.on(-20, 13000), y: 2800, skill: .42 }); }, hed: [{ k: 'vur', grp: 'jet', txt: 'J-10\'ları düşür' }], soz: [[1, 'g', 'İki J-10 kalktı. Burunlarını çok çabuk çevirirler.'], [8, 'e', 'Şafak... Kamyon avlıyorsun demek. Ben daha büyüğünü avlarım.']], sonSoz: [['g', 'Bu kadın sesi yeni. Kendine Engerek diyor.']] }
], son: [['k', 'Enkazdan çıkan harita bir kanyonu gösteriyor. Yarın oradayız.']] },
{ id: 'g14', bolum: 2, ad: 'Yılan Kanyonu', alt: 'İki yanında kaya, önünde halka. Gözünü kırpma.', tod: 'gunduz', wx: 'acik', yuk: YK.yer, zor: 4, sure: '5-7 dk', para: 11000, xp: 1350, yer: 'kanyon', kanat: ['m'], jet: ['j10', 'f16', 'f22'], neden: 'Kanyonda çeviklik her şeydir.', dusman: [['aaa', 3], ['radar', 1], ['j35', 2]], ipuc: ['Kanyonda gazı kıs, dönüşten önce hazırlan.', 'Halkayı kaçırırsan yüksel, sıradakini yakala.'],
brif: [['k', 'Kanyonun sonunda Vorn\'un karıştırma istasyonu var. Üstten yaklaşan görülür.'], ['g', 'Kanyonun içinde seni göremem. Halkaları izle.'], ['m', 'Yarışalım mı? Şaka! Belki şaka değil!']],
bas: () => { const p = GEO.yol('kanyon', 200), i = Math.max(0, p.findIndex(o => o.x > KP(0)[0]) - 15), q = p[i], n = p[i + 4]; /* between the walls from the first second */ return { x: q.x, z: q.z, y: gy(q.x, q.z) + 520, hdg: brgOf(q.x, q.z, n.x, n.z), kt: 400, alt: 400 }; }, merkez: 'kanyon', rota: YER.kanyon.pts.slice(0, 4),
kur(c) { const a = ara(KP(1), KP(2), .9), b = KP(3); for (const e of c.savunma('aaa', a, [['aaa', 30, 500], ['aaa', 200, 500]])) e.sus = true; for (const e of c.savunma('ist', b, [['ewr', 0, 100], ['jenerator', 90, 350], ['komuta', 180, 300]])) e.ad = e.type === 'ewr' ? 'Karıştırma kulesi' : e.ad; for (const e of c.savunma('isth', b, [['aaa', 300, 600], ['sam_k', 60, 800]])) e.sus = true; },
kal: [{ k: 'ozel', opt: true, txt: 'En az 6 halkadan geç', kisa: 'Kanyon ustası', f(c, o) { o.n = S.ist.halka; o.max = 6; if (S.ist.halka >= 6) return true; } }, { k: 'sure', sn: 390, opt: true, txt: '6,5 dakikada bitir', kisa: 'Kanyon rekoru' }],
faz: [
{ ad: 'Yılanın ağzı', muzik: 'savas', kur(c) { c.halkaYol('h1', 'kanyon', KP(0), KP(1), 2600, 240); }, hed: [{ k: 'kapi', grp: 'h1', txt: 'Kanyona gir, halkaları izle' }], soz: [[1.5, 'g', 'Kanyona giriyorsun. Birazdan sesim cızırdar.'], [8, 'm', 'Duvarlar çok yakın! Harika!']], sirada: 'Sırada: kanyonun içi' },
{ ad: 'Yılanın karnı', kur(c) { c.halkaYol('h2', 'kanyon', KP(1), KP(2), 2600, 240); for (const e of G('aaa')) e.sus = false; }, hed: [{ k: 'kapi', grp: 'h2', txt: 'Kanyonun sonuna uç' }, { k: 'vur', grp: 'aaa', opt: true, txt: 'Yol üstündeki uçaksavarları vur' }], soz: [[1, 'g', 'İleride iki uçaksavar yuvası var. İstersen vur, istersen altından geç.'], [12, 'm', 'Kanadım kayaya selam verdi! Kaya cevap vermedi!']], sirada: 'Sırada: karıştırma istasyonu' },
{ ad: 'Yılanın yuvası', kur(c) { for (const e of G('isth')) e.sus = false; }, hed: [{ k: 'vur', grp: 'ist', txt: 'Karıştırma istasyonunu yok et' }, { k: 'vur', grp: 'isth', opt: true, txt: 'İstasyonun savunmasını sustur' }], soz: [[1, 'g', 'İstasyon... karşında... cızırtı var... vur onu!']], sirada: 'Sırada: J-35 devriyesi' },
{ ad: 'Yılanın dişleri', muzik: 'boss', kur(c) { c.grup('jet', 'j35', 2, { at: c.on(15, 13500), y: 3200, skill: .4 }); }, hed: [{ k: 'vur', grp: 'jet', txt: 'J-35\'leri düşür' }], soz: [[.5, 'g', 'Ses geldi! Oh be! Dikkat, iki J-35 geliyor.'], [8, 'e', 'Kanyonumu dağıtmışsın. Bir sonraki sefere ben de oynarım.']], sonSoz: [['m', 'Bir daha yapalım mı? Lütfen?']] }
], son: [['k', 'Ele geçen J-10 hangarda. Kumunu silkeleyip bin.']] },
{ id: 'g15', bolum: 2, ad: 'Kum Perdesi', alt: 'Göz gözü görmüyor. Onlar da görmüyor.', tod: 'gunduz', wx: 'kum', yuk: YK.karma, zor: 4, sure: '5-8 dk', para: 11500, xp: 1400, yer: 'serap', kanat: ['p', 'z'], jet: ['f22', 'f35', 'kaan'], neden: 'Görüş yok, radar her şey. İyi algılayıcılı jet seç.', dusman: [['j10', 3], ['j35', 2], ['radar', 1], ['j20', 1]], ipuc: ['Gözünle değil işaretle uç.', 'Radar güdümlü füze kumun içini görür.'],
brif: [['k', 'Kum fırtınası petrol sahasını yuttu. Vorn bunu kullanıp jet topluyor.'], ['g', 'Görüş çok kısa. Bana ve radara güven.'], ['p', 'Annem fırtınada dışarı çıkma derdi. Annemi dinlemeliydim.']],
bas: { x: 60000, z: 74000, y: 2300, hdg: 40, kt: 430 }, merkez: 'petrol', rota: [[60000, 74000], [66000, 62000]],
kal: [{ k: 'topla', kac: 1, opt: true, txt: 'Topla bir düşman düşür', kisa: 'Kumda keskin göz' }, { k: 'ciziksiz', hp: .5, opt: true, txt: 'Zırhın yarının altına inmesin', kisa: 'Kum bile değmedi' }],
faz: [
{ ad: 'Perde', muzik: 'savas', kur(c) { c.grup('w1', 'j10', 3, { at: c.on(0, 12500), y: 2600, skill: .4 }); }, hed: [{ k: 'vur', grp: 'w1', txt: 'Kumun içindeki J-10\'ları düşür' }], soz: [[1.5, 'g', 'Üç J-10 kumun içinde. Onları görüyorum, sen göremezsin. İşareti izle.'], [9, 'p', 'Kaputun önünü bile göremiyorum. Kaputum yok gerçi.']], sirada: 'Sırada: karıştırma aracı' },
{ ad: 'Cızırtı', kur(c) { const q = c.on(20, 11000), a = c.kara(q[0], q[1]); c.yer('kar', 'komuta_arac', a[0], a[1], { ad: 'Karıştırma aracı', hp: 1 }); c.savunma('karh', a, [['zpt', 40, 220], ['sam_atar', 200, 500]]); }, hed: [{ k: 'vur', grp: 'kar', txt: 'Karıştırma aracını yok et' }, { k: 'vur', grp: 'karh', opt: true, txt: 'Korumalarını yok et' }], soz: [[.5, 'g', 'Radarım... karışıyor... yerde bir araç var... bul onu...'], [8, 'z', 'Kaynak bulundu. İşaretliyorum. Rica ederim.']], sirada: 'Sırada: kayıp bir dost' },
{ ad: 'Kayıp dost', muzik: 'devriye', kur(c) { const p = c.on(35, 9000), h = W.me.hdg + 50, y = Math.max(2400, gy(...p) + 900), e = c.jet('f16', { at: p, y, hdg: h, tr: 0, skill: .4, grp: 'kayip', ad: 'Martı 5', rol: 'ray', hp: 8 }); c.ray(e, [0, 90, 180, 270].map(a => [...cv(p[0], p[1], h + a, 2400), y]), 130, { loop: true, don: 7 }); }, hed: [{ k: 'git', kim: 'kayip', r: 750, txt: 'Kumda kaybolan Martı 5\'i bul', isAd: 'Martı 5' }], soz: [[.6, 'n', 'Burada Martı 5! Göstergelerim gitti! Yukarısı neresi, onu bile bilmiyorum!'], [8, 'g', 'Onu görüyorum, daire çiziyor. Yanına git, seni takip eder.'], [20, 'p', 'Dayan Martı 5, taksi geliyor.']], ipucu: (c, I) => 'Martı 5 ' + yon(I.brg) + ', ' + km(I.d) + '. Yanına kadar uç', bit(c) { const e = G('kayip')[0]; if (e && e.alive) { const q = cv(e.x, e.z, 330, 50000); c.ray(e, [[q[0], q[1], 4000]], 190, { don: 6 }); } }, her(c, t) { const o = S.hed[0]; if (o) o.r = 750 + Math.max(0, t - 35) * 22; }, sonSoz: [['n', 'Seni gördüm! Kanat ışıkların... hayatımda gördüğüm en güzel şey. Eve dönüyorum.']], sirada: 'Sırada: kumdaki gölgeler' },
{ ad: 'Gölgeler', kur(c) { c.grup('w2', ['j35', 'j35', 'j10'], 3, { at: c.on(-20, 12500), y: 2800, skill: .46 }); }, hed: [{ k: 'vur', grp: 'w2', txt: 'Kumdaki gölgeleri düşür' }], soz: [[1, 'g', 'Görüntü geri geldi. Üç jet, çok yakın!'], [9, 'p', 'Biri az önce altımdan geçti. Özür bile dilemedi.']], sirada: 'Sırada: Engerek' },
{ ad: 'Engerek', muzik: 'boss', kur(c) { const e = c.jet('j20', { at: c.on(10, 14500), y: 3800, skill: .7, grp: 'eng', ad: 'Engerek', as: true, hp: 4.5, liv: 'engerek', yuk: 'hava' }); e.hpMin = .4; e.sozlu = 1; wset({ tod: 'aksam', wx: 'kum' }); }, hed: [{ k: 'ozel', grp: 'eng', txt: 'Engerek\'i püskürt', f(c, o) { const e = G('eng')[0]; o.e = e; if (e.alive && S.ft < 36) e.hp = Math.max(e.hp, .62); o.p = clamp(Math.max(S.ft / 110, (1 - e.hp) / .45), 0, 1); if (!e.alive || e.hp < .55 || S.ft > 110) return true; } }], soz: [[1, 'e', 'Kumda herkes kördür Şafak. Ben hariç.'], [8, 'g', 'Uzaktan ateş etmeyi sever. Yaklaş, rahatını boz!'], [34, 'e', 'Fena değil. Kuzgun senden bahsetmişti.']], bit(c) { const e = G('eng')[0]; if (e && e.alive) kacsin(e, 'e', 'Yeter. Seni açık havada, tek başına istiyorum. Yakında.'); else c.soz('e', 'Atlıyorum. Sevinme, bu yalnızca bir jetti.'); } }
], son: [['g', 'Fırtına diniyor. Altından iki sağlam J-35 çıktı. Kumlu ama uçuyor.']] },
{ id: 'g16', bolum: 2, ad: 'Gökten Gelen Ok', alt: 'Seyir füzeleri eve geliyor. Bizim eve.', tod: 'safak', wx: 'acik', yuk: YK.hava, zor: 4, sure: '5-7 dk', para: 12000, xp: 1500, yer: 'anka', kanat: ['p', 'm', 'z'], jet: ['f22', 'f35', 'kaan'], neden: 'Hızlı küçük hedefler. Bol füze ve hızlı jet.', dusman: [['iha', 12], ['j20', 2], ['bomber', 1]], ipuc: ['Füzelerin önüne geç, arkalarından kovalamak zor.', 'Radar güdümlü füze uzaktan iş görür.'], atlamaz: true,
brif: [['k', 'Vorn seyir füzelerini Anka Üssü\'ne yolladı. Arkamızda Ihlamur var, insanlar var.'], ['g', 'Dört grup hâlinde geliyorlar, alçaktan ve hızlı.'], ['q', 'Burası Anka Kule. Yerimizdeyiz. Çayı demledik, size güveniyoruz.'], ['m', 'Kimse evime füze atamaz!']],
bas: { x: -91000, z: 82000, y: 1500, hdg: 90, kt: 450 }, merkez: 'anka', rota: [[-91000, 82000], [-74000, 82000]],
kur(c) { for (const [t, b, d, ad] of [['hangar', 340, 900, 'Anka hangarı'], ['yakit', 300, 1100, 'Anka yakıt deposu'], ['kule', 330, 600, 'Anka kulesi']]) { const a = c.kara(...c.git('anka', b, d)); c.yer('us', t, a[0], a[1], { tr: 0, ad, hp: 1.6 }); } },
kal: [{ k: 'koru', grp: 'us', min: 1, uyar: 1, txt: 'Anka Üssü\'nü koru', neden: 'Üssümüz ağır hasar aldı.' }, { k: 'koru', grp: 'us', min: 3, opt: true, txt: 'Üste hiçbir bina yıkılmasın', kisa: 'Üs sapasağlam', kacti: 'Üste bir bina gitti. İnsanlar sığınakta, herkes iyi.' }],
faz: [
{ ad: 'Birinci ok', muzik: 'savas', kur(c) { ok4(c, 'o1', 80, c.zor === 'kolay' ? 3 : 4, 18000, 135); }, hed: [{ k: 'vur', grp: 'o1', txt: 'Birinci füze grubunu düşür' }], soz: [[1.5, 'g', 'İlk grup tam doğudan. Dağları yalayarak geliyorlar.'], [8, 'p', 'Çayımın üstünden füze geçmesine alıştım ama sevmedim.']], ipucu: 'Füzelere doğru uç, radar füzesiyle uzaktan vur', sirada: 'Sırada: ikinci grup' },
{ ad: 'İkinci ok', kur(c) { ok4(c, 'o2', 115, c.zor === 'kolay' ? 3 : 4, 19000, 145); }, hed: [{ k: 'vur', grp: 'o2', txt: 'İkinci füze grubunu düşür' }], soz: [[1, 'g', 'İkinci grup güneydoğudan!'], [7, 'm', 'Bir tane benim! Lütfen bir tane benim olsun!']], sirada: 'Sırada: J-20\'ler' },
{ ad: 'Okçular', kur(c) { c.grup('j', 'j20', 2, { at: c.git('anka', 70, 21000), y: 5200, skill: .48 }); ok4(c, 'o3', 60, 2, 24000, 140); }, hed: [{ k: 'vur', grp: 'o3', txt: 'Üçüncü grubu düşür' }, { k: 'vur', grp: 'j', txt: 'J-20\'leri düşür' }], soz: [[1, 'g', 'Kuzeydoğudan iki füze daha, arkalarında iki J-20!'], [9, 'z', 'Önerim şu: önce füzeler, sonra jetler.']], sirada: 'Sırada: okları taşıyan dev' },
{ ad: 'Okların anası', muzik: 'savas', kur(c) { const p = c.git('anka', 80, 23000), e = c.hava('bomber', { at: p, y: 4600, hdg: 260, grp: 'ana', v: 125, hp: 1.1, ad: 'Füze taşıyıcı' }); c.ray(e, [[...c.git('anka', 80, 9000), 4200], [...c.git('anka', 50, 22000), 4600]], 125, { don: 4, loop: true }); c.grup('mu', 'j35', 1, { at: c.git('anka', 74, 22000), y: 5200, skill: .45, tam: true }); for (const t of [16, 38, 60]) c.sonra(t, () => { if (!e.alive) return; const l = G('ana').length; ok4(c, 'ana', brgOf(P('anka')[0], P('anka')[1], e.x, e.z), 1, hyp(e.x - P('anka')[0], e.z - P('anka')[1]) - 300, 140); const q = G('ana')[l]; if (q && q.ray) { q.y = q.ray.y = e.y - 30; } C.soz('g', 'Taşıyıcı bir füze daha bıraktı! Devi düşür, oklar bitsin!', 2); }); }, hed: [{ k: 'vur', grp: 'ana', txt: 'Füze taşıyıcısını ve bıraktığı okları düşür' }, { k: 'vur', grp: 'mu', opt: true, txt: 'Koruma jetini düşür' }], soz: [[1, 'g', 'Büyük bir iz! Okları taşıyan uçak bu. O havada kaldıkça ok yağar.'], [8, 'p', 'Ağacı kes, elma düşmesin.']], sirada: 'Sırada: Vorn\'un son oku' },
{ ad: 'Son ok', kur(c) { ok4(c, 'o4', 95, c.zor === 'kolay' ? 4 : 5, 18500, 150); }, hed: [{ k: 'vur', grp: 'o4', txt: 'Son füze grubunu düşür' }], soz: [[1, 'g', 'Son grup! En kalabalığı!'], [6, 'k', 'Dayan evlat. Bunu da durdurursak bitti.']], sonSoz: [['q', 'Burası Anka Kule. Çatımız yerinde. Çaylar hazır, iniş serbest.']] }
], son: [['k', 'Füzelerin kalktığı yeri bulduk: Serap Gölü Üssü. Sıra bizde.']] },
{ id: 'g17', bolum: 2, ad: 'Serap', alt: 'Kurumuş gölün üstündeki üs. Kimse kalkmasın.', tod: 'gunduz', wx: 'acik', yuk: YK.yer, zor: 4, sure: '6-9 dk', para: 13500, xp: 1650, yer: 'serap', kanat: ['p', 'm', 'u'], jet: ['f35', 'su35', 'su57'], neden: 'Büyük üs, çok yer hedefi. Taşıyabildiğin kadar bomba.', dusman: [['sam_u', 1], ['sam_k', 2], ['pist', 3], ['ucak_yer', 4], ['j20', 2]], ipuc: ['Önce bataryalar, sonra pist.', 'Yerdeki jetleri kalkmadan vur.'],
brif: [['k', 'Serap Gölü Üssü, Zerhan\'ın en büyüğü. Pisti kır, jetleri yerde bırak.'], ['u', 'Bu üste misafir pilottum. Yemekleri kötüydü. Yıkılmasına üzülmem.'], ['g', 'Pisti üç noktadan vurursan bir ay kimse kalkamaz.']],
bas: { x: 71500, z: 62500, y: 2300, hdg: 137, kt: 440 }, merkez: 'serap', rota: [[71500, 62500], [86000, 78000]],
kur(c) { const y = YER.serap; c.savunma('hs', 'serap', [['sam_u', 300, 2300], ['sam_k', 240, 1900], ['sam_k', 20, 2000], ['aaa', 330, 1500], ['aaa', 200, 1500]]); for (const u of [-.35, 0, .35]) { const p = cv(y.x, y.z, y.hdg, y.len * u); c.yer('pist', 'pist', p[0], p[1], { ad: 'Pist', hdg: y.hdg, hp: .8 }); } for (let i = 0; i < 4; i++) { const p = cv(...cv(y.x, y.z, y.hdg, -300 + i * 130), y.hdg + 90, 520); c.yer('park', 'ucak_yer', p[0], p[1], { ad: 'Yerdeki jet', hdg: y.hdg + 90 }); } for (let i = 0; i < 2; i++) { const p = cv(...cv(y.x, y.z, y.hdg, -260 + i * 260), y.hdg + 90, 760); c.yer('hangar', 'hangar', p[0], p[1], { ad: 'Hangar', hdg: y.hdg }); } },
kal: [{ k: 'vur', grp: 'hangar', opt: true, txt: 'İki hangarı da yık', kisa: 'Hangarlar gitti' }, { k: 'sure', sn: 510, opt: true, txt: '8,5 dakikada bitir', kisa: 'Yıldırım baskın' }],
faz: [
{ ad: 'Nöbetçi jetler', muzik: 'savas', kur(c) { c.grup('nob', 'j35', 2, { at: c.on(5, 12500), y: 3000, skill: .45 }); }, hed: [{ k: 'vur', grp: 'nob', txt: 'Nöbetçi jetleri düşür' }], soz: [[1.5, 'g', 'Üstün üstünde iki nöbetçi var.'], [7, 'u', 'Bir tanesini tanıyorum. Hep sola kırar.']], sirada: 'Sırada: hava savunması' },
{ ad: 'Kalkanı kır', hed: [{ k: 'vur', grp: 'hs', kac: 3, txt: 'En az 3 savunma mevzisini yok et' }], soz: [[.5, 'g', 'Beş mevzi var, üçü susarsa yol açılır.'], [9, 'u', 'Güney tarafı zayıf. Ben söylemedim say.']], sirada: 'Sırada: pist' },
{ ad: 'Pisti kır', hed: [{ k: 'vur', grp: 'pist', txt: 'Pisti üç noktadan vur' }, { k: 'vur', grp: 'park', txt: 'Yerdeki jetleri yok et' }], soz: [[.5, 'k', 'Pist ve yerdeki jetler. Hiçbiri kalkmasın.']], sirada: 'Sırada: yedek birlik' },
{ ad: 'Yedekler', kur(c) { c.grup('yed', ['j20', 'j10'], 3, { at: c.on(-30, 14500), y: 4200, skill: .48 }); }, hed: [{ k: 'vur', grp: 'yed', txt: 'Yedek jetleri düşür' }], soz: [[1, 'g', 'Havada olanlar geri dönüyor. İnecek pistleri yok, çok kızgınlar.'], [8, 'p', 'Pistsiz pilot. Hayatın cilvesi.']], sonSoz: [['e', 'Üssümü yaktın Şafak. Artık oyun yok. Gün batarken, gölün üstünde.']] }
], son: [['k', 'Bu bir meydan okuma. Kabul edip etmemek sana kalmış. Ama ben seni tanıyorum.']] },
{ id: 'g18', bolum: 2, ad: 'Engerek', alt: 'Gün batımı, iki jet, tek gökyüzü.', tod: 'aksam', wx: 'acik', yuk: YK.hava, zor: 5, sure: '5-8 dk', para: 15000, xp: 1900, yer: 'serap', kanat: [], jet: ['f22', 'su57', 'kaan'], neden: 'Uzaktan vurur, yakında zorlanır. Kıvrak jetle dibine gir.', dusman: [['j35', 3], ['j10', 1], ['j20', 1]], ipuc: ['Füze uyarısı gelince fişek at ve yana dön.', 'Yakın dövüşte J-20 yavaş döner. Yaklaş!'],
brif: [['e', 'Yalnız gel demiyorum. Nasılsa yalnız kalacaksın.'], ['k', 'Kanat arkadaşların uzakta bekleyecek. Bu senin dövüşün.'], ['u', 'O sabırsızdır. Bekle, hata yapsın. Sonra affetme.'], ['m', 'Biz buradayız! Yani çok uzaktayız ama kalben buradayız!']],
bas: { x: 77000, z: 64000, y: 4200, hdg: 145, kt: 450 }, merkez: 'serap', rota: [[77000, 64000], [86000, 78000]],
kal: [{ k: 'ciziksiz', hp: .4, opt: true, txt: 'Zırhın yüzde 40\'ın altına inmesin', kisa: 'Usta işi' }, { k: 'topla', kac: 1, opt: true, txt: 'Topla bir düşman düşür' }],
faz: [
{ ad: 'Yılanın yavruları', muzik: 'savas', kur(c) { c.grup('yav', 'j35', 2, { at: c.on(0, 13000), y: 4600, skill: .38 }); }, hed: [{ k: 'vur', grp: 'yav', txt: 'Engerek\'in kanat jetlerini düşür' }], soz: [[1.5, 'e', 'Önce öğrencilerim. Bakalım bana kadar gelebilecek misin.'], [8, 'g', 'İki J-35. Engerek yukarıda, izliyor.']], sirada: 'Sırada: Engerek' },
{ ad: 'Birinci perde', muzik: 'boss', kur(c) { const e = c.jet('j20', { at: c.on(0, 15000), y: 6000, skill: .72, grp: 'eng', ad: 'Engerek', as: true, hp: 6, liv: 'engerek', yuk: 'hava' }); e.hpMin = .45; e.tut = .5; e.sozlu = 1; }, hed: [{ k: 'ozel', grp: 'eng', txt: 'Engerek\'i yarala', f(c, o) { const e = G('eng')[0]; o.e = e; if (e.alive && S.ft < 42) e.hp = Math.max(e.hp, .6); o.p = clamp((1 - e.hp) / .48, 0, 1); if (!e.alive || e.hp <= .52) return true; if (S.ft > (c.zor === 'kolay' ? 110 : c.zor === 'orta' ? 140 : 250)) e.hp -= .004; } }], soz: [[1, 'e', 'İşte geldin. Yalnızca sen, ben ve ufuk.'], [10, 'g', 'Uzaktan ateş edecek. Kır, fişek at, yaklaş!'], [40, 'e', 'Hâlâ havadasın. İnatçısın.']], bit(c) { const e = G('eng')[0]; e.tut = 0; }, sirada: 'Sırada: Engerek\'in yardımcıları' },
{ ad: 'Ara perde', muzik: 'savas', kur(c) { const e = G('eng')[0]; if (e && e.alive) { e.sus = 1; e.tr = 2; const q = c.on(180, 26000); c.ray(e, [[q[0], q[1], 9000], [q[0] + 9000, q[1], 9000]], 420, { don: 14, tir: 60, loop: true }); } c.grup('kol', ['j10', 'j35'], 2, { at: c.on(20, 12500), y: 4000, skill: .4 }); }, hed: [{ k: 'vur', grp: 'kol', txt: 'Engerek nefes alırken gelenleri düşür' }], soz: [[.5, 'e', 'Bir dakika mola. Siz oyalayın onu.'], [6, 'g', 'Engerek yükseldi, yardım çağırdı. İki jet geliyor.'], [16, 'u', 'Bak, sabırsızlandı. Yakında hata yapacak.']], bit(c) { const e = G('eng')[0]; if (e && e.alive) { e.tr = 1; e.ray = null; S.ray = S.ray.filter(q => q !== e); const q = c.on(-15, 11000); init(e, { x: q[0], z: q[1], y: Math.max(4500, W.me.y + 600), hdg: W.me.hdg + 180, kt: 450, alt: 800 }); pil(e, { skill: .75 * Z().sk }); } }, sirada: 'Sırada: son perde' },
{ ad: 'Son perde', kur(c) { const e = G('eng')[0]; if (e && e.alive) { e.tut = 0; for (const w of e.sil.list) w.n = w.max; } else if (S.kontrol && !(e && e.alive)) { const q = c.jet('j20', { at: c.on(0, 12000), y: 5000, skill: .75, grp: 'eng2', ad: 'Engerek', as: true, hp: 2, liv: 'engerek', yuk: 'hava' }); q.sozlu = 1; } c.sonra(6, () => { for (let i = 0; i < 2; i++) { const p = c.on(-40 + i * 80, 7000), u = c.hava('iha', { at: p, y: W.me.y, hdg: 180, grp: 'yem', v: 70, ad: 'Yem İHA' }); c.ray(u, [[W.me.x, W.me.z, W.me.y]], 70); u.yem = 1; } }); }, hed: [{ k: 'ozel', txt: 'Engerek\'i düşür', f(c, o) { const e = [...G('eng'), ...G('eng2')].find(q => q.alive); o.e = e || null; o.p = e ? clamp(1 - e.hp / .52, 0, 1) : 1; if (!e) return G('eng').length > 0 ? true : undefined; e.hpMin = S.ft < 12 ? .3 : S.ft < 30 ? .14 : 0; /* the last act is long enough to be one */ if (S.ft > (c.zor === 'kolay' ? 130 : c.zor === 'orta' ? 160 : 300) && e.hp > .08) e.hp -= .004; if (S.ft > (c.zor === 'kolay' ? 190 : c.zor === 'orta' ? 250 : 480) && e.hp < .12) { c.soz('g', 'Engerek duman içinde, motoru duruyor!', 4); c.vur(e, 9999, W.me, 'fuze'); } } }], soz: [[.5, 'e', 'Yaralandım. Uzun zamandır ilk kez. Güzel bir his.'], [8, 'g', 'Yem insansız araçlar bıraktı! Gerçek hedef işaretli, şaşırma!']], sonSoz: [['e', 'Tamam Şafak. Gökyüzü senin. Paraşütüm açıldı, güneş batıyor. Güzel bir son.']] }
], son: [['e', 'Bir şey daha. Vorn silahını bu gece çalıştıracak. Karargâhın kuzeyinden gir, orası kör.'], ['k', 'Duydun. Herkes hangara. Bu gece bitecek.']] },
{ id: 'g19', bolum: 3, ad: 'Gökkıran', alt: 'Bütün arkadaşların, bütün düşmanlar ve göğe bakan bir namlu.', tod: 'safak', wx: 'parcali', yuk: YK.yer, zor: 5, sure: '8-10 dk', para: 30000, xp: 4000, yer: 'karargah', kanat: ['p', 'm', 'u'], jet: ['f22', 'kaan', 'su57', 'f35'], neden: 'Her şeyden biraz gerekecek. En sevdiğin jetle uç.', dusman: [['j20', 2], ['j35', 3], ['sam_k', 2], ['jenerator', 4], ['su57', 2]], ipuc: ['Gökkıran dolunca 1.500 metrenin altına in.', 'Dört jeneratör gitmeden çekirdek zarar görmez.'], atlamaz: true,
brif: [['k', 'Gökkıran her elli saniyede bir ateşliyor. Bin beş yüz metrenin üstünde ne varsa vuruyor.'], ['g', 'Dört jeneratör onu besliyor. Onlar gidince kalkanı düşer, sonra çekirdeği vur.'], ['u', 'Karanya\'dan ben geldim. Bir ülke adına özür dilemeye.'], ['p', 'Otuz yıldır uçuyorum. En iyi kolum bu.'], ['m', 'Ağlamıyorum! Kaskıma kum kaçtı!'], ['k', 'Hadi evlat. Güneşi biz doğuralım.']],
bas: { x: 115500, z: 66500, y: 2400, hdg: 172, kt: 440 }, merkez: 'karargah', rota: [[115500, 66500], [118000, 84000]],
kur(c) { const a = P('karargah'); const e = c.yer('cek', 'gokkiran', a[0], a[1], { ad: 'Gökkıran', hp: 1, yeni: 1 }); e.hpMax = Math.round(1500 * Z().dhp); e.r = 80; e.tut = 1; S.d.gk = 0; for (let i = 0; i < 4; i++) { const q = c.kara(...cv(a[0], a[1], 45 + i * 90, 1250)); c.yer('jen', 'jenerator', q[0], q[1], { yeni: 1, ad: 'Jeneratör ' + (i + 1) }); } for (const q of c.savunma('hs', a, [['sam_k', 0, 1900], ['sam_k', 180, 1900], ['aaa', 90, 1500], ['aaa', 270, 1500]])) q.sus = true; },
her(c) { gokkiran(c); },
kal: [{ k: 'ozel', opt: true, txt: 'Gökkıran seni hiç vurmasın', kisa: 'Gökkıran ıskaladı', f() { if (S.d.gkVur) return false; } }, { k: 'temiz', opt: true, txt: 'Sivillere zarar verme', kisa: 'Temiz bir savaş' }],
faz: [
{ ad: 'Son savunma hattı', muzik: 'savas', kur(c) { c.grup('w1', ['j35', 'j10'], 3, { at: c.on(0, 13500), y: 3000, skill: .42 }); }, hed: [{ k: 'vur', grp: 'w1', txt: 'İlk savunma hattını yar' }], soz: [[1.5, 'k', 'Bütün Şafak Filosu havada. Seninle gurur duyuyorum.'], [8, 'x', 'Demek geldiniz. Güzel. Hepinizi tek seferde bitiririm.']], sirada: 'Sırada: jeneratörler' },
{ ad: 'Jeneratörler', kur(c) { S.d.gk = 1; for (const e of G('hs')) e.sus = false; }, hed: [{ k: 'vur', grp: 'jen', txt: 'Dört jeneratörü yok et' }, { k: 'vur', grp: 'hs', opt: true, txt: 'Hava savunmasını sustur' }], soz: [[.5, 'g', 'Gökkıran enerji topluyor! Uyarı gelince 1.500 metrenin altına in!'], [9, 'u', 'O namlu yalnızca yukarıyı görür. Alçakta kalan yaşar.']], sirada: 'Sırada: Vorn\'un muhafızları' },
{ ad: 'Muhafızlar', kur(c) { c.grup('w2', ['j20', 'su57'], 3, { at: c.git('karargah', 150, 14000), y: 2600, skill: .5 }); }, hed: [{ k: 'vur', grp: 'w2', txt: 'Vorn\'un muhafızlarını düşür' }], soz: [[.5, 'x', 'Muhafızlar! Şu böcekleri gökyüzümden silin!'], [7, 'm', 'Böcek mi dedi? Bana böcek mi dedi?']], sirada: 'Sırada: çekirdek' },
{ ad: 'Çekirdek', muzik: 'boss', kur(c) { const e = G('cek')[0]; if (e) e.tut = 0; }, hed: [{ k: 'vur', grp: 'cek', txt: 'Gökkıran\'ın çekirdeğini yok et' }], soz: [[.5, 'g', 'Kalkan düştü! Çekirdek açıkta! Şimdi!'], [6, 'k', 'Elinde ne varsa evlat. Hepsi oraya.'], [16, 'p', 'Bizim için de vur!']], bit(c) { S.d.gk = 0; S.gkU = ''; }, sirada: 'Sırada: patlamadan kaçış' },
{ ad: 'Kaç!', muzik: 'savas', kur(c) { S.d.gk = 0; S.d.kac = 0; const q = YER.karargah, m = W.me; if (S.kontrol && hyp(m.x - q.x, m.z - q.z) > 4500) { const p = cv(q.x, q.z, 330, 3000); init(m, { x: p[0], z: p[1], y: gy(p[0], p[1]) + 900, hdg: 330, kt: 460, alt: 600 }); } }, hed: [{ k: 'ozel', txt: 'Patlamadan önce 9 km uzaklaş', isK: 'nokta', isAd: 'Güvenli bölge', f(c, o) { const q = YER.karargah, m = W.me, d = hyp(m.x - q.x, m.z - q.z), h = brgOf(q.x, q.z, m.x, m.z), t = cv(q.x, q.z, h, 14000); o.pos = { x: t[0], z: t[1], y: m.y + 200 }; o.p = clamp(d / 9000, 0, 1); o.kalan = Math.max(0, 55 - S.ft); if (Math.random() < .12) { const a = cv(q.x, q.z, R() * 360, R() * 500); boom('agir', a[0], gy(a[0], a[1]) + 10, a[1], 50); } if (d > 9000) return true; if (S.ft > 55) { if (d > 4500 || c.zor === 'kolay') return true; S.oluNeden = 'Patlamanın içinde kaldın.'; return false; } }, neden: 'Patlamanın içinde kaldın.' }], soz: [[.3, 'g', 'Zincirleme patlama! Herkes uzaklaşsın! Tam gaz!', 4], [6, 'p', 'Arkana bakma! Sadece uç!']], ipucu: (c, I) => 'Tam gaz uzaklaş! ' + tus('gaz') + ' ile art yakıcıyı aç', bit(c) { const q = YER.karargah, y = gy(q.x, q.z); if (!S.sessiz) for (let i = 0; i < 12; i++) c.sonra(i * .18, () => boom('agir', q.x + (R() - .5) * 900, y + 20 + R() * 200, q.z + (R() - .5) * 900, 120 + R() * 160), true); }, sonSoz: [['g', 'Gökkıran... yok artık. Yok! Ekranımda hiçbir şey kalmadı!']] },
{ ad: 'Vorn\'un kaçışı', muzik: 'boss', kur(c) { const h = W.me.hdg, a = c.on(0, 9000), e = c.hava('tanker', { at: a, y: Math.max(2600, W.me.y + 400), hdg: h, grp: 'vorn', ad: 'Vorn\'un uçağı', v: 190, hp: 1.6, fl: 20 }); c.ray(e, [cv(a[0], a[1], h + 20, 60000)], 190, { don: 3 }); c.grup('w3', ['j20', 'su57'], 2, { at: cv(a[0], a[1], h, 2500), y: Math.max(3200, W.me.y + 900), skill: .5 }); }, hed: [{ k: 'vur', grp: 'vorn', txt: 'Vorn\'un uçağını indir' }, { k: 'vur', grp: 'w3', txt: 'Son korumalarını düşür' }], soz: [[1.5, 'g', 'Bir uçak kaçıyor. Bu Vorn! Son jetleri de yanında!'], [7, 'x', 'Beni asla yakalayamazsınız! Ben Demir Pakt\'ım!'], [13, 'u', 'Hayır Vorn. Sen yalnızca yolcusun.']], sonSoz: [['x', 'Motorlar durdu... Atlıyorum! Teslim oluyorum! Ateş etmeyin!'], ['k', 'Paraşütü sahil güvenlik bekliyor. Mahkeme de.']] }
], son: [['g', 'Bütün cephelerden aynı haber: silahlar sustu. Savaş bitti.'], ['m', 'Güneş doğuyor. Bakın. Ne güzel.'], ['p', 'Çayım bu sefer sıcak kalacak.'], ['k', 'Şafak Filosu. Eve dönün. Hepiniz.']] }
);
function konvoy(c, grp, a, b, n, types, v) { const h = brgOf(a[0], a[1], b[0], b[1]); for (let i = 0; i < n; i++) { const p = cv(a[0], a[1], h + 180, i * 95), q = [p[0], p[1]], e = c.yer(grp, types[i % types.length], q[0], q[1], { hdg: h }); if (/^kamyon|arac/.test(e.type)) e.ad = 'Kamyon'; c.ray(e, [ara(a, b, .5), b], v, { yer: true, don: 30, dur: 1, son(x) { x.ray.v = 0; } }); } }
function ok4(c, grp, brg, n, d, v) { const u = P('anka'); for (let i = 0; i < n; i++) { const p = cv(...c.git('anka', brg, d + (i % 2) * 900), brg + 90, (i - (n - 1) / 2) * 520), e = c.hava('seyirF', { at: p, y: 700, agl: 120, hdg: brg + 180, grp, v }); c.ray(e, [[u[0] + (i - 1) * 120, u[1] - 700, 0]], v, { agl: 130, don: 8, son(q) { boom('agir', q.x, q.y, q.z, 40); darbe(q, 'us', 170); q.sayildi = 1; W.del(q); C.soz('q', 'Üste isabet! Herkes sığınakta!', 2); } }); } }
function gokkiran(c) {
const e = G('cek')[0], m = W.me; if (!e || !e.alive || !S.d.gk) { S.gkU = ''; return; } if (S.d.gkT === undefined || S.d.gkT > S.t + 60) S.d.gkT = S.t + 26; const k = S.d.gkT - S.t, uy = c.zor === 'kolay' ? 20 : c.zor === 'orta' ? 15 : 12; e.dolum = clamp(1 - k / 38, 0, 1);
if (k < uy && k > 0) { if (!S.d.gkS) { S.d.gkS = 1; laf('gokkiran', 4); C.ses('uyari'); } S.gkU = m.ra > 1500 ? 'Gökkıran ' + Math.ceil(k) + ' saniye sonra ateşliyor! 1.500 metrenin altına in (şimdi ' + nfmt(Math.round(m.ra / 50) * 50) + ' m)' : 'Güvendesin, alçakta kal: ' + Math.ceil(k) + ' sn'; }
else if (k <= 0) { S.d.gkS = 0; S.gkU = ''; S.d.gkT = S.t + (c.zor === 'kolay' ? 62 : 50); e.vurT = S.t; boom('agir', e.x, e.y + 120, e.z, 90); for (let i = 0; i < 7; i++) { const a = R() * 360, q = cv(e.x, e.z, a, 1500 + R() * 5000); boom('hava', q[0], gy(q[0], q[1]) + 1500 + R() * 1500, q[1], 130); } try { FX.shake(.6); } catch (x) { } BUS.emit('gokkiran', { e });
if (m.ra > 1500 && dist(m, e) < 16000) { S.d.gkVur = (S.d.gkVur || 0) + 1; C.vur(m, m.hpMax * (c.zor === 'kolay' ? .28 : .5), e, 'patlama'); boom('hava', m.x + 60, m.y + 50, m.z, 60); laf('gkVur', 3); } else { puanla(150, 'Gökkıran ıskaladı'); laf('gkIska', 1); } }
}
const usNok = (id, f, r) => { const y = YER[id], a = cv(y.x, y.z, y.hdg, f); return cv(a[0], a[1], y.hdg + 90, r); };
function kapida(c, grp) { for (const e of G(grp)) if (e.alive && !e.ray) tutukla(e); }
const EKG = [
{ id: 'g20', yan: 1, sonra: 'g03', bolum: 0, ad: 'Karınca Yükü', alt: 'Bir nakliye uçağı dolusu cephane, bir ada ve aç bir üs.', tod: 'gunduz', wx: 'parcali', yuk: YK.hava, zor: 2, sure: '8-10 dk', para: 7000, xp: 900, yer: 'yunus', kanat: ['p', 'm'], jet: ['kaan', 'f35', 'f16'], neden: 'Yavaş uçağı koruyacaksın. Bol hava füzesi al.', dusman: [['f16', 3], ['mig29', 5]], ipuc: ['Karınca\'dan çok uzaklaşma.', 'Yunus\'a inince kuleyi dinle, oto pilot da indirebilir.', 'Siren çalarsa bakımı bırak ve kalk.'], atlamaz: true,
brif: [['k', 'Yunus Adası\'ndaki ileri üssümüzde füze bitmiş, yakıt azalmış. Çayları bile sayılı.'], ['t', 'Burası Karınca. Küçüğüm ama sırtımda kendimden ağır yük var.'], ['g', 'Orvan jetleri bu uçağı istemiyor. Karınca inene kadar yanında kal.'], ['k', 'Sonra sen de Yunus\'a in. O pist bundan böyle ikinci evin.']],
bas: { x: -86500, z: 13500, y: 2300, hdg: 18, kt: 400 }, merkez: 'yunus', rota: [[-86500, 13500], [-82000, 0], [-78000, -14000]],
kur(c) { const a = cv(-86500, 13500, 18, 2600), y = YER.yunus, e = c.hava('tanker', { at: a, y: 2000, hdg: 18, tr: 0, grp: 'karinca', ad: 'Karınca', hp: 3.2, v: 150, kisi: 't', fl: 24 }), p = cv(y.x, y.z, y.hdg + 180, 9000), q = cv(y.x, y.z, y.hdg + 180, 1700), h0 = gy(y.x, y.z); e.kargo = 1; /* a transport, not a flying petrol station */ c.ray(e, [[p[0], p[1], h0 + 620], [q[0], q[1], h0 + 130]], 150, { don: 5, son(u) { u.vardi = true; const s = usNok('yunus', 950, 0), s2 = usNok('yunus', 1080, -95); c.ray(u, [[...usNok('yunus', -500, 0), h0], s, s2], 62, { yer: true, top: u.J.yG || 5.5, don: 12, dur: 1, son(w) { w.ray.v = 0; if (typeof S.d === 'object') S.d.indi = 1; } }); } }); },
kal: [{ k: 'koru', grp: 'karinca', min: 1, uyar: 1, txt: 'Karınca\'yı koru', neden: 'Karınca\'yı kaybettik. Ekip atladı, yük denize gitti.' }, { k: 'ozel', opt: true, txt: 'Karınca yarıdan fazla sağlam insin', kisa: 'Bütün yumurtalar sağlam', f() { const e = G('karinca')[0]; if (e && e.hp < .5) return false; } }],
faz: [
{ ad: 'Yavaş yolcu', muzik: 'savas', kur(c) { const h = G('karinca')[0]; c.grup('d1', 'f16', 3, { at: cv(h.x, h.z, 330, 13000), y: 2900, skill: .3, tam: 1 }); }, her(c) { avla(c, 'd1', 'karinca', 0); }, hed: [{ k: 'vur', grp: 'd1', txt: 'Karınca\'ya gelen F-16\'ları düşür' }], soz: [[1.5, 't', 'Karınca yolda. Yavaş gidiyorum çünkü yumurta taşıyorum. Patlayan cinsten.'], [8, 'g', 'Üç jet geliyor, Karınca\'nın üstüne. Önce onlara yetiş.'], [22, 'm', 'Karınca\'yı kimse ezemez!']], ipucu: '', sirada: 'Sırada: ikinci saldırı ve iniş' },
{ ad: 'Son kilometreler', kur(c) { const h = G('karinca')[0] || W.me; c.grup('d2', 'mig29', 2, { at: cv(h.x, h.z, 60, 13500), y: 2700, skill: .32, tam: 1 }); }, her(c) { avla(c, 'd2', 'karinca', 0); }, hed: [{ k: 'vur', grp: 'd2', txt: 'MiG-29\'ları Karınca\'dan uzak tut' }, { k: 'vardi', grp: 'karinca', txt: 'Karınca Yunus pistine varsın' }], gec: { ad: 'Karınca ile ilerle', var() { const e = G('karinca')[0]; return e && e.alive && e.ray && !e.vardi && e.ray.i === 0 && !G('d2').some(q => q.alive) && hyp(e.x - e.ray.p[0][0], e.z - e.ray.p[0][1]) > 3000; }, yap() { const e = G('karinca')[0], r = e.ray, h = brgOf(e.x, e.z, r.p[0][0], r.p[0][1]), q = cv(r.p[0][0], r.p[0][1], h + 180, 900), m = W.me; S.t += hyp(q[0] - r.x, q[1] - r.z) / 150; r.x = q[0]; r.z = q[1]; r.y = r.p[0][2]; r.h = h; rayla(e, 0); [m, ...S.kanat].forEach((w, i) => { if (!w.alive) return; const p = cv(...cv(q[0], q[1], h + 180, 1700 + i * 250), h + 90, i % 2 ? 350 : -250); init(w, { x: p[0], z: p[1], y: Math.max(r.y + 350, gy(...p) + 500), hdg: h, kt: 340 }); }); C.soz('t', 'Pist göründü. Tekerleri açıyorum.', 2); } }, soz: [[1, 'g', 'İki MiG-29 daha, doğudan. Adaya varmadan kes önlerini.'], [9, 't', 'Adayı görüyorum. Pist küçük ama kalbi büyük derler.']], sonSoz: [['t', 'Tekerler yerde! Yükün tamamı sağlam. Bir kutu da baklava var.']], sirada: 'Sırada: Yunus\'a iniş' },
{ ad: 'Yunus\'a iniş', canli: 1, muzik: 'devriye', hed: [{ k: 'us', us: 'yunus', is: 'bakim', txt: 'Yunus\'a in ve ikmal al' }], soz: [[1, 'k', 'Güzel iş. Şimdi sen de in evlat, depoyu doldur. Yer ekibi yeni cephaneyi senin için açıyor.'], [9, 'g', 'Göğü ben izliyorum. Kuleyi ara, sıra senin.']], sirada: 'Sırada: Yunus nöbeti' },
{ ad: 'Siren', us: 'yunus', canli: 1, muzik: 'savas', alarm(c, d) { d.kur = true; for (const e of G('baskin')) if (e.alive) d.e.push(e); }, kur(c) { c.grup('baskin', 'mig29', 3, { at: c.git('yunus', 20, 30000), y: 3200, skill: .34 }); kapida(c, 'baskin'); if (!S.sessiz) try { US.baskin(3); } catch (e) { } }, hed: [{ k: 'us', us: 'yunus', is: 'kalk', txt: 'Alarm kalkışı yap' }], soz: [[.5, 'g', 'Kuzeyden üç iz, Yunus\'a geliyorlar! Karınca\'nın indiğini duymuşlar!', 4], [7, 't', 'Ben sığınaktayım. Baklavaya da göz kulak oluyorum. Kalk Şafak!']], her(c, t) { if (t > 70 && c.zor === 'zor' && !S.d.gel) { S.d.gel = 1; saliver(); } }, bit() { saliver(); }, sirada: 'Sırada: adayı savun' },
{ ad: 'Ada savunması', hed: [{ k: 'vur', grp: 'baskin', txt: 'Yunus\'a gelen jetleri düşür' }], soz: [[1, 'p', 'Kahvaltı bitti demek. Sağ kanadındayım.'], [9, 'k', 'O pist artık hepimizin. Bir tane bile yaklaşmasın.']], sonSoz: [['g', 'Hava temiz. Yunus Kule teşekkür ediyor.']] }
], son: [['t', 'Karınca yine gelir. Siz yeter ki o pisti açık tutun.'], ['k', 'Yunus artık dolu. Yolun düşünce in, çayını iç.']] },
{ id: 'g21', yan: 1, sonra: 'g05', bolum: 0, ad: 'Fırtınada Güverte', alt: 'Gece, dalga, yağmur. Ve denizin ortasında yüzen bir pist.', tod: 'gece', wx: 'firtina', yuk: YK.hava, zor: 3, sure: '8-11 dk', para: 9000, xp: 1100, yer: 'fener', kanat: ['p'], jet: ['f35', 'kaan'], neden: 'F-35 güverteye doğuştan alışık. KAAN da iner, biraz cesaretle.', dusman: [['f16', 2], ['f35', 2], ['iha', 5]], ipuc: ['Kanca ve teker açık olsun, gerisi halatın işi.', 'Zor gelirse oto pilot güverteye de iner.', 'Füzeler denizin üstünden alçak gelir, burunlarına dön.'], gemi: [-52000, -34000, 20, 20], atlamaz: true,
brif: [['l', 'Burası Yakamoz. Gemi sallanıyor, ışıklar yanıyor, çorba sıcak. Bekliyoruz.'], ['k', 'Mercan baskınından önce geceyi Yakamoz\'da geçireceksin. Fırtına bizi saklıyor.'], ['p', 'Sallanan bir gemiye, karanlıkta, yağmurda. Emekliliğime üç yıl vardı.']],
bas: { x: -60500, z: -7000, y: 2400, hdg: 16, kt: 420 }, merkez: 'fener', rota: [[-60500, -7000], [-52000, -34000]],
kal: [{ k: 'ozel', opt: true, txt: 'Yakamoz\'a en çok bir füze değsin', kisa: 'Gemi tertemiz', f() { if ((S.d.gv || 0) > 1) return false; } }, { k: 'ozel', opt: true, txt: 'Güverteye 70 puanla in', kisa: 'Güverte ustası', f() { if (S.inis && S.inis.gemi) { return S.inis.puan >= 70; } } }],
faz: [
{ ad: 'Meraklı gözler', muzik: 'savas', kur(c) { c.grup('gece', 'f16', 2, { at: c.on(-10, 13000), y: 2800, skill: .34 }); }, hed: [{ k: 'vur', grp: 'gece', txt: 'Gemiyi arayan F-16\'ları düşür' }], soz: [[1.5, 'g', 'İki jet Yakamoz\'u arıyor. Gemiyi görmeden düşür.'], [9, 'p', 'Şimşek mi çaktı, sen mi ateş ettin?']], sirada: 'Sırada: güverteye iniş' },
{ ad: 'Yüzen pist', canli: 1, muzik: 'devriye', hed: [{ k: 'us', us: 'poyraz', is: 'bakim', txt: 'Yakamoz\'a in' }], soz: [[1, 'l', 'Yakamoz seni görüyor. Işığı ortada tut, gerisini halat halleder.'], [11, 'k', 'Acele yok evlat. Tutmazsa bir tur daha atarsın, kimse saymaz.']], sirada: 'Sırada: şafak kalkışı', bit(c) { c.wx({ tod: 'safak', wx: 'parcali' }); if (!S.sessiz) BUS.emit('atla', {}); } },
{ ad: 'Şafak', us: 'poyraz', canli: 1, hed: [{ k: 'us', us: 'poyraz', is: 'kalk', txt: 'Mancınıkla kalk' }], soz: [[1, 'l', 'Günaydın Şafak. Deniz duruldu, güneş geliyor. Mancınık senin.'], [9, 'g', 'Radarda alçak izler var. Orvan gemiyi bulmuş olabilir, havada olsan iyi olur.']], sirada: 'Sırada: gemiyi koru' },
{ ad: 'Denizin üstünden gelenler', muzik: 'savas', kur(c) { const E = GEMI.e; if (!E) return; const n = c.zor === 'kolay' ? 4 : 6; for (let i = 0; i < n; i++) { const p = cv(E.x, E.z, 330 + i * 14, 17000 + (i % 2) * 2500 + (i > 2 ? 4500 : 0)), e = c.hava('seyirF', { at: p, y: 60, agl: 45, hdg: brgOf(p[0], p[1], E.x, E.z), grp: 'ok', v: c.zor === 'kolay' ? 150 : 185, ad: 'Gemisavar füze' }); e.gemiye = 1; c.ray(e, [[E.x, E.z, 40]], e.v0 = c.zor === 'kolay' ? 150 : 185, { agl: 40, don: 9 }); } }, her(c) { const E = GEMI.e; if (E) for (const e of G('ok')) if (e.alive && e.ray) { e.ray.p[0] = [E.x, E.z, 40]; e.ray.i = 0; if (hyp(e.x - E.x, e.z - E.z) < 190) { boom('agir', e.x, 25, e.z, 30); S.d.gv = (S.d.gv || 0) + 1; e.sayildi = 1; W.del(e); c.soz('l', S.d.gv > 1 ? 'Bir isabet daha! Yangın ekibi başında, dayanıyoruz!' : 'İsabet aldık! Güverte sağlam, yangın söndürülüyor!', 3); } } }, hed: [{ k: 'vur', grp: 'ok', txt: 'Gemiye gelen füzeleri düşür' }], soz: [[.5, 'g', 'Suyun üstünden füzeler geliyor, hedef Yakamoz! Önlerine geç!', 4], [9, 'l', 'Toplarımız hazır ama sen yakalarsan daha iyi uyuruz.']], sirada: 'Sırada: füzeleri atanlar' },
{ ad: 'Atanlar', kur(c) { c.grup('at', 'f35', 2, { at: c.on(10, 13500), y: 3000, skill: .38 }); }, hed: [{ k: 'vur', grp: 'at', txt: 'Füzeleri atan F-35\'leri düşür' }], soz: [[1, 'g', 'Füzeleri atanlar burada. İki F-35, dönüyorlar.'], [8, 'p', 'Çorbam yarım kaldı. Bunun hesabını soracağım.']], sonSoz: [['l', 'Yakamoz ayakta. Güvertede herkes sana el sallıyor.']] }
], son: [['l', 'Kapımız denizin ortasında ama hep açık.'], ['k', 'Mercan bizi beklemiyor. Güzel. Bir sonraki durak orası.']] },
{ id: 'g22', yan: 1, sonra: 'g08', bolum: 1, ad: 'Kardelen Nöbeti', alt: 'Yakıt hortumu takılıyken siren çalarsa ne yaparsın?', tod: 'gunduz', wx: 'parcali', yuk: YK.hava, zor: 3, sure: '7-9 dk', para: 10000, xp: 1200, yer: 'kardelen', kanat: ['y', 'p'], jet: ['f16', 'kaan', 'f35'], neden: 'Çabuk kalkan, bol hava füzesi taşıyan bir jet seç.', dusman: [['mig29', 3], ['su35', 2], ['bomber', 2]], ipuc: ['Siren çalınca bakım kendiliğinden kısalır.', 'Bombardıman uçakları üsse varmadan düşmeli.', 'Alarm kalkışında pist başına atlayabilirsin.'],
brif: [['k', 'Kardelen, Karanya\'daki tek pistimiz. Karın içinde bir avuç insan ve bir çaydanlık.'], ['y', 'Çaydanlık önemli.'], ['g', 'Karanya sessiz. Fazla sessiz. İn, yakıtını al ama kaskını çıkarma.']],
bas: { x: 39500, z: 5500, y: 3000, hdg: 45, kt: 420 }, merkez: 'kardelen', rota: [[39500, 5500], [55000, -10000]],
kur(c) { for (const [t, ad, f, r] of [['depo', 'Cephane deposu', -500, -420], ['yakit', 'Yakıt deposu', 100, -460], ['jenerator', 'Isıtma merkezi', 600, -420]]) { const p = c.kara(...usNok('kardelen', f, r)); c.yer('depo', t, p[0], p[1], { tr: 0, hp: 1.6, ad }); } },
kal: [{ k: 'koru', grp: 'depo', min: 1, txt: 'Kardelen\'i koru', neden: 'Kardelen\'in depoları yandı. Üssü boşaltıyoruz.' }, { k: 'koru', grp: 'depo', min: 3, opt: true, txt: 'Üç tesisin üçü de ayakta kalsın', kisa: 'Kardelen çiziksiz', kacti: 'Bir tesisi kaybettik. Kalanını koru.' }],
faz: [
{ ad: 'Kısa bir mola', canli: 1, muzik: 'devriye', hed: [{ k: 'us', us: 'kardelen', is: 'bakim', erken: 7, txt: 'Kardelen\'e in, bakıma gir' }], soz: [[1.5, 'k', 'Pisti karın içinde ararsan bulursun. Işıklarını senin için yaktılar.'], [9, 'y', 'Rüzgâr soldan. Dikkat.'], [18, 'g', 'Hava temiz görünüyor. İnişe devam.']], ipucu: '', sirada: 'Sırada: sessizlik uzun sürmeyecek' },
{ ad: 'Siren!', us: 'kardelen', canli: 1, muzik: 'savas', alarm(c, d) { d.kur = true; for (const e of G('ilk')) if (e.alive) d.e.push(e); }, kur(c) { c.grup('ilk', 'mig29', 3, { at: c.git('kardelen', 35, 30000), y: 3600, skill: .38 }); kapida(c, 'ilk'); if (!S.sessiz) try { US.baskin(3); } catch (e) { } }, hed: [{ k: 'us', us: 'kardelen', is: 'kalk', txt: 'Alarm kalkışı yap' }], soz: [[.5, 'g', 'Alarm! Dağların arkasından jetler çıktı! Kalk, hemen kalk!', 4], [7, 'k', 'Yer ekibi, hortumları sökün! O jet yerde vurulmayacak!']], her(c, t) { if (t > 70 && c.zor === 'zor' && !S.d.gel) { S.d.gel = 1; saliver(); } }, bit() { saliver(); }, sirada: 'Sırada: üssün göğü' },
{ ad: 'Üssün göğü', hed: [{ k: 'vur', grp: 'ilk', txt: 'Baskına gelen MiG-29\'ları düşür' }], soz: [[1, 'y', 'Üstündeyim. Sen soldakini al.'], [8, 'p', 'Çaydanlık kimde? Çaydanlığı koruyun!']], sirada: 'Sırada: ağır bombardıman uçakları' },
{ ad: 'Ağır misafirler', muzik: 'boss', kur(c) { const y = YER.kardelen; for (let i = 0; i < 2; i++) { const p = c.git('kardelen', 60 + i * 9, 21000 + i * 2500), e = c.hava('bomber', { at: p, y: 3400 + i * 150, hdg: 240, grp: 'agir', v: 150, hp: .7 }), b = usNok('kardelen', 100, -440); c.ray(e, [[b[0], b[1], 3000], [...cv(b[0], b[1], 240, 26000), 3400]], 150, { don: 4 }); e.at = 0; } c.grup('esk', 'su35', 2, { at: c.git('kardelen', 58, 22500), y: 4300, skill: .4 }); }, her(c) { const b = usNok('kardelen', 100, -440); for (const e of G('agir')) if (e.alive && hyp(e.x - b[0], e.z - b[1]) < 1100 && (e.at || 0) < 2 && T - (e.atT || -9) > 1.2) { e.at++; e.atT = T; darbe(e, 'depo', 190); } for (const e of G('agir')) if (e.alive && e.ray && e.ray.i > 0 && hyp(e.x - b[0], e.z - b[1]) > 15000) { e.sayildi = 1; W.del(e); c.soz('g', 'Bir bombardıman uçağı bombalarını bıraktı ve kaçtı.', 2); } }, hed: [{ k: 'vur', grp: 'agir', txt: 'Bombardıman uçaklarını durdur' }, { k: 'vur', grp: 'esk', txt: 'Su-35 korumaları düşür' }], soz: [[1, 'g', 'Asıl yük arkadan geliyor: iki ağır bombardıman uçağı, iki Su-35.'], [8, 'k', 'O bombalar Kardelen\'e düşmeyecek. Önce büyükler evlat.']], sonSoz: [['g', 'Temiz. Kardelen ayakta.'], ['y', 'Çaydanlık da.']] }
], son: [['k', 'Karın içinde açan çiçek işte budur. Kardelen Kule sana bir bardak ayırmış.']] },
{ id: 'g23', yan: 1, sonra: 'g14', bolum: 2, ad: 'Otoyolda Bir Pist', alt: 'Motor yanıyor, en yakın pist bir otoyol. Kamyonlar yol verdi.', tod: 'aksam', wx: 'acik', yuk: YK.karma, zor: 4, sure: '8-10 dk', para: 13000, xp: 1500, yer: 'kumyol', kanat: ['m'], jet: ['kaan', 'f22', 'su35'], neden: 'İki motorlu bir jet eve tek motorla da döner. Karma yük al.', dusman: [['j10', 2], ['tank', 2], ['zpt', 3], ['heli', 2], ['j35', 2]], ipuc: ['Arıza kartındaki düğmeye bas: önce yangını söndür.', 'Kumyol dar ama uzundur. Ortasına nişan al.', 'Oto pilot yaralı jeti de indirir.'],
brif: [['g', 'Zerhan içlerinde kısa bir devriye. Kumyol\'daki otoyol pistimizin üstünden geçeceksin.'], ['m', 'Otoyola mı ineceğiz? Hız sınırı var mı?'], ['k', 'Umarım gerek kalmaz. Ama yer ekibi orada, dinlenme tesisinin arkasında.']],
bas: { x: 47000, z: 60500, y: 3400, hdg: 215, kt: 430 }, merkez: 'kumyol', rota: [[47000, 60500], [32500, 85000]],
kal: [{ k: 'ozel', opt: true, txt: 'Yaralı jetle 60 puanlık iniş yap', kisa: 'Yaralı ama zarif', f() { if (S.inis) return S.inis.puan >= 60; } }, { k: 'topla', kac: 1, opt: true, txt: 'Topla bir düşman düşür' }],
faz: [
{ ad: 'Kısa devriye', muzik: 'savas', kur(c) { c.grup('j', 'j10', 2, { at: c.on(8, 12500), y: 3700, skill: .36, tam: 1 }); }, hed: [{ k: 'vur', grp: 'j', txt: 'Yolunu kesen J-10\'ları düşür' }], soz: [[1.5, 'g', 'İki J-10, tam yolunun üstünde.'], [8, 'm', 'Hız sınırını aşıyorlar! Ceza yazalım!']], sirada: 'Sırada: beklenmedik bir şey' },
{ ad: 'Yaralı', canli: 1, muzik: 'boss', kur(c) { if (S.sessiz) return; const m = W.me; boom('hava', m.x + 12, m.y - 6, m.z + 10, 14); BUS.emit('hit', { e: m, by: null, pts: 30, why: 'ucaksavar' }); m.hp = Math.min(m.hp, c.zor === 'kolay' ? .55 : .42); if (typeof ARIZA !== 'undefined') { try { ARIZA.boz(m, 'yangin'); ARIZA.boz(m, 'hidrolik'); if (c.zor !== 'kolay') ARIZA.boz(m, 'kacak'); } catch (e) { } } }, hed: [{ k: 'us', us: 'kumyol', is: 'bakim', txt: 'Kumyol otoyol pistine in ve onarım al' }], soz: [[.4, 'g', 'Yerden ateş! Vuruldun! Motorunda duman var!', 4], [6, 'k', 'Sakin ol evlat. Önce yangın, sonra pist. Kumyol tam altında sayılır.'], [15, 'm', 'Yanındayım! Seni bırakmam, otoyolu ben boşaltırım!']], sirada: 'Sırada: onarım ve yeni bir tehlike', bit(c) { if (S.sessiz && typeof ARIZA !== 'undefined') ARIZA.onar(W.me); } },
{ ad: 'Yoldan gelenler', us: 'kumyol', canli: 1, muzik: 'savas', kur(c) { const y = YER.kumyol, n = c.zor === 'kolay' ? 4 : 5; for (let i = 0; i < n; i++) { const a = c.kara(...c.git('kumyol', 62 + (i % 2) * 5, 11500 + i * 420)), e = c.yer('kol', i % 3 === 0 ? 'tank' : 'zpt', a[0], a[1], { ad: i % 3 === 0 ? 'Tank' : 'Zırhlı araç' }), h = brgOf(y.x, y.z, a[0], a[1]), s = cv(y.x, y.z, h, 2300 + i * 260); c.ray(e, [s], 0, { yer: true, don: 30, dur: 1, son(q) { q.ray.v = 0; } }); } }, her(c, t) { if (t > 120 || S.gecT) for (const e of G('kol')) if (e.ray && !e.yurudu) { e.yurudu = 1; e.ray.v = 11; } }, hed: [{ k: 'us', us: 'kumyol', is: 'kalk', txt: 'Otoyoldan kalk' }], soz: [[1, 'g', 'Doğudan bir zırhlı kol geliyor, hedefleri bu pist. Yarım saatleri var, senin daha az.'], [10, 'o', 'Yamalar tuttu, motor uyandı. Yalnız boyası biraz alacalı oldu.']], sirada: 'Sırada: zırhlı kol', bit() { for (const e of G('kol')) if (e.ray && !e.yurudu) { e.yurudu = 1; e.ray.v = 11; } } },
{ ad: 'Zırhlı kol', kur(c) { for (let i = 0; i < 2; i++) { const p = c.git('kumyol', 58 + i * 12, 12500), e = c.hava('heli', { at: p, y: 500, hdg: 240, grp: 'heli', v: 50 }), y = YER.kumyol; c.ray(e, [0, 120, 240].map(h => [...cv(p[0], p[1], h, 1800), 0]), 50, { agl: 170, loop: true, don: 12 }); } }, hed: [{ k: 'vur', grp: 'kol', txt: 'Kumyol\'a giden zırhlıları durdur' }, { k: 'vur', grp: 'heli', opt: true, txt: 'Taarruz helikopterlerini düşür' }], soz: [[1, 'k', 'Zırhlılar piste varırsa yer ekibi kaçamaz. Durdur onları.'], [9, 'm', 'Otoyolda tank mı olur? Geçiş ücreti ödediler mi?']], sirada: 'Sırada: son jetler' },
{ ad: 'Son jetler', kur(c) { c.grup('son', 'j35', 2, { at: c.on(0, 13000), y: 3400, skill: .42 }); }, hed: [{ k: 'vur', grp: 'son', txt: 'Yardıma gelen J-35\'leri düşür' }], soz: [[1, 'g', 'İki J-35, kolu kurtarmaya geldi. Geç kaldılar ama sana gelirler.']], sonSoz: [['o', 'Kumyol sakin. Dinlenme tesisinde ayran hazır, benden.']] }
], son: [['k', 'Yanan jetle otoyola indin, onarıp geri savaştın. Bunu derslerde anlatacaklar.']] },
{ id: 'g24', yan: 1, sonra: 'g16', bolum: 2, ad: 'Akrebin Yuvası', alt: 'Bir jet, iki sefer. Önce gözlerini kör et, sonra yuvasını dağıt.', tod: 'ikindi', wx: 'parcali', yuk: YK.sead, zor: 4, sure: '9-12 dk', para: 14000, xp: 1650, yer: 'depo', kanat: ['p', 'z'], jet: ['f35', 'su35', 'kaan'], neden: 'İlk seferde radar avcısı, ikincide güdümlü bomba. Üste yük değiştireceksin.', dusman: [['radar', 1], ['sam_u', 1], ['sam_k', 2], ['cephane', 3], ['j20', 1]], ipuc: ['Bataryalar susmadan depolara yaklaşma.', 'Kumyol\'da yer ekibi bomba yükünü kendisi hazırlar.', 'Uzun yolları atlayabilirsin.'],
brif: [['k', 'Akrep Cephaneliği. Pakt\'ın bütün füzeleri oradan çıkıyor.'], ['g', 'Savunması kalın. Tek seferde hem bataryaları hem depoları vuracak yük taşıyamazsın.'], ['o', 'İki sefer yapacaksın. Aradaki değişimi bana bırak, pit ekibi gibi çalışırım.']],
bas: { x: 66000, z: 95500, y: 4200, hdg: 100, kt: 440 }, merkez: 'depo', rota: [[66000, 95500], [92000, 100000], [32500, 85000], [92000, 100000]],
kur(c) { const p = P('depo'); c.savunma('sam', 'depo', [['sam_u', 280, 2300], ['sam_k', 330, 1700], ['sam_k', 230, 1600]]); const r = c.kara(...cv(p[0], p[1], 300, 1200)); c.yer('sam', 'radar', r[0], r[1], { ad: 'Akrep radarı' }); for (const [t, ad, b, d] of [['cephane', 'Füze deposu', 20, 350], ['cephane', 'Cephane deposu', 140, 380], ['komuta', 'Depo komutası', 255, 330]]) { const a = c.kara(...cv(p[0], p[1], b, d)); c.yer('yuva', t, a[0], a[1], { ad, hp: .9 }); } },
kal: [{ k: 'sure', sn: 660, opt: true, txt: '11 dakikada bitir (üs molası sayılmaz)', kisa: 'Hızlı iki sefer' }, { k: 'temiz', opt: true, txt: 'Sivillere zarar verme', kisa: 'Temiz iş' }],
faz: [
{ ad: 'Birinci sefer', muzik: 'savas', hed: [{ k: 'vur', grp: 'sam', txt: 'Bataryaları ve radarı sustur' }], soz: [[1.5, 'g', 'Bataryalar açık, seni arıyorlar. Radar avcısı füzeler tam onlara göre.'], [9, 'z', 'Üç batarya, bir radar. Öncelik sıralaması yapıldı.']], sonSoz: [['g', 'Akrep kör oldu. Şimdi yuva için bomba lazım.']], sirada: 'Sırada: Kumyol\'da yük değişimi' },
{ ad: 'Yük değişimi', canli: 1, muzik: 'devriye', hed: [{ k: 'us', us: 'kumyol', is: 'bakim', txt: 'Kumyol\'a in, bomba yükü al' }], soz: [[1, 'k', 'Kumyol\'a dön. Pit ekibi güdümlü bombaları hazırladı.'], [10, 'p', 'Sen in, ben yuvanın üstünde tur atarım. Manzara güzel.']], her(c) { const v = usV(); if (v && !S.d.sp && /teker|taksi|park|bakim/.test(v.ph)) { S.d.sp = 1; const n = W.me.J.ic + W.me.J.dis; try { US.siparis({ yuk: YK.yer.slice(0, n) }); } catch (e) { } } }, sirada: 'Sırada: ikinci sefer' },
{ ad: 'Yeniden havaya', us: 'kumyol', canli: 1, kur(c) { if (!W.me.sil.list.some(w => w.id === 'hassas' && w.n > 0) && (S.dev || S.kontrol)) { const n = W.me.J.ic + W.me.J.dis, k = mkJet(W.me.type, { yuk: YK.yer.slice(0, n) }); W.me.sil.list = k.sil.list; W.me.sil.sec = 0; } }, hed: [{ k: 'us', us: 'kumyol', is: 'kalk', txt: 'Kumyol\'dan kalk' }], soz: [[1, 'o', 'Bombalar takılı, pimler çekili, camı da sildim. Haydi bakalım.']], sirada: 'Sırada: Akrep Cephaneliği' },
{ ad: 'İkinci sefer', muzik: 'savas', hed: [{ k: 'vur', grp: 'yuva', txt: 'Akrep Cephaneliği\'ni yok et' }], soz: [[1, 'g', 'Depolar işaretli. Yolu atlayabilirsin, bataryalar sustu.'], [10, 'k', 'Üç bina. Hepsi gidince Pakt\'ın rafları boşalır.']], sirada: 'Sırada: yuvanın bekçisi' },
{ ad: 'Yuvanın bekçisi', muzik: 'boss', kur(c) { c.grup('bekci', ['j20', 'j35'], 2, { at: c.git('depo', 40, 14000), y: 3800, skill: .44 }); }, hed: [{ k: 'vur', grp: 'bekci', txt: 'Geç kalan bekçileri düşür' }], soz: [[1, 'g', 'Bekçiler döndü. Biri J-20, uzaktan ateş eder.'], [8, 'p', 'Yuvaları yok artık. Biraz kızgınlar.']], sonSoz: [['g', 'Akrep Cephaneliği haritadan silindi.']] }
], son: [['o', 'İki sefer, tek çizik yok. Yani umarım yok. İnince bakarım.'], ['k', 'Serap\'a giden yol açıldı evlat.']] }
];
for (const g of EKG) GOREV.splice(GOREV.findIndex(q => q.id === g.sonra) + 1, 0, g);
const cub = () => dokun() ? (typeof UI !== 'undefined' && UI.opt && UI.opt.solak ? 'Sağ' : 'Sol') + ' başparmağınla ekranı sürükle' : tus('cubuk') + ' ile yönlendir';
const HEMEN = {
id: 'hemen', ad: 'Hemen savaş', tod: 'gunduz', wx: 'parcali', yuk: ['isi', 'isi', 'isi', 'isi', 'radar', 'radar', 'radar', 'radar'], atlamaz: true, merkez: 'liman0',
bas: { x: -106000, z: 60000, y: 4100, hdg: 35, kt: 450 },
faz: [
{ ad: 'İlk hedef', muzik: 'savas', sabir: 100,
kur(c) { const a = c.on(1.5, 1900), e = c.jet('mig29', { at: a, y: W.me.y + 25, hdg: W.me.hdg, kt: 380, grp: 'ilk', rol: 'ray', hp: .5 }); e.yem = 1; e.kukla = W.me.hdg; c.ray(e, [[...c.on(1.5, 60000), W.me.y + 40]], 200, { don: 5, tir: 8 }); },
her(c, t) { const e = G('ilk')[0], m = W.me; if (!e || !e.alive || !e.ray) return; const d = dist(e, m); if (d > 6500) { const q = c.on(4, 2400); e.kukla = m.hdg; Object.assign(e.ray, { x: q[0], z: q[1], y: Math.max(m.y, gy(...q) + 500), h: m.hdg }); return; } e.ray.v = clamp(m.tas * (d < 700 ? 1.06 : d < 1500 ? .9 : d < 3000 ? .7 : .5), 120, 330); const h = e.kukla + Math.sin(t * .22) * 16; const q = cv(e.x, e.z, h, 9000); e.ray.p[0] = [q[0], q[1], clamp(e.y + (m.y - e.y) * .5, 3850, 5600) + Math.sin(t * .3) * 80]; e.ray.i = 0; if (t > 45) e.hpMax = Math.min(e.hpMax, 26); },
hed: [{ k: 'vur', grp: 'ilk', txt: 'Önündeki MiG-29\'u düşür', odul: 0 }],
soz: [[.6, 'g', 'Hoş geldin! Önündeki MiG-29 düşman. Seni daha görmedi.'], [7, 'g', 'Burnunu ona çevir, kilit sesi gelince ateş et.'], [30, 'g', 'Acele yok. İşareti ortala, gerisini füze halleder.']], sirada: 'Sırada: karşılık veren bir düşman',
ipucu(c, I) { const m = W.me, K = m.kilit || {}, w = m.sil.list[m.sil.sec]; if (Math.abs(I.brg) > 14 || Math.abs((I.y - m.y) / Math.max(1, I.d)) > .3) return cub() + ': MiG-29 ' + yon(I.brg) + (I.y - m.y > 300 ? ', yukarıda' : I.y - m.y < -300 ? ', aşağıda' : ''); if (K.hedef === I.e && K.k === 'kilit') return 'Kilit tamam! Şimdi ' + bas('ates'); if (I.d < 1100) return 'Çok yakınsın, ' + tus('top') + ' ile topla da vurabilirsin'; return S.ft < 5 ? cub() + ', burnunu MiG-29\'a çevir' : 'Burnunu MiG-29 üstünde tut, kilit oturuyor'; }, sonSoz: [['g', 'İşte bu! İlk düşmanın düştü!']] },
{ ad: 'Karşılık veren', kur(c) { const e = c.jet('mig29', { at: c.on(12, 6500), y: W.me.y + 300, skill: .22, grp: 'iki', hp: .75 }); for (const w of e.sil.list) w.n = Math.min(w.n, 1); }, hed: [{ k: 'vur', grp: 'iki', txt: 'İkinci MiG-29\'u düşür' }], soz: [[.8, 'g', 'Biri daha geliyor! Bu seni gördü, dikkatli ol.'], [8, 'g', 'Füze uyarısı duyarsan {bas_flare} ve sert dön.']], sirada: 'Sırada: üçüncü düşman ve bir dost' },
{ ad: 'Yardım geldi', kur(c) { c.kanat('p'); c.grup('uc', ['j10', 'mig29'], 2, { at: c.on(-15, 8500), y: W.me.y + 400, skill: .28, hp: .85 }); }, hed: [{ k: 'vur', grp: 'uc', txt: 'Son düşmanları düşür' }], soz: [[.8, 'p', 'Ben Poyraz, sağ kanadındayım. Partiyi bensiz başlatmışsın.'], [7, 'g', 'Yeni düşmanlar önünde. İkiniz halledersiniz.']], sirada: 'Sonra: zafer' }
], son: [['k', 'Ben Albay Sarp. Seni izledim evlat. Şafak Filosu\'nda sana yer var.']]
};
const HYER = { liman0: 'Vatan kıyısı', bogaz: 'Kartal Boğazı', mercan: 'Mercan Üssü', marti: 'Martı Adası', baraj: 'Gümüş Barajı', buzul: 'Buzul Üssü', komuta1: 'Kuzey dağları', serap: 'Serap Gölü', petrol: 'Alkum', kanyon: 'Yılan Kanyonu', karargah: 'Pakt Karargâhı' };
function hizliM(cfg) {
const y = YER[cfg.yer] ? cfg.yer : 'bogaz', n = clamp(Math.round(num(cfg.dusman, 2)), cfg.yerHedef ? 0 : 1, 6), f = clamp(Math.round(num(cfg.dost, 0)), 0, 5), sk = cfg.beceri !== undefined ? clamp(cfg.beceri, .05, 1) : .45, hd = Math.round(R() * 8) * 45, all = Object.keys(JET), t = Array.isArray(cfg.dusmanTip) ? cfg.dusmanTip.filter(q => JET[q]) : JET[cfg.dusmanTip] ? [cfg.dusmanTip] : []; const tip = t.length ? t : (ULKE[YER[y].u].jet || all.filter(q => q !== 'kaan')); const kar = cfg.dusmanTip === 'karisik' ? all.filter(q => q !== 'kaan').sort(() => R() - .5) : tip;
const F = []; if (n) F.push({ ad: n > 1 ? 'Hava savaşı' : 'Düello', muzik: 'savas', kur(c) { const g = c.grup('d', kar, n, { at: c.on(0, 11000), y: W.me.y + 300, skill: sk, tam: true }); for (const e of g) if (e.sil) for (const w of e.sil.list) w.n = Math.min(w.n, KAR.zorluk === 'kolay' ? 1 : 4); }, hed: [{ k: 'vur', grp: 'd', txt: n > 1 ? n + ' düşman jetini düşür' : 'Düşman jetini düşür' }], soz: [[1, 'g', n > 1 ? 'Düşman grubu tam karşında. Ateş serbest.' : 'Tek düşman, tam karşında. Ateş serbest.']], sirada: cfg.yerHedef ? 'Sırada: yer hedefleri' : 'Son düşman düşünce savaş biter' });
if (cfg.yerHedef) F.push({ ad: 'Yer saldırısı', muzik: 'savas', kur(c) { c.savunma('hs', y, [['sam_k', hd, 1500], ['aaa', hd + 120, 1100], ['aaa', hd + 240, 1100]]); c.savunma('yer', y, [['komuta', hd + 60, 300], ['depo', hd + 150, 420], ['yakit', hd + 210, 500], ['radar', hd + 300, 600]]); }, hed: [{ k: 'vur', grp: 'yer', txt: 'Yer hedeflerini yok et' }, { k: 'vur', grp: 'hs', opt: true, txt: 'Hava savunmasını sustur' }], soz: [[1, 'g', 'Yer hedefleri işaretlendi. Hava savunmasına dikkat.']], sirada: 'Hedefler bitince savaş biter' });
return { id: 'hizli', ad: HYER[y] || YER[y].ad, tod: cfg.tod || 'gunduz', wx: cfg.wx || 'parcali', yuk: cfg.yerHedef ? YK.karma : YK.hava, merkez: y, kanat: ['p', 'm', 'y', 'z', 'u'].slice(0, f), bas: () => { const p = YER[y], q = cv(p.x, p.z, hd + 180, 12500); return { x: q[0], z: q[1], y: 3000, hdg: hd, kt: 450, alt: 1200 }; }, kal: [{ k: 'temiz', opt: true, txt: 'Sivillere zarar verme', kisa: 'Temiz savaş', odul: 200 }], faz: F };
}
function serbestM(cfg) {
const id = YER[cfg.us || cfg.yer] && YER[cfg.us || cfg.yer].k === 'us' || (cfg.us || cfg.yer) === 'poyraz' ? cfg.us || cfg.yer : 'anka', g = id === 'poyraz', sis = { gor: 0 };
const f = { ad: 'Serbest uçuş', muzik: 'devriye', canli: 1, sonsuz: 1, kur(c) { if (!cfg.hava && usVar()) usteKoy(id, { siper: cfg.siper !== false }); else { usSahne(id); if (cfg.hava && g && typeof GEMI !== 'undefined' && GEMI.e) { const q = cv(GEMI.e.x, GEMI.e.z, GEMI.e.hdg + 180, 12000); init(W.me, { x: q[0], z: q[1], y: 900, hdg: GEMI.e.hdg, kt: 320, alt: 500 }); } } }, hed: [], soz: cfg.hava ? [[1.5, 'g', 'Bugün düşman yok, görev yok. Gökyüzü senin.'], [9, 'g', 'İnmek istersen en yakın üs seni bekliyor.']] : [[1.5, 'o', 'Bugün kimse seni kovalamıyor. Uç, in, kalk, canın ne isterse.'], [12, 'g', 'Hava sahası sakin. Yakamoz da denizde, uğrarsan sevinirler.']], ipucu: (c, I) => { const o = OPS_.usOneri; return o ? 'Serbest uçuş. En yakın üs ' + o.kisa + ' ' + yon(wrap180(brgOf(W.me.x, W.me.z, o.x, o.z) - W.me.hdg)) + ', ' + km(o.d) : 'Serbest uçuş. Gökyüzü senin'; } };
return { id: 'serbest', ad: 'Serbest uçuş', tod: cfg.tod || 'gunduz', wx: cfg.wx || 'parcali', yuk: YK.hava, merkez: g ? 'fener' : id, gemi: g ? [-56000, -34000, 20, 18] : 1, donusYok: 1, sahneO: { tr: 0 }, sonsuz: true, kanat: (cfg.dost ? ['p', 'm', 'y'] : []).slice(0, cfg.dost | 0), bas() { const y = YER[id] || YER.fener, h = y.hdg || 0, q = cv(y.x, y.z, h + 180, 12000); return { x: q[0], z: q[1], y: Math.max(gy(...q), gy(y.x, y.z)) + 900, hdg: h, kt: 320, alt: 500 }; },
kal: [{ k: 'ozel', opt: true, txt: 'Bir piste yumuşak in (70 puan)', kisa: 'Yumuşak iniş', odul: 300, f: () => S.inis && S.inis.puan >= 70 ? true : undefined }, { k: 'ozel', opt: true, txt: 'Yakamoz\'a uğra', kisa: 'Denizdeki ev', odul: 400, f: () => S.usG && S.usG.poyraz ? true : undefined }, { k: 'ozel', opt: true, txt: 'Aynı uçuşta üç ayrı üsse in', kisa: 'Gezgin', odul: 600, f(c, o) { const n = Object.keys(S.usG || {}).length; o.p = n / 3; return n >= 3 ? true : undefined; } }], faz: [f] };
}
const FG = () => typeof MANEVRA !== 'undefined' && !!MANEVRA.yap, figAd = id => (MANEVRA.F && MANEVRA.F[id] || { ad: id }).ad, not10 = v => nfmt(v, 1);
const FSOZ = { takla: 'figTakla', tono: 'figTono', dort: 'figTono', fici: 'figDiger', immel: 'figImmel', split: 'figSplit', kobra: 'figKobra' };
function onFigur(d) {
if (!S || !d || d.e !== W.me || S.tur === 'menu' || S.bitti) return; const I = KAR.ist, gos = S.tur === 'gosteri', p0 = S.figP || 0, p = Math.min(d.puan, Math.max(0, (S.tur === 'gorev' ? 900 : 2500) - p0));
I.figur++; I.fig[d.id] = (I.fig[d.id] || 0) + 1; if (!d.oto) I.figEl++; if (d.zincir > I.enZincir) I.enZincir = d.zincir; S.figP = p0 + p; if (p && !gos) puanla(p, d.ad, true); S.sonIs = T;
if (S.d.ak) { okulFigur(d); return; } if (gos) { gosFigur(d); return; }
if (T - (soguk.fig0 === undefined ? -99 : soguk.fig0) < (S.tur === 'serbest' ? 13 : 20) || T - (soguk.figK || -99) < 6) return; soguk.fig0 = T;
const ev = !d.oto && d.ra < 140 && R() < .7 ? 'figAlcak' : d.zincir > 2 && R() < .75 ? 'figZincir' : !d.oto && d.temiz > .9 && R() < .6 ? 'figKusursuz' : !d.oto && d.temiz < .42 ? 'figDaginik' : FSOZ[d.id] || 'figDiger'; laf(ev, 1);
}
function onKurtul(d) { if (!S || !d || d.e !== W.me || S.bitti || S.tur === 'menu') return; const f = d.k === 'fuze'; soguk.figK = T; if (f) { KAR.ist.figFuze++; soguk.kurtuldu = T; } else KAR.ist.figTakip++; if ((S.krN = (S.krN || 0) + 1) < 9) puanla(f ? 150 : 100, f ? 'Son saniye ' + d.ad.toLocaleLowerCase('tr') : 'Peşindekini silkeledin'); for (let i = RAD.q.length - 1; i >= 0; i--) if (SOZ.kurtuldu.some(l => l.t === RAD.q[i].txt)) RAD.q.splice(i, 1); lafS(f ? 'figFuze' : 'figTakip', 12, 2); }
const yukari = () => { const t = typeof UI !== 'undefined' && UI.opt && UI.opt.ters; return dokun() ? 'çubuğu sonuna kadar ' + (t ? 'aşağı' : 'yukarı') + ' it ve tut' : kol() ? 'sol çubuğu sonuna kadar ' + (t ? 'it' : 'çek') + ' ve tut' : (t ? 'S' : 'W') + ' tuşunu basılı tut'; };
const ikiKez = () => { const t = typeof UI !== 'undefined' && UI.opt && UI.opt.ters; return dokun() ? 'çubuğu iki kez ' + (t ? 'aşağı' : 'yukarı') + ' it' : kol() ? 'sol çubuğu iki kez ' + (t ? 'it' : 'çek') : (t ? 'S' : 'W') + ' tuşuna iki kez hızlı bas'; }, ikiYana = () => dokun() ? 'çubuğu iki kez yana it' : kol() ? 'sol çubuğu iki kez yana it' : 'D tuşuna iki kez hızlı bas';
const yana = () => dokun() ? 'çubuğu dış halkaya itip tut' : kol() ? 'sol çubuğu sonuna kadar yana it' : FDM.assist === 'kolay' ? 'D tuşuna iki kez hızlı bas' : 'D tuşunu basılı tut', carkSec = () => (dokun() ? 'MANEVRA düğmesini basılı tut' : kol() ? 'LB ve RB tuşlarına birlikte bas' : tus('figur') + ' tuşuna bas') + ', listeden seç', dokunma = () => dokun() || kol() ? 'çubuğa dokunma' : 'tuşlara dokunma';
const NASIL = { tono: ikiYana, takla: ikiKez, immel: () => yukari() + ', sırtüstü kalınca ' + yana(), split: () => yana() + ', sırtüstü kalınca ' + yukari() };
function figIpucu(id) { const o = MANEVRA.on; OPS_.istenen = id; OPS_.istenenT = W.t; /* UI puts this figure on the button */ if (o) return o.ad + ' çiziliyor, ' + dokunma(); const n = MANEVRA.neden(id); if (n) return n; return figAd(id) + ': ' + (NASIL[id] && (S.ft + 2) % 15 < 8 ? NASIL[id]() : dokun() ? (q => q ? String(q.kisa || q.ad).toLocaleUpperCase('tr') + ' düğmesine dokun' : carkSec())(MANEVRA.LISTE.find(q => q.id === id)) : carkSec()); }
const eli = () => T - (S.girT || 0) > 2.5; // the player's hand is off the stick
const OKSOZ = { tono: [[.35, 'Kanat iner, gök döner, burun kaymaz.']], takla: [[.1, 'Çekiyoruz. Bir süre yalnız gökyüzü göreceksin.'], [.42, 'Tepedeyiz, baş aşağı. Ufku başının üstünde ara.'], [.7, 'Şimdi iniş. Hız geri geliyor, çekmeyi bırakmıyoruz.']] };
const okul = (id, goster) => ({ ad: figAd(id), canli: 1, kur() { S.d.ak = { id, st: goster ? 0 : 2, t: 0, d: 0 }; W.me.fuel = Math.max(W.me.fuel, W.me.J.fuel * .5); W.me.dumanG = 1; W.me.dumanRenk = 0xff5a3c; }, her() {
const a = S.d.ak; a.t += H5; if (MANEVRA.on && a.st === 1) { const L = OKSOZ[id], p = MANEVRA.on.p; while (L && (a.sz | 0) < L.length && p >= L[a.sz | 0][0]) { radyo('o', L[a.sz | 0][1], 2, 4); a.sz = (a.sz | 0) + 1; } } if (a.st === 3) return; if (a.st === 0 && a.t > 6.5 && !MANEVRA.on) { if (a.t > 22) { a.st = 2; a.t = 0; return; } if (MANEVRA.yap(id, 1) === true) { a.st = 1; a.t = 0; } }
else if (a.st === 1 && a.t > 70) { a.st = 2; a.t = 0; }
else if (a.st === 2 && !MANEVRA.on && eli() && a.t > 21 + a.d * 12) { a.d++; if (MANEVRA.yap(id, 1) === true && !a.yr) { a.yr = 1; C.soz('o', 'Gel, bunu beraber çizelim. Elini çubuktan çek, izle.', 3); } }
if (a.st === 2 && a.t > 110) { a.st = 3; C.soz('o', 'Bunu serbest uçuşta bol bol denersin. Hadi, devam edelim.', 3); } } });
const okulHed = (id, txt) => [{ k: 'ozel', txt, f(c, o) { const a = S.d.ak; o.p = a && a.id === id ? a.st === 3 ? 1 : MANEVRA.on ? MANEVRA.on.p : 0 : 0; if (a && a.id === id && a.st === 3 && !MANEVRA.on) return true; } }];
const okulIp = id => () => { const a = S.d.ak; if (!a) return ''; if (a.st === 1) return 'Usta Bora gösteriyor, sen izle'; if (a.st === 0) return MANEVRA.neden(id) || 'Birazdan Usta Bora gösterecek'; return figIpucu(id); };
function okulOlay(d) { const a = S.d.ak; if (d.k === 'kes' && a.st === 1) { a.st = 2; a.t = 0; C.soz('o', 'Kumandayı aldın, güzel. O zaman sen yap.', 3); } }
function okulFigur(d) {
const a = S.d.ak; if (a.id === 'zincir') { a.n = (a.n || 0) + 1; a.enz = Math.max(a.enz || 0, d.zincir); return; }
if (a.st === 0 && d.id === a.id) { a.st = 3; C.soz('o', 'Beni beklemedin bile! Oldu ama, hem de güzel oldu. Geçelim.', 3); return; }
if (a.st === 1 && d.id === a.id) { a.st = 2; a.t = 0; C.soz('o', a.id === 'tono' ? 'Burnu hiç kaymadı. Şimdi sen: ' + ikiYana() + '.' : 'Tam bir çember. Sıra sende: ' + ikiKez() + '.', 3); return; }
if (a.st === 2 && (d.id === a.id || a.id === 'tono' && (d.id === 'dort' || d.id === 'fici'))) { a.st = 3; C.soz('o', a.yr && d.oto ? 'Beraber yaptık, sayılır. Elin alıştı bile.' : d.temiz > .85 ? 'Tertemiz! Bunu bugün mü öğrendin gerçekten?' : d.temiz > .5 ? 'Güzel oldu. Her tekrarda biraz daha yuvarlak.' : 'Oldu işte. Dağınık ama senin.', 3); if (!d.oto) puanla(100, 'Kendi elinle'); }
else if (a.st === 2) C.not(d.ad + ' de güzeldi, ama sıra ' + figAd(a.id) + ' figüründe', 'bilgi');
}
const TKN = 300, TKK = 16;
function takimKur(ks) {
const m = W.me, L = [], Y = [[-1, -.06, .02, 13], [1, -.06, .02, 13], [2, -.1, .02, 27], [-2, -.1, .02, 27]] /* a little ahead on both sides: the player sees his team all the time */, sp = Math.max(17, m.J.span * 1.35), RK = [0xffffff, 0xffffff, 0x2ab8c8, 0xffc83c, 0xffc83c]; ks.forEach((k, i) => {
const y = Y[i % Y.length], e = mkJet(k === 'z' ? 'kizil' : m.type, { tr: 0, yuk: [], ad: KISI[k].ad, pilotAd: KISI[k].ad, skill: .6 }); e.kisi = k; e.liv = m.liv; e.hpMin = .5; init(e, { x: m.x + y[0] * 500, y: m.y - 60, z: m.z + y[2] * 500, hdg: m.hdg, kt: Math.max(300, m.ias || 380), alt: 150 }); e.ray = { iz: 1 }; e.ai = null; e.tk = { ox: y[0] * sp, oy: y[1] * sp, dt: y[2], fx: y[3], u: 1, a: i, F: [0, 0, 1] }; e.dumanRenk = RK[i % RK.length]; e.dumanG = 0; S.kanat.push(e); koy(e, 'kanat'); L.push(e); });
m.dumanRenk = 0xe8402c; S.tk = { L, b: new Float64Array(TKN * TKK), n: 0, U: [0, 1, 0], ac: 0, pat: 0, t: 0, dm: 0, gel: 0, rt: 0 };
}
const tA = [0, 0, 0], tB = [0, 0, 0], tQ = [0, 0, 0, 1];
function takimTik(dt) {
const K = S.tk, m = W.me, U = K.U; if (!m || !m.alive || !m.F) return; K.t += dt; const V = Math.max(40, hyp(m.vx, m.vy, m.vz)), hx = m.vx / V, hy = m.vy / V, hz = m.vz / V;
let d = U[0] * hx + U[1] * hy + U[2] * hz; U[0] -= hx * d; U[1] -= hy * d; U[2] -= hz * d; let l = hyp(U[0], U[1], U[2]) || 1; U[0] /= l; U[1] /= l; U[2] /= l;
K.sak = Math.abs(hy) < .45 && Math.abs(m.rol) < 70 ? K.sak + dt || dt : 0; if (K.sak > .25 || Math.abs(hy) < .6 && U[1] > .2) { const Hx = -hy * hx, Hy = 1 - hy * hy, Hz = -hy * hz, c = Hx * U[0] + Hy * U[1] + Hz * U[2], s = (U[1] * Hz - U[2] * Hy) * hx + (U[2] * Hx - U[0] * Hz) * hy + (U[0] * Hy - U[1] * Hx) * hz, an = Math.atan2(s, c), w = clamp(an * 1.6, -1.1, 1.1) * dt, cw = Math.cos(w), sw = Math.sin(w), Cx = hy * U[2] - hz * U[1], Cy = hz * U[0] - hx * U[2], Cz = hx * U[1] - hy * U[0]; U[0] = U[0] * cw + Cx * sw; U[1] = U[1] * cw + Cy * sw; U[2] = U[2] * cw + Cz * sw; }
const b = K.b, i = (K.n % TKN) * TKK; b[i] = m.x; b[i + 1] = m.y; b[i + 2] = m.z; b[i + 3] = hx; b[i + 4] = hy; b[i + 5] = hz; b[i + 6] = U[0]; b[i + 7] = U[1]; b[i + 8] = U[2]; b[i + 9] = m.q[0]; b[i + 10] = m.q[1]; b[i + 11] = m.q[2]; b[i + 12] = m.q[3]; b[i + 13] = m.thrN || .8; b[i + 14] = m.ab || 0; b[i + 15] = V; K.n++;
if (K.pat) K.pat += dt; for (const e of K.L) { if (!e.alive) continue; const t = e.tk; t.u = K.pat ? 1 : Math.max(0, t.u - dt / 9);
const bk = clamp(Math.round((t.dt + t.u * t.u * .9) / dt), 1, Math.min(TKN - 1, K.n - 1)); if (K.n < 2) continue; const j = ((K.n - 1 - bk) % TKN) * TKK, X = b[j + 3], Y = b[j + 4], Z = b[j + 5], ux = b[j + 6], uy = b[j + 7], uz = b[j + 8], rx = Y * uz - Z * uy, ry = Z * ux - X * uz, rz = X * uy - Y * ux; // right = h x u
const w = t.u * t.u * (3 - 2 * t.u), nf = Math.sin(K.t * .9 + t.a * 2.1) * .5; let ox = t.ox * (1 + w * 26) + nf, oy = t.oy * (1 + w * 8) + Math.cos(K.t * .7 + t.a) * .4 - w * 60, vo = 0, wo = 0;
if (K.pat) { const n = K.L.length, a = (n > 1 ? t.a / (n - 1) - .5 : .5) * 2.6, s = K.pat, D = s < 7 ? 15 * s * s : 735 + 210 * (s - 7), v = Math.min(210, 30 * s); vo = Math.sin(a) * v; wo = Math.cos(a) * v * .55; ox += Math.sin(a) * D; oy += Math.cos(a) * D * .55; }
const ff = t.fx * (1 - w) + (K.pat ? Math.min(120, K.pat * 25) : 0); let x = b[j] + rx * ox + ux * oy + X * ff, y = b[j + 1] + ry * ox + uy * oy + Y * ff, z = b[j + 2] + rz * ox + uz * oy + Z * ff; const g = Math.max(0, gy(x, z)) + 22; if (y < g) y = g; const px = e.x, py = e.y, pz = e.z, vv = b[j + 15];
if (t.v) { e.vx = (x - px) / dt; e.vy = (y - py) / dt; e.vz = (z - pz) / dt; const q = hyp(e.vx, e.vy, e.vz); if (q > 700) { e.vx *= vv / q; e.vy *= vv / q; e.vz *= vv / q; } } t.v = 1; e.x = x; e.y = y; e.z = z;
if (K.pat) { // out of the leader's way: nose along the own path, belly to the outside
const fx = X * vv + rx * vo + ux * wo, fy = Y * vv + ry * vo + uy * wo, fz = Z * vv + rz * vo + uz * wo, fl = hyp(fx, fy, fz) || 1; eksenQ(fx / fl, fy / fl, fz / fl, rx * vo + ux * (wo + 25), ry * vo + uy * (wo + 25), rz * vo + uz * (wo + 25), tQ); const k = Math.min(1, dt * 3), s = e.q[0] * tQ[0] + e.q[1] * tQ[1] + e.q[2] * tQ[2] + e.q[3] * tQ[3] < 0 ? -1 : 1; for (let c = 0; c < 4; c++) e.q[c] += (tQ[c] * s - e.q[c]) * k; Q.norm(e.q);
} else { const s = e.q[0] * b[j + 9] + e.q[1] * b[j + 10] + e.q[2] * b[j + 11] + e.q[3] * b[j + 12] < 0 ? -1 : 1; for (let c = 0; c < 4; c++) e.q[c] = b[j + 9 + c] * s; }
Q.att(e); e.tas = vv; e.mach = vv / AIR.a(e.y); e.ias = vv / KT * Math.sqrt(AIR.rho(e.y)); e.alt = e.y / FT; e.ra = e.y - gy(e.x, e.z); e.thrN = b[j + 13]; e.ab = b[j + 14]; e.hp = 1; e.dumanG = K.dm;
}
m.dumanG = K.dm;
}
function eksenQ(fx, fy, fz, ux, uy, uz, o) { const d = ux * fx + uy * fy + uz * fz; ux -= fx * d; uy -= fy * d; uz -= fz * d; const l = hyp(ux, uy, uz) || 1; ux /= l; uy /= l; uz /= l; const zx = -fx, zy = -fy, zz = -fz, xx = uy * zz - uz * zy, xy = uz * zx - ux * zz, xz = ux * zy - uy * zx, tr = xx + uy + zz; let s; if (tr > 0) { s = Math.sqrt(tr + 1) * 2; o[3] = .25 * s; o[0] = (uz - zy) / s; o[1] = (zx - xz) / s; o[2] = (xy - ux) / s; } else if (xx > uy && xx > zz) { s = Math.sqrt(1 + xx - uy - zz) * 2; o[3] = (uz - zy) / s; o[0] = .25 * s; o[1] = (ux + xy) / s; o[2] = (zx + xz) / s; } else if (uy > zz) { s = Math.sqrt(1 + uy - xx - zz) * 2; o[3] = (zx - xz) / s; o[0] = (ux + xy) / s; o[1] = .25 * s; o[2] = (zy + uz) / s; } else { s = Math.sqrt(1 + zz - xx - uy) * 2; o[3] = (xy - ux) / s; o[0] = (zx + xz) / s; o[1] = (zy + uz) / s; o[2] = .25 * s; } return o; }
const GOS = [
{ no: 1, ad: 'Sahil Selamı', alt: 'Zeytinli Limanı, güneşli sabah. Dört figür, iki kanat arkadaşı.', yer: 'liman0', eks: 4, tod: 'gunduz', wx: 'acik', ekip: ['p', 'm'], fig: ['tono', 'takla', 'fici', 'immel'], zor: 1 },
{ no: 2, ad: 'Anka Günü', alt: 'Anka Üssü, açık kapı günü. Beş figür, üç kanat arkadaşı.', yer: 'anka', eks: 70, tod: 'ikindi', wx: 'acik', ekip: ['p', 'm', 'y'], fig: ['bicak', 'takla', 'dort', 'immel', 'split'], zor: 2 },
{ no: 3, ad: 'Gün Batımı Finali', alt: 'Anka Üssü, altın saat. Altı figür, beş jetlik büyük ekip.', yer: 'anka', eks: 70, tod: 'aksam', wx: 'parcali', ekip: ['p', 'm', 'y', 'z'], fig: ['fici', 'immel', 'split', 'dort', 'kobra', 'sekiz'], zor: 3 }
];
const gosteriler = () => GOS.map(g => ({ program: g.no, ad: g.ad, alt: g.alt, yer: g.yer, tod: g.tod, wx: g.wx, zor: g.zor, ekip: g.ekip.length, figurler: g.fig.map(figAd), ort: KAR.gos[g.no] ? KAR.gos[g.no].ort / 10 : 0, kez: KAR.gos[g.no] ? KAR.gos[g.no].kez : 0, bitti: !!KAR.gos[g.no], cfg: { mod: 'gosteri', program: g.no } }));
const TANIT = {
tono: ['Şimdi bütün ekip aynı anda kendi ekseninde dönecek. Tono!', 'Sırada tono: bir tur, tek nefes!'], takla: ['Başınızı kaldırın: koca bir çember geliyor. Takla!', 'Sıradaki figür takla. Şapkanızı tutun!'], fici: ['Şimdi fıçı tonosu: görünmez bir fıçının içini dolanacaklar!', 'Fıçı tonosu geliyor, geniş ve tembel tembel!'],
immel: ['Yarım takla, üstte düzeliş: Immelmann! Yukarı bakın!', 'Sırada Immelmann. Gidip tepeden dönecekler!'], split: ['Şimdi yükseklerden süzülüş: Split-S!', 'Sırtüstü dönüp aşağıdan çıkacaklar. Split-S!'], bicak: ['Kanat yere dik, dümdüz: bıçak sırtı!', 'Şimdi jet yan yatacak ve öyle kalacak. Bıçak sırtı!'], dort: ['Dört duruşlu tono: tak, tak, tak, tak!', 'Saat gibi: dört duruşlu tono geliyor!'],
kobra: ['Ve kobra! Jet burnunu dikip havada duracak!', 'Nefesinizi tutun: kobra!'], sekiz: ['Büyük çizim geliyor: gökyüzüne yatık bir sekiz!', 'Son sürpriz: Küba sekizi, dumanla yazılmış!']
};
const gosOrt = g => g && g.n.length ? g.n.reduce((a, q) => a + q.not, 0) / g.n.length : 0, derece = o => o >= 9 ? 'altın' : o >= 8 ? 'gümüş' : o >= 6.5 ? 'bronz' : 'teşekkür';
const gosRapor = ok => { const g = S.d.gos || { n: [] }, o = gosOrt(g); return { program: S.M.program, ort: Math.round(o * 10) / 10, derece: ok ? derece(Math.round(o * 10) / 10) : '', notlar: g.n.map(q => ({ ad: q.ad, not: q.not, oto: q.oto })), rekor: !!S.rek }; };
const gosSon = () => { const o = gosOrt(S.d.gos); return o >= 9 ? 'Jüri ' + not10(o) + ' verdi. Çocuklar yarın pilot olmak istiyor, suçlusu sensin.' : o >= 8 ? 'Ortalama ' + not10(o) + '. Tribün adını ezberledi evlat.' : 'Ortalama ' + not10(o) + '. Alkış da not kadar değerlidir.'; };
function gosKapi(id) {
const g = S.d.gos, m = W.me, a = g.eks * D2R, ax = Math.sin(a), az = -Math.cos(a), s = (m.x - g.x) * ax + (m.z - g.z) * az, y = m.x + m.vx * 6, z = m.z + m.vz * 6, yn = (y - g.x) * ax + (z - g.z) * az > 0 ? 1 : -1, d = 1900; let h = 0; for (let i = -6; i <= 6; i++) h = Math.max(h, gy(g.x + ax * i * 900, g.z + az * i * 900)); const yk = id === 'split' ? 2900 : id === 'immel' || id === 'takla' || id === 'sekiz' ? 480 : 620, D0 = hyp(g.x + ax * yn * d - m.x, g.z + az * yn * d - m.z), gy_ = id === 'split' ? h + yk : clamp(m.y - D0 * .26, h + yk, h + 2600); /* a jet that is still high gets a gate it can reach in one shallow dive */
for (const e of G('gk').slice()) W.del(e); S.G.gk = []; g.gec = 0;
if (id === 'final') { /* the last gate stands on the way the jet already flies, turned a little towards the crowd */ const b = clamp(brg_(g), -35, 35) * Math.min(1, hyp(g.x - m.x, g.z - m.z) / 3000), yk_ = (m.hdg + b) * D2R, vx = Math.sin(yk_), vz = -Math.cos(yk_), L = 3400, x = m.x + vx * L, w = m.z + vz * L; return S.gk = C.halka('gk', x, w, Math.max(gy(x, w) + 620, h + 300, m.y - 750), Math.atan2(vx, -vz) / D2R, 220, 'Final kapısı'); }
const e = C.halka('gk', g.x + ax * yn * d, g.z + az * yn * d, gy_, g.eks + (yn > 0 ? 180 : 0), 190, 'Gösteri alanı'); S.gk = e; return e;
}
const gosIc = () => { const g = S.d.gos; return hyp(W.me.x - g.x, W.me.z - g.z); };
const brg_ = p => wrap180(Math.atan2(p.x - W.me.x, -(p.z - W.me.z)) / D2R - W.me.hdg);
function gosFaz(id, i, P_) {
return { ad: figAd(id), canli: 1, ara: 1.2, kur() { const g = S.d.gos; g.id = id; g.i = i; g.ok = 0; g.t = 0; g.den = g.dn = g.dt = g.yrd = 0; g.bh = -99; gosKapi(id); }, soz: [[.6, 'a', TANIT[id][(i + KAR.ist.ucus) % 2]]],
her() {
const g = S.d.gos, e = S.gk; if (g.ok) return; g.t += H5 * (MANEVRA.on ? .25 : 1); if (e && e.alive && dist(e, W.me) < e.r + (FDM.assist === 'kolay' ? 110 : 40)) { g.gec = 1; e.alive = false; W.del(e); C.ses('tamam'); BUS.emit('halka', e); puanla(60, 'Gösteri hattı', true); }
g.bh += H5; const ic = gosIc() < 6200; g.ic = ic ? (g.ic || 0) + H5 : 0; // the leader helps: hands off and nothing happens, the figure begins by itself
const zor_ = KAR.zorluk !== 'kolay' && FDM.assist !== 'kolay', oto = W.me.ai && W.me.ai.oto, bos_ = eli() && T - (S.girT || 0) > 6 && !zor_ && PILOT.oto, ned = MANEVRA.on ? null : MANEVRA.neden(id), alc = ned && /^(Alçak|Biraz yüksel)/.test(ned); g.alc = alc;
if (!MANEVRA.on && !oto && bos_ && (gosIc() > 4600 && yon(brg_(g)) !== 'tam önünde' || alc && g.t > 5)) { PILOT.oto(true, 'rota', { pts: [[g.x, g.z, Math.max(gy(g.x, g.z) + (id === 'split' ? 4300 : 1000), W.me.y - 900)]], kt: 430, dongu: 1, sert: 1 }); if (alc && ic) { if (!g.dt) { g.dt = 1; C.not('Jet yükseliyor, sonra figür başlayacak', 'bilgi'); } } else if (!g.dn) { g.dn = 1; C.not('Jet seni gösteri alanına çeviriyor', 'bilgi'); } }
if (ic && !MANEVRA.on && !ned && (oto ? gosIc() < 3600 : g.ic > 5 && g.t > (eli() ? 8 : zor_ ? 999 : 32) + g.den * 9)) { const el_ = !eli(); if (MANEVRA.yap(id, i & 1 ? -1 : 1) === true) { g.den++; if (el_) C.not('Elini çubuktan çek, figürü beraber çizelim', 'bilgi'); if (!g.yrd && R() < .6) radyo('p', 'Ekip lideri takip ediyor, figürü başlatıyorum.', 2); g.yrd = 1; } }
if (g.t > (zor_ ? 95 : 75) && !MANEVRA.on) gosNot({ id, ad: figAd(id), temiz: .1, oto: true, ra: 900, atla: 1 });
}, hed: [{ k: 'ozel', txt: figAd(id) + ' çiz', odul: 0, f(c, o) { const g = S.d.gos; o.e = S.gk && S.gk.alive && g.t < 18 ? S.gk : null; o.pos = o.e ? null : { x: g.x, z: g.z, y: W.me.y + (g.alc ? 900 : 0) }; o.isAd = 'Gösteri alanı'; o.p = MANEVRA.on ? MANEVRA.on.p : 0; if (g.id === id && g.ok) return true; } }],
gec: { ad: 'Alana atla', var() { const g = S.d.gos; return g.id === id && !g.ok && g.t > 1.5 && !MANEVRA.on && gosIc() > 5200; }, yap() { const g = S.d.gos, m = W.me, h = brgOf(g.x, g.z, m.x, m.z), q = cv(g.x, g.z, h, 3900), al = gy(g.x, g.z) + (id === 'split' ? 4400 : 1300); S.t += Math.max(0, gosIc() - 3900) / 230; if (m.ai && m.ai.oto && PILOT.oto) PILOT.oto(false); init(m, { x: q[0], z: q[1], y: clamp(m.y, al, al + 1500), hdg: h + 180, kt: 420 }); m.gearPos = 0; m.ctl.gear = 0; g.ic = 3; const K = S.tk; if (K) { K.n = 0; K.sak = 0; K.U[0] = K.U[2] = 0; K.U[1] = 1; for (const e of K.L) { e.tk.v = 0; e.tk.u = .5; } } C.not('Gösteri alanındasın', 'bilgi'); } }, ipucu: (c, I) => { const g = S.d.gos; if (g.ok) return 'Jüri not veriyor, alkışları dinle'; if (!MANEVRA.on && gosIc() > 6200) return 'Gösteri alanına dön: ' + yon(I.brg) + ', ' + km(I.d); return figIpucu(id); }, sirada: i + 1 < P_.fig.length ? 'Sırada: ' + figAd(P_.fig[i + 1]) : 'Sırada: büyük final' };
}
const ESD = { tono: ['dort', 'fici'], dort: ['tono'], fici: ['tono'], sekiz: [], takla: ['sekiz'] };
function gosFigur(d) { const g = S.d.gos; if (!g || !g.id || g.ok) return; if (d.id === g.id || (ESD[g.id] || []).includes(d.id)) gosNot(d); else { g.ek = Math.min(.5, (g.ek || 0) + .1); C.not('Serbest figür: ' + d.ad + '. Jüri gülümsedi', 'iyi'); if (R() < .4) lafS('gosOrta', 14, 1); } }
function gosNot(d) {
const g = S.d.gos; g.ok = 1; const r = gosIc(), yer = r < 2600 ? .35 : r < 6200 ? .35 - (r - 2600) / 3600 * .9 : -.7, al = d.ra < 420 && !d.atla ? .3 : 0; let v = (d.atla ? 5 : (d.oto ? 5.3 + 2.6 * d.temiz : 5.8 + 4.1 * d.temiz) + yer + al + (g.gec ? .2 : 0) + (d.id !== g.id ? -.6 : 0) - (d.oto && g.den ? .8 : 0) + (g.ek || 0)); g.ek = 0; v = clamp(v, 4, 10);
const J = []; for (let i = 0; i < 4; i++) J.push(clamp(Math.round((v + (R() - .5) * .7) * 2) / 2, 3, 10)); const n = Math.round(J.reduce((a, b) => a + b, 0) / 4 * 10) / 10; g.n.push({ ad: d.ad, id: d.id, not: n, oto: !!d.oto }); puanla(n * 60, d.ad); S.sonIs = T;
BUS.emit('juri', { not: n, juri: J, ad: d.ad, id: d.id, n: g.n.length, max: S.M.faz.length - 1, ort: gosOrt(g) }); C.not('Jüri: ' + J.map(q => nfmt(q, q % 1 ? 1 : 0)).join('  ') + '   Not ' + not10(n), n >= 8 ? 'iyi' : 'bilgi'); C.ses(n >= 8 ? 'alkis' : 'tamam'); C.ses('foto');
C.sonra(1, () => laf(d.atla ? 'gosZayif' : n >= 8 ? 'gosIyi' : n >= 6.5 ? 'gosOrta' : 'gosZayif', 2), true); if (n >= 9.3) C.sonra(4, () => radyo('j', 'Not ' + not10(n) + '. Kalemimizin mürekkebi bile alkışladı.', 2), true); else if (R() < .55) C.sonra(4.2, () => laf(!d.oto && d.temiz > .9 ? 'figKusursuz' : FSOZ[d.id] || 'figDiger', 1, S.kanat.map(e => e.kisi).join('')), true);
if (S.gk && S.gk.alive) { S.gk.alive = false; W.del(S.gk); }
}
function gosteriM(cfg) {
const sec_ = GOS[(cfg.program | 0) - 1] || GOS.find(g => !KAR.gos[g.no]) || GOS[KAR.gosSon % 3], P_ = Object.assign({}, sec_); if (cfg.yer === 'anka' || cfg.yer === 'liman0') { P_.yer = cfg.yer; P_.eks = cfg.yer === 'anka' ? 70 : 4; } const jt = JET[cfg.type] ? cfg.type : KAR.secili, kob = (JET[jt].sm || (FDM.K[jt] || {}).sm || 0) >= .8; P_.fig = P_.fig.map(f => f === 'kobra' && !kob ? 'takla' : f);
const Y = YER[P_.yer], a = P_.eks, bas0 = cv(Y.x, Y.z, a + 180, 8200), F = [];
F.push({ ad: 'Açılış geçişi', muzik: 'devriye', canli: 1, ara: 1, kur(c) { S.d.gos = { x: Y.x, z: Y.z, eks: a, n: [], id: '', ek: 0 }; let h = 0; for (let i = -4; i <= 4; i++) { const q = cv(Y.x, Y.z, a, i * 900); h = Math.max(h, gy(q[0], q[1])); } [-3300, -900, 1500].forEach((d, i) => { const q = cv(Y.x, Y.z, a, d); c.halka('ga', q[0], q[1], h + 400 + i * 20, a, 170, (i + 1) + '. kapı'); }); },
her() { if (S.tk) S.tk.dm = Math.min(1, S.tk.dm + (S.ft > 7 ? .1 : 0)); }, hed: [{ k: 'kapi', grp: 'ga', txt: 'Ekiple tribünün önünden geç' }], soz: [[.8, 'a', 'Sayın seyirciler, ' + (P_.no === 1 ? 'Zeytinli sahiline' : P_.no === 2 ? 'Anka Üssü\'nün açık kapı gününe' : 'gün batımı finaline') + ' hoş geldiniz! Batıdan geliyorlar!'], [7, 'p', 'Ekip kolda. Dumanı açıyoruz lider, sen çiz biz boyarız.'], [15, 'a', 'Karşınızda Şafak Filosu gösteri ekibi! Dondurmalarınıza dikkat, kafanız hep yukarıda olacak!']], ipucu: (c, I) => S.ft < 12 ? 'Kapılardan geç, ekibin seni izliyor' : '', sirada: 'Sırada: ' + figAd(P_.fig[0]) });
P_.fig.forEach((id, i) => F.push(gosFaz(id, i, P_)));
F.push({ ad: 'Büyük final', canli: 1, ara: 2.5, kur() { const g = S.d.gos; g.id = ''; g.st = 0; g.t = 0; gosKapi('final'); }, soz: [[.6, 'a', 'Ve büyük final! Ekip tribüne geliyor, sonra gökyüzünde bir çiçek açacak!'], [9, 'p', 'Lider, kapıdan geçince burnunu dik. Biz dört yana açılıyoruz.']], her() {
const g = S.d.gos, m = W.me, e = S.gk; g.t += H5; if (g.st === 0 && (e && dist(e, m) < e.r + (KAR.zorluk === 'kolay' || FDM.assist === 'kolay' ? 160 : 40) || g.t > 45)) { g.st = 1; if (W.me.ai && W.me.ai.oto) PILOT.oto(false); g.t = 0; if (e && e.alive) { e.alive = false; W.del(e); BUS.emit('halka', e); } C.ses('tamam'); C.not('Şimdi dimdik yukarı!', 'iyi'); }
else if (g.st === 0 && e && e.alive && g.t > 2.5 && eli() && FDM.assist === 'kolay' && !(m.ai && m.ai.oto) && T - (S.girT || 0) > 6) PILOT.oto(true, 'rota', { pts: [[e.x, e.z, e.y]], kt: 430, sert: 1 });
else if (g.st === 1 && (m.pit > 38 || g.t > 11)) { g.st = 2; g.t = 0; g.dik = m.pit; if (S.tk) S.tk.pat = .01; C.ses('alkis'); radyo('m', 'Açılıyoruz! Çiçek zamanı!', 3); puanla(300, 'Çiçek açtı'); BUS.emit('juri', { cicek: 1 }); } else if (g.st === 2 && g.t > 4 && !g.sz) { g.sz = 1; radyo('c', 'Vaaay! Bravo! Bravo!', 3); } else if (g.st === 2 && g.t > 8.5) g.st = 3; },
hed: [{ k: 'ozel', txt: 'Kapıdan geç, sonra dimdik tırman', f(c, o) { const g = S.d.gos; o.e = g.st === 0 && S.gk && S.gk.alive ? S.gk : null; o.pos = o.e ? null : { x: W.me.x + W.me.vx * 9, z: W.me.z + W.me.vz * 9, y: W.me.y + 2500 }; o.isAd = o.e ? 'Final kapısı' : 'Gökyüzü'; o.p = g.st / 3; if (g.st === 3) return true; } }], ipucu: (c, I) => { const g = S.d.gos; return g.st === 0 ? 'Final kapısından geç: ' + yon(I.brg) + ', ' + km(I.d) : g.st === 1 ? 'Şimdi dimdik yukarı: ' + yukari() : 'Arkana bak, ekip çiçek gibi açıldı'; },
bit() { const o = gosOrt(S.d.gos); radyo('a', o >= 9 ? 'Jürinin notu ' + not10(o) + '! Altın kanat bu ekibin!' : o >= 8 ? 'Jürinin notu ' + not10(o) + '! Gümüş kanat, büyük alkış!' : 'Jürinin notu ' + not10(o) + '. Bizim notumuz da kocaman bir alkış!', 3); }, sirada: 'Sonra jürinin kararı' });
return { id: 'gosteri' + P_.no, program: P_.no, ad: P_.ad, tod: cfg.tod || P_.tod, wx: cfg.wx || P_.wx, yuk: ['isi'], merkez: P_.yer, atlamaz: true, donusYok: 1, sahneO: { tr: 0 }, ikmalsiz: true, gosteri: 1, kur() { W.me.fuel = Math.min(W.me.fuel, W.me.J.fuel * .6); if (typeof US !== 'undefined' && US.ayar) US.ayar.baskin = false; takimKur(P_.ekip); }, bas: () => { let h = 0; for (let i = 0; i < 9; i++) { const q = cv(Y.x, Y.z, a + 180, i * 1000); h = Math.max(h, gy(q[0], q[1])); } return { x: bas0[0], z: bas0[1], y: h + 460, hdg: a, kt: 400, alt: 380 }; }, faz: F, son: [['p', 'Ekip toplanıyor. Kahveler benden, bu sefer gerçekten.']] };
}
function dalgaM(cfg) {
const F = [], AS = [['Pas Tilkisi', 'mig29'], ['Gri Doğan', 'su35'], ['Çöl Akrebi', 'j10'], ['Engerek', 'j20'], ['Kızıl Ayaz', 'su57'], ['Hayalet', 'f22'], ['Demir Gaga', 'j35']];
const TIR = [['mig29', 'f16'], ['f16', 'j10', 'mig29'], ['j10', 'su35', 'j35'], ['su35', 'f35', 'j35'], ['su57', 'j20', 'su35'], ['su57', 'f22', 'j20']];
for (let i = 0; i < 60; i++) {
const boss = i % 5 === 4, iha = i % 5 === 2, agir = i % 5 === 3 && i > 4, tr = TIR[Math.min(TIR.length - 1, i / 3 | 0)], n = Math.min(6, 1 + ((i + 1) / 2 | 0)), sk = Math.min(.85, .2 + i * .03);
F.push({ ad: boss ? (i + 1) + '. dalga: usta pilot' : (i + 1) + '. dalga', muzik: boss ? 'boss' : 'savas', dalga: true, kur(c) {
S.d.dalga = i + 1; if (i === 2) c.kanat('p'); if (i === 6) c.kanat('m'); if (i === 11) c.kanat('y'); for (const w of S.kanat) if (w.alive) w.hp = 1; const b = (R() - .5) * 60;
if (boss) { const a = AS[(i / 5 | 0) % AS.length], e = c.jet(a[1], { at: c.on(b, 11000), skill: Math.min(1, sk + .25), grp: 'd' + i, ad: a[0], as: true, hp: 2.2 + i * .06, liv: a[0] === 'Engerek' ? 'engerek' : undefined }); lafS('as', 20, 2); c.not('Usta pilot: ' + a[0] + ', ' + e.J.ad, 'uyari'); if (i > 5) c.grup('d' + i, tr, Math.min(3, i / 5 | 0), { at: c.on(b + 25, 12500), skill: sk, tam: true }); }
else if (iha) { for (let k = 0; k < 4 + (i / 5 | 0); k++) { const p = c.on(b + k * 7 - 14, 5500 + k * 300), e = c.hava('iha', { at: p, y: W.me.y - 100 + k * 40, hdg: W.me.hdg + 180, grp: 'd' + i, v: 75 }); const q = c.on(b + 180, 4000); c.ray(e, [[q[0], q[1], W.me.y], [p[0], p[1], W.me.y]], 75, { loop: true, don: 12 }); } if (i > 3) c.grup('d' + i, tr, Math.max(1, n - 2), { at: c.on(b - 30, 11500), skill: sk, tam: true }); }
else if (agir) { const p = c.on(b, 10000), h = W.me.hdg + 90, e = c.hava('bomber', { at: p, y: W.me.y + 400, hdg: h, grp: 'd' + i, v: 160, hp: .8 }); c.ray(e, [cv(p[0], p[1], h, 9000), cv(p[0], p[1], h + 180, 9000)].map(q => [q[0], q[1], W.me.y + 400]), 160, { loop: true, don: 4 }); c.grup('d' + i, tr, n - 1, { at: cv(p[0], p[1], h, -1500), skill: sk, tam: true }); }
else c.grup('d' + i, tr, n, { at: c.on(b, 10500), skill: sk, tam: true });
if (i > 0 && i % 2 === 0 && halkaVar() && !(S.ikm && S.ikm.alive)) { S.ihtiyac = ''; ikmalKoy(4200); c.soz('g', 'İkmal halkası bıraktık, geçersen silahın ve zırhın yenilenir.', 2); }
}, hed: [{ k: 'vur', grp: 'd' + i, txt: boss ? 'Usta pilotu düşür' : (i + 1) + '. dalgayı temizle', odul: 100 + i * 50 }], soz: i === 0 ? [[1, 'g', 'Hayatta kal: dalgalar bitmez, sen de bitme. İlk dalga geliyor.']] : [], sirada: 'Sırada: ' + (i + 2) + '. dalga' + (i % 5 === 3 ? ', usta pilot' : ''), sabir: 120 });
}
return { id: 'hayatta', ad: 'Hayatta kal', sonsuz: true, tod: cfg.tod || 'aksam', wx: cfg.wx || 'parcali', yuk: YK.hava, merkez: cfg.yer || 'bogaz', atlamaz: true, bas: () => { const p = YER[cfg.yer] || YER.bogaz; return { x: p.x + 5000, z: p.z + 9000, y: 2800, hdg: 340, kt: 450, alt: 900 }; }, faz: F };
}
const pistU = us => { const y = YER[us], a = cv(y.x, y.z, y.hdg + 180, y.len / 2); return { x: a[0], z: a[1], hdg: y.hdg, y: gy(y.x, y.z) }; };
const topIp = (c, I) => I.d > 1300 ? 'Hedefe yaklaş: ' + km(I.d) + ', 1.300 metreden yakında ateş et' : W.me.tas > 175 && I.d > 250 && Math.abs(I.brg) < 30 ? 'Çok hızlısın, ' + tus('fren') + ' ile yavaşla' : Math.abs(I.brg) > 100 ? 'Hedefi geçtin. Yavaşça dön, yeniden dene' : 'Nişan halkasını hedefe getir, ' + basili('top');
const DERS = [
{ id: 'e1', ad: 'Uçmayı öğren', alt: 'Dönüş, tırmanış, gaz. Üç dakika.', tod: 'gunduz', wx: 'acik', yuk: YK.hava, bas: { x: -104000, z: 78000, y: 1300, hdg: 60, kt: 380 }, merkez: 'anka',
faz: [
{ ad: 'Düz uçuş', muzik: 'devriye', kur(c) { for (let i = 0; i < 3; i++) { const p = c.on(0, 1900 + i * 1700); c.halka('h1', p[0], p[1], W.me.y + i * 20, W.me.hdg, 140, (i + 1) + '. halka'); } }, hed: [{ k: 'kapi', grp: 'h1', txt: 'Üç halkanın içinden geç' }], soz: [[.8, 'o', 'Ben Usta Bora. Otuz yıldır pilot yetiştiririm, hiç öğrenci yemedim.'], [6.5, 'o', 'Önünde üç parlak halka var. İçlerinden geç. Bu kadar.']], ipucu: () => S.ft < 14 ? cub() + ', halkaların içinden geç' : '', sirada: 'Sırada: dönüş' },
{ ad: 'Dönüş', kur(c) { let x = W.me.x, z = W.me.z, h = W.me.hdg; for (let i = 0; i < 4; i++) { h += i < 2 ? 32 : -38; const p = cv(x, z, h, 2500); x = p[0]; z = p[1]; c.halka('h2', x, z, Math.max(W.me.y, gy(x, z) + 500), h, 160, (i + 1) + '. halka'); } }, hed: [{ k: 'kapi', grp: 'h2', txt: 'Dönerek dört halkadan geç' }], soz: [[.5, 'o', 'Güzel. Şimdi dönüş. Çubuğu sağa yatır, jet kendisi döner.'], [14, 'o', 'Bırakınca jet kendi kendine düzelir. Panik yok.']], ipucu: () => S.ft < 14 ? (dokun() ? 'Başparmağını sağa ya da sola çek, jet yatar ve döner' : 'A ve D tuşlarıyla ya da fareyle dön') : '', sirada: 'Sırada: tırmanış ve gaz' },
{ ad: 'Tırmanış', kur(c) { const y = W.me.y; for (let i = 0; i < 4; i++) { const p = c.on(0, 2300 + i * 2000); c.halka('h3', p[0], p[1], Math.max(gy(p[0], p[1]) + 500, y + [350, 800, 600, 250][i]), W.me.hdg, 170, (i + 1) + '. halka'); } }, hed: [{ k: 'kapi', grp: 'h3', txt: 'Tırman ve alçal: dört halka' }, { k: 'ozel', opt: true, txt: 'Art yakıcıyı bir kez aç', f() { if (W.me.ab > .5) return true; } }], soz: [[.5, 'o', 'Şimdi yukarı. Tırmanırken gazı artır, yoksa jet yorulur.'], [12, 'o', 'Gazı sonuna kadar itersen art yakıcı yanar. Arkandan ateş çıkar, korkma.']], ipucu: () => S.ft < 14 ? 'Tırmanırken gazı artır: ' + tus('gaz') : '', sonSoz: [['o', 'İşte bu kadar. Artık uçuyorsun.']] }
], son: [['o', 'Uçmak tamam. Sırada ateş etmek var, orası daha eğlenceli.']] },
{ id: 'e9', ad: 'Akrobasi', alt: 'Tono, takla, Immelmann, Split-S. Dünya ters dönecek.', tod: 'gunduz', wx: 'acik', yuk: ['isi', 'isi'], atlamaz: true, merkez: 'anka', ikmalsiz: true, bas: { x: -106000, z: 78000, y: 2500, hdg: 60, kt: 430 }, kur() { W.me.fuel *= .6; },
faz: [
Object.assign({ muzik: 'devriye', hed: okulHed('tono', 'Tono at: kendi ekseninde bir tur'), soz: [[.8, 'o', 'Bugün dünyayı ters çevireceğiz. Önce ben göstereyim: tono. Elini çubuktan çek, izle.']], ipucu: okulIp('tono'), sirada: 'Sırada: takla' }, okul('tono', 1)),
Object.assign({ hed: okulHed('takla', 'Takla at: tam bir çember'), soz: [[.6, 'o', 'Şimdi takla. Gaz sonuna kadar, çek ve hiç bırakma. Bir tane benden.']], ipucu: okulIp('takla'), sirada: 'Sırada: Immelmann' }, okul('takla', 1)),
Object.assign({ hed: okulHed('immel', 'Immelmann: yarım takla, üstte düzel'), soz: [[.6, 'o', 'Immelmann: taklanın yarısı. Tepede sırtüstüyken yarım tono at, düzel. Hem yükselir hem dönersin.']], ipucu: okulIp('immel'), sirada: 'Sırada: Split-S' }, okul('immel')),
Object.assign({ hed: okulHed('split', 'Split-S: sırtüstü dön, aşağıdan çık'), soz: [[.6, 'o', 'Tersi de var: Split-S. Sırtüstü yat, sonra çek, aşağıdan geri gel. Yalnız yüksekte yapılır.']], ipucu: okulIp('split'), sirada: 'Sırada: kendi gösterin', sonSoz: [] }, okul('split')),
{ ad: 'Kendi gösterin', canli: 1, kur() { S.d.ak = { id: 'zincir', st: 2, t: 0, n: 0 }; W.me.dumanG = 1; }, her() { const a = S.d.ak; if (MANEVRA.on || !eli() || S.ft < 20 || S.ft < (a.yT || 0)) return; a.yT = S.ft + 3; if (MANEVRA.yap(a.n ? 'fici' : 'tono', a.n & 1 ? -1 : 1) === true && !a.yr) { a.yr = 1; C.soz('o', 'Ben başlatayım, sen izle: biri biter, öbürü başlar.', 3); } }, hed: [{ k: 'ozel', txt: 'Peş peşe iki figür yap', f(c, o) { const a = S.d.ak; o.max = 2; o.n = Math.min(2, a.enz || 0); if (o.n > 1 || S.ft > 100 && !MANEVRA.on) return true; } }], soz: [[.6, 'o', 'Son iş: iki figürü birbirine bağla. Hangisi olursa. Biri bitince hemen öbürüne geç.']], ipucu: () => MANEVRA.on ? MANEVRA.on.ad + ' çiziliyor' : S.d.ak.n ? 'Hemen bir figür daha: ' + ikiYana() : 'İlk figür: ' + ((S.ft + 2) % 15 < 8 ? ikiKez() : carkSec()), sonSoz: [['o', 'İşte buna uçmak denir. Gökyüzü artık senin defterin.']] }
], son: [['o', 'Figür süs değildir. Bir gün son saniyede bir tono seni eve getirir.']] },
{ id: 'e2', ad: 'Topla vur', alt: 'Hedef topa yaklaşınca nişan halkası yardım eder.', tod: 'gunduz', wx: 'parcali', yuk: ['isi'], bas: { x: -104000, z: 66000, y: 1600, hdg: 330, kt: 380 }, merkez: 'liman0', topOkul: 1, ikmalsiz: false,
faz: [
{ ad: 'Balonlar kadar yavaş', muzik: 'devriye', kur(c) { W.me.ctl.thr = .55; for (let i = 0; i < 3; i++) hedefIha(c, 'a', c.on(i * 5 - 5, 2100 + i * 900), W.me.y + i * 40, W.me.hdg, 118); }, hed: [{ k: 'vur', grp: 'a', txt: 'Üç hedef İHA\'yı topla vur' }], soz: [[.8, 'o', 'Topla ateş, pilotluğun eski sanatıdır. Yaklaş, nişan al, kısa kısa bas.'], [9, 'o', 'Mermiler 1.300 metreden yakında işe yarar.']], ipucu: topIp, sirada: 'Sırada: dönen hedef' },
{ ad: 'Dönen hedef', kur(c) { for (let i = 0; i < 2; i++) { const p = c.on(i * 20 - 10, 2600), e = hedefIha(c, 'b', p, W.me.y + 60, W.me.hdg + 60, 105); c.ray(e, [0, 90, 180, 270].map(h => [...cv(p[0], p[1], h, 1500), W.me.y + 60 + (h % 180)]), 105, { loop: true, don: 9 }); } }, hed: [{ k: 'vur', grp: 'b', txt: 'Dönen iki hedefi vur' }], soz: [[.5, 'o', 'Şimdi hedef dönüyor. Üstüne değil, biraz önüne ateş et. Halka sana yeri gösterir.']], ipucu: topIp, sonSoz: [['o', 'Göz var, el var. Aferin.']] }
], son: [['o', 'Topun mermisi sınırlı, kendine güvenin değil.']] },
{ id: 'e3', ad: 'Füze ve kaçış', alt: 'Kilitle, ateşle. Sonra sana geleni atlat.', tod: 'gunduz', wx: 'acik', yuk: ['isi', 'isi', 'isi', 'isi', 'radar', 'radar', 'radar', 'radar'], bas: { x: -112000, z: 50000, y: 2600, hdg: 20, kt: 420 }, merkez: 'liman0',
faz: [
{ ad: 'Isı güdümlü', muzik: 'devriye', kur(c) { for (let i = 0; i < 2; i++) { const e = hedefIha(c, 'a', c.on(i * 14 - 7, 5200 + i * 800), W.me.y + 100, W.me.hdg, 150); e.J = Object.assign({}, e.J, { ir: 1, rcs: 1 }); } }, hed: [{ k: 'vur', grp: 'a', txt: 'Isı güdümlü füzeyle iki hedef vur' }], soz: [[.8, 'o', 'Isı güdümlü füze motorun sıcağını kovalar. Yakın ve arkadan en iyisidir.'], [9, 'o', 'Burnunu hedefte tut. Ses uzayınca kilit tamam demektir.']], sirada: 'Sırada: radar güdümlü füze' },
{ ad: 'Radar güdümlü', kur(c) { for (let i = 0; i < 2; i++) { const e = hedefIha(c, 'b', c.on(i * 16 - 8, 14500 + i * 900), W.me.y + 300, W.me.hdg + 180, 170); e.J = Object.assign({}, e.J, { ir: 1, rcs: 1 }); } const l = W.me.sil.list.findIndex(w => w.id === 'radar'); if (l >= 0 && !W.me.ai) W.me.sil.sec = l; }, hed: [{ k: 'vur', grp: 'b', txt: 'Radar güdümlü füzeyle uzaktan vur' }], soz: [[.5, 'o', 'Radar güdümlü füze uzağa gider. Kilitle, ateşle, füze yolunu bulur.']], ipucu: () => S.ft < 7 ? 'Radar güdümlü füzeye geç: ' + tus('silah') : '', sirada: 'Sırada: füzeden kaçış' },
{ ad: 'Kaçış', muzik: 'savas', kur(c) { W.me.hpMax *= 5; W.me.elFisek = 1; /* here the pupil presses, the helper waits */ S.d.kac0 = KAR.ist.kacis; const e = c.jet('j10', { at: c.on(8, 9500), y: W.me.y + 300, skill: .4, grp: 'hoca', ad: 'Yardımcı öğretmen', hp: 60, yuk: ['isi', 'isi', 'radar', 'radar', 'radar', 'radar'] }); for (const w of e.sil.list) w.n = 6; e.sil.gun = 0; e.yem = 1; }, her(c, t) { const e = G('hoca')[0], m = W.me; if (!e || !e.alive) return; e.hp = Math.max(e.hp, .6); if (t > 13 && !m.mws.length && T - (S.d.hoT || -99) > 13 && KAR.ist.kacis === S.d.kac0) { const d = dist(e, m); if (d > 2600 && d < 12000) { S.d.hoT = T; SILAH.at(e, 'radar', m); } } }, hed: [{ k: 'ozel', txt: 'Bir füzeden kaç', f(c, o) { o.e = G('hoca')[0]; o.p = clamp(S.ft / 80, 0, 1); if (KAR.ist.kacis > S.d.kac0) return true; if (S.ft > 80) { C.soz('o', 'Hocan seni vuramadı, bu da bir beceridir.', 3); return true; } } }], soz: [[.5, 'o', 'Şimdi ciddi iş. Karşıdaki yardımcım sana eğitim füzesi atacak, canın yanmaz.'], [9, 'o', 'Uyarı gelince fişek at ve füzeye yanını dön. Asla düz uçma.']], ipucu: () => 'Füze uyarısını bekle: ' + bas('flare') + ' ve sert dön', bit(c) { W.me.elFisek = 0; const e = G('hoca')[0]; if (e) { e.sayildi = 1; W.del(e); } }, sonSoz: [['o', 'Füzeden kaçan pilot, akşam yemeğine yetişen pilottur.']] }
], son: [['o', 'Bunu bilen pilot uzun yaşar.']] },
{ id: 'e4', ad: 'Yer saldırısı', alt: 'Güdümlü bomba, roket ve top ile yer hedefleri.', tod: 'gunduz', wx: 'acik', yuk: ['hassas', 'hassas', 'hassas', 'hassas', 'minik', 'roket', 'isi', 'isi'], bas: { x: -88000, z: 66000, y: 2000, hdg: 160, kt: 400, alt: 900 }, merkez: 'anka',
faz: [
{ ad: 'Güdümlü bomba', muzik: 'devriye', kur(c) { const q = c.on(0, 7200); for (let i = 0; i < 2; i++) { const a = c.kara(q[0] + i * 500, q[1] + i * 200), e = c.yer('a', 'hangar', a[0], a[1], { ad: 'Atış hedefi' }); e.hpMax = 150; } }, hed: [{ k: 'vur', grp: 'a', txt: 'İki binayı güdümlü bombayla vur' }], soz: [[.8, 'o', 'Güdümlü bomba kibardır: sen bırakırsın, o yolunu bulur.'], [8, 'o', 'Hedefe uç, kilit oturunca bırak ve dön. Üstünden geçmene gerek yok.']], sirada: 'Sırada: küçük hedefler' },
{ ad: 'Küçük hedefler', kur(c) { const q = c.on(0, 8000), a = c.kara(q[0], q[1]); for (let i = 0; i < 4; i++) { const p = c.kara(a[0] + i * 120, a[1] + (i % 2) * 90); c.yer('b', 'kamyon', p[0], p[1], { ad: 'Hedef kamyon' }); } }, hed: [{ k: 'vur', grp: 'b', txt: 'Dört kamyonu vur' }], soz: [[.5, 'o', 'Kamyonlar küçük. Küçük güdümlü mühimmat, roket ya da top. Seçim senin.']], ipucu: () => S.ft < 8 ? 'Silahı ' + tus('silah') + ' ile değiştir: küçük güdümlü ya da roket' : '', sirada: 'Sırada: karşılık veren hedef' },
{ ad: 'Dişli hedef', muzik: 'savas', kur(c) { W.me.hpMax *= 2; const q = c.on(0, 11000); const a = c.kara(q[0], q[1]); c.yer('s', 'sam_k', a[0], a[1], { ad: 'Eğitim bataryası' }); }, hed: [{ k: 'vur', grp: 's', txt: 'Füze bataryasını yok et' }], soz: [[.5, 'o', 'Bu hedef cevap verir. Alçal, yaklaş, vur, dön. Uyarı gelirse fişek at.']], sonSoz: [['o', 'Yeryüzü bugün senden korktu.']] }
], son: [['o', 'Unutma: hedefini tanımadan asla ateş etme. Evler hedef değildir.']] },
{ id: 'e5', ad: 'İniş', alt: 'Halkaları izle, tekeri aç, yumuşacık otur.', tod: 'aksam', wx: 'acik', yuk: ['isi', 'isi'], atlamaz: true, merkez: 'anka', bas: () => { const p = pistU('anka'), q = cv(p.x, p.z, p.hdg + 180, 11500); return { x: q[0], z: q[1], y: p.y + 640, hdg: p.hdg, kt: 260, alt: 200 }; }, kur() { try { W.me.fuel *= .4; for (const w of W.me.sil.list) w.n = 0; } catch (e) { } },
faz: [
{ ad: 'Yaklaşma', muzik: 'devriye', kur(c) { const p = pistU('anka'); [8600, 6600, 4800, 3200, 1800].forEach((d, i) => { const q = cv(p.x, p.z, p.hdg + 180, d); c.halka('h', q[0], q[1], Math.max(p.y + 18 + d * .0524, gy(q[0], q[1]) + 60), p.hdg, 120, (i + 1) + '. halka'); }); }, hed: [{ k: 'kapi', grp: 'h', txt: 'Halkaları izleyerek piste yaklaş' }], soz: [[.8, 'q', 'Anka Kule. Pist boş, rüzgâr sakin, çay hazır.'], [6, 'o', 'Önünde pist var. Halkalar seni tam ona indirir. Gazı kıs.'], [16, 'o', 'Tekerleri aç. Çoğu kaza unutulan tekerden olur, gerisi övünmekten.']], ders: 'inis', ipucu: () => W.me.ctl.gear < .5 ? 'Tekerleri aç: ' + tus('takim') : W.me.ias > 210 ? 'Hızın ' + hizTr(W.me.ias) + '. Gazı kıs: ' + tus('gaz') + ', ' + tus('fren') : 'Halkaların içinden geç, burnunu hafif aşağıda tut', sirada: 'Sırada: piste oturmak' },
{ ad: 'Pistte', ders: 'inis', hed: [{ k: 'in', us: 'anka', txt: 'Piste in ve dur', isAd: 'Pist' }], soz: [[.5, 'o', 'Pistin başını geçince gazı boşa al, burnunu yavaşça kaldır.']], her(c, t) { const m = W.me, y = YER.anka; if (!m.gnd && t > 25 && hyp(m.x - y.x, m.z - y.z) > 7000) { C.soz('o', 'Pisti geçtik. Olur, en iyi pilotlar da pas geçer. Baştan alalım.', 3); S.kayit = null; bastan(); } }, ipucu: () => W.me.gnd ? 'Frene bas ve dur: ' + tus('fren') : W.me.ctl.gear < .5 ? 'Tekerleri aç: ' + tus('takim') : W.me.ra < 25 ? 'Gazı kapat, burnunu hafifçe kaldır' : 'Piste doğru alçal, hız ' + hizTr(150) + ' civarı', bit() { if (!S.inis) KAR.ist.inis++; } }
], son: [['o', 'Uçağı da kendini de geri getirdin. İşte gerçek pilotluk bu.']] },
{ id: 'e6', ad: 'Üste ikmal', alt: 'Kuleyi ara, in, doldur, yeniden kalk.', tod: 'ikindi', wx: 'parcali', yuk: YK.hava, atlamaz: true, merkez: 'yunus', bas: { x: -82500, z: 1000, y: 1700, hdg: 20, kt: 380 }, kur() { const m = W.me; m.fuel *= .3; for (const w of m.sil.list) w.n = Math.min(w.n, 1); m.sil.gun *= .3; m.sil.fl = 4; m.hp = .8; if (m.hasar) m.hasar.kuyruk = .3; },
faz: [
{ ad: 'Yunus\'a iniş', canli: 1, muzik: 'devriye', hed: [{ k: 'us', us: 'yunus', is: 'park', txt: 'Yunus\'a in ve park et' }], soz: [[.8, 'o', 'Depon az, askıların boş, kuyruğunda da bir çizik var. Yani üsse inme vakti.'], [8, 'o', 'Üssü çağır, kule sana sıra verir. İstersen oto pilot da indirir, ayıp değil.'], [22, 'o', 'Tekerleri aç, hızın {v150} civarı olsun. Sonra ışıklı yolu izle.']], sirada: 'Sırada: bakım' },
{ ad: 'Yer ekibi', us: 'yunus', canli: 1, hed: [{ k: 'us', us: 'yunus', is: 'bakim', txt: 'Bakımı tamamla' }], soz: [[1, 'o', 'Bak şimdi: takoz, merdiven, hortum, füze arabası. Herkes kendi işini yapar, kimse koşmaz.'], [12, 'o', 'Silahını, yakıtını buradan değiştirebilirsin. Acelen varsa bakımı atla.']], sirada: 'Sırada: kalkış' },
{ ad: 'Yeniden gökyüzü', us: 'yunus', canli: 1, hed: [{ k: 'us', us: 'yunus', is: 'kalk', txt: 'Piste git ve kalk' }], soz: [[.8, 'o', 'Dolu depo, dolu askı. Motoru çalıştır, piste git, kuleye selam ver ve kalk.']], sonSoz: [['o', 'İn, doldur, kalk. Uzun savaşları böyle kazanırsın.']] }
], son: [['o', 'Artık haritadaki her üs senin evin.']] },
{ id: 'e7', ad: 'Uçak gemisi', alt: 'Yakamoz\'a in, mancınıkla kalk.', tod: 'gunduz', wx: 'acik', yuk: YK.hava, atlamaz: true, merkez: 'fener', gemi: [-56000, -34000, 20, 18], bas: { x: -60500, z: -15500, y: 1500, hdg: 15, kt: 340 }, kur() { W.me.fuel *= .45; for (const w of W.me.sil.list) w.n = Math.min(w.n, 1); },
faz: [
{ ad: 'Güverteye iniş', canli: 1, muzik: 'devriye', hed: [{ k: 'us', us: 'poyraz', is: 'bakim', txt: 'Yakamoz\'a in' }], soz: [[.8, 'o', 'Şu küçücük şey bir pist. Evet, yüzüyor. Hayır, şaka yapmıyorum.'], [8, 'o', 'Kancayı ve tekeri aç. Işıkları ortada tut, güverteye değince tam gaz ver.'], [18, 'l', 'Burası Yakamoz. Halatlar gergin, seni bekliyoruz. Tutmazsa bir tur daha, dert değil.']], sirada: 'Sırada: mancınık' },
{ ad: 'Mancınık', us: 'poyraz', canli: 1, hed: [{ k: 'us', us: 'poyraz', is: 'kalk', txt: 'Mancınıkla kalk' }], soz: [[.8, 'o', 'Şimdi mancınık. İki saniyede havadasın. Başını koltuğa yasla.']], sonSoz: [['o', 'Denizde de evin var artık. Kaptana selam söyle.']] }
], son: [['l', 'Güzel inişti Şafak. Kapımız her havada açık.']] },
{ id: 'e8', ad: 'Acil durum', alt: 'Motor yangını, inatçı teker, sakin pilot.', tod: 'gunduz', wx: 'parcali', yuk: ['isi', 'isi'], atlamaz: true, merkez: 'anka', bas: { x: -112500, z: 66000, y: 2800, hdg: 120, kt: 400 },
faz: [
{ ad: 'Yangın', canli: 1, muzik: 'devriye', kur(c) { S.d.ya = 0; c.sonra(9, () => { ARIZA.boz(W.me, 'yangin', 0); S.d.ya = 1; }); }, her(c, t) { const q = ARIZA.s(W.me); if (S.d.ya && t > 45) for (const m of q.motor) if (m.yangin) ARIZA.yap(W.me, 'sondur'); }, hed: [{ k: 'ozel', txt: 'Motor yangınını söndür', f() { const q = ARIZA.s(W.me); return S.d.ya && S.ft > 11 && !q.motor.some(m => m.yangin > 0) ? true : undefined; } }], soz: [[.8, 'o', 'Bugün işler ters gidecek. Bilerek. Korkma, ben buradayım.'], [10, 'o', 'İşte: motor yanıyor. Uyarı kartına bak, söndürme düğmesine bas.'], [22, 'o', 'Kural basit: önce uç, sonra düğmeye bas, en son konuş.']], ipucu: () => !S.d.ya ? 'Düz uç, birazdan bir uyarı gelecek' : 'Uyarı kartındaki söndürme düğmesine bas', sirada: 'Sırada: inatçı teker' },
{ ad: 'İnatçı teker', canli: 1, kur() { ARIZA.boz(W.me, 'takim'); W.me.ctl.gear = 1; }, her(c, t) { const m = W.me, q = ARIZA.s(m); if (t > 5 && m.ctl.gear < .5 && q.takim === 'takildi' && t % 6 < .25) m.ctl.gear = 1; if (t > 40 && t % 4 < .25) { m.ctl.gear = 1; ARIZA.yap(m, 'elletakim'); } }, hed: [{ k: 'ozel', txt: 'Tekerleri elle indir', f() { return S.ft > 4 && ARIZA.s(W.me).takim !== 'takildi' && W.me.gearPos > .9 ? true : undefined; } }], soz: [[.5, 'o', 'Yangın bitti. Şimdi tekeri aç bakalım. Aa, takılmış. Ne tesadüf.'], [8, 'o', 'Karttaki elle indirme düğmesi kilidi açar, tekerler kendi ağırlığıyla iner.']], ipucu: () => 'Uyarı kartındaki elle indir düğmesine bas', sirada: 'Sırada: yaralı iniş' },
{ ad: 'Yaralı iniş', canli: 1, hed: [{ k: 'us', us: 'anka', is: 'park', txt: 'Anka Üssü\'ne in' }], soz: [[.8, 'o', 'Tek motor, yorgun jet. Evin yolunu tut. En iyi acil durum, yere inmiş olanıdır.'], [10, 'o', 'İtfaiye seni piste kadar izler. El salla, seviniyorlar.']], sonSoz: [['o', 'İndin, yürüyerek çıktın. Tam puan.']] }
], son: [['o', 'Jet bozulur, plan bozulur. Sen bozulma, yeter.']] }
];
function hedefIha(c, grp, at, y, hdg, v) { const e = c.hava('iha', { at, y, hdg, grp, v, ad: 'Hedef İHA' }); e.r = 6; c.ray(e, [[...cv(at[0], at[1], hdg, 60000), y]], v); return e; }
const SONSOZ = ['İyi iş çıkardın evlat. Dinlen, yarın yeni gün.', 'Filo seninle gurur duyuyor. Çay hazır, anlatırsın.', 'Raporunu okudum. Kısa ve güzel: kazandık.', 'Yer ekibi jetinden inişini alkışladı. Duydun mu?', 'Temiz iş. Haritada bir işaret daha bizim oldu.', 'Bugün eve herkes döndü. Bundan iyi haber yok.', 'Pakt telsizleri susmuş. Bu sessizliği sen yaptın.', 'Bir uyku çek. Yarın yine senin adını yazacağım.'], TESEL = ['Her as önce düşmeyi öğrenir. Bir daha dene.', 'Jet gider, pilot kalır. Yenisini hazırladık bile.', 'Önemli olan paraşütün açılması. Hadi, bir daha.', 'Neyi yanlış yaptığını biliyorsun. O zaman yarısı tamam.'];
let rapor = null; const listeler = {};
const bul = id => GOREV.find(g => g.id === id);
function start(cfg = {}) { const M = bul(cfg.gorev || cfg.id) || GOREV[0]; M.bolumAd = BOLUM[M.bolum].ad; const dev = cfg.kontrol ? (S && S.kayit && S.kayit.gorev === M.id ? S.kayit : KAR.devam && KAR.devam.gorev === M.id ? KAR.devam : null) : null; if (!dev) KAR.devam = null; const c = Object.assign({}, cfg); if (dev) { c.type = cfg.type || dev.type; c.yuk = cfg.yuk || dev.yuk; } if (c.type) c.type = JET[c.type] ? c.type : 'kaan'; return basla(M, 'gorev', c, dev); }
function hizli(cfg = {}) {
if (cfg.mod === 'hayatta' || cfg.hayatta) return hayatta(cfg);
if (cfg.mod === 'gosteri') { const M = gosteriM(cfg); return basla(M, 'gosteri', Object.assign({ type: KAR.secili }, cfg, { program: M.program })); }
if (cfg.mod === 'serbest' || cfg.mod === 'hizli' && cfg.dusman === 0 && !cfg.yerHedef) return basla(serbestM(cfg), 'serbest', Object.assign({ type: KAR.secili }, cfg));
if (cfg.dusman === 0 && !cfg.yerHedef) { const M = { id: 'menu', ad: '', faz: [{}] }; yeni(M, 'menu', cfg); wset({ tod: cfg.tod || 'aksam', wx: cfg.wx || 'parcali' }); ben(cfg.type || KAR.secili, 'hava', { x: -100000, z: 62000, y: 1500, hdg: 40, kt: 420 }); OPS_.hint = ''; return OPS_; }
if (!cfg.mod && cfg.dusman === undefined && !cfg.yer && !cfg.yerHedef) { KAR.hemen++; return basla(HEMEN, 'hemen', Object.assign({ type: 'kaan', yuk: HEMEN.yuk }, cfg)); }
if (cfg.zorluk && ZORLUK[cfg.zorluk]) KAR.zorluk = cfg.zorluk; if (usVar()) US.ayar.baskin = cfg.baskin === undefined ? true : cfg.baskin; return basla(hizliM(cfg), 'hizli', cfg);
}
const hayatta = (cfg = {}) => basla(dalgaM(cfg), 'hayatta', Object.assign({ type: 'kaan' }, cfg));
function egitim(id, cfg = {}) { const M = DERS.find(d => d.id === id || d === id) || DERS[typeof id === 'number' ? clamp(id - 1, 0, DERS.length - 1) : 0]; return basla(M, 'egitim', Object.assign({ type: 'kaan', yuk: M.yuk }, cfg)); }
const bastan = () => { if (!S) return false; const { M, tur, cfg } = S; return basla(M, tur, cfg); };
function tekrar() { if (!S) return false; const k = S.kayit; if (!k || S.tur === 'hayatta' || S.tur === 'hemen' && k.faz === 0) return bastan(); return basla(S.M, S.tur, Object.assign({}, S.cfg, { type: k.type, yuk: k.yuk }), k); }
function birak() { if (S && !OPS_.end && S.tur !== 'menu') { S.bitti = { ok: !!S.donus || !!(S.bitti && S.bitti.ok), neden: 'Görevden ayrıldın.', t: T, birak: 1 }; sonuc(); } }
function sonuc() {
if (S.bitti.ok) dene.n = 0; else if (!S.bitti.birak) { if (dene.id !== S.M.id) dene.n = 0; dene.id = S.M.id; dene.n++; }
if (S.hedS) S.hed.unshift(...S.hedS); const b = S.bitti, M = S.M, ok = b.ok || S.tur === 'serbest' || S.tur === 'hayatta' && S.faz > 0, z = Z(), once = rutbe(), v = S.vur, dv = S.tur === 'hayatta' ? S.hz ? 0 : S.faz : 0; let para = 0, xp = 0; const y = [];
if (S.tur === 'gorev') {
const g = bul(M.id), op = S.kal.concat(S.hed).filter(o => o.opt), opOk = S.kal.some(o => o.opt && o.ok), eski = KAR.gorev[M.id];
y.push({ txt: 'Görevi tamamla', ok }, { txt: 'Bir ek hedefi başar', ok: ok && opOk }, { txt: 'Kontrol noktası kullanmadan, sivillere zarar vermeden', ok: ok && !S.kontrol && !S.sivil }); const n = ok ? y.filter(q => q.ok).length : 0;
if (ok) { if (S.ist.yara === 0) KAR.ist.ciziksiz++; if (KAR.zorluk === 'zor') KAR.ist.zor++; KAR.ist.kazan++; S.puan += n * 500; para = g.para * (eski ? .5 : 1) * z.od + S.puan * .4; xp = g.xp * (eski ? .4 : 1) * z.od + S.puan * .06; const e = eski || { yildiz: 0, puan: 0, sure: 0, kez: 0, y: [] }, yy = [0, 1, 2].map(i => y[i].ok || !!e.y[i]); KAR.gorev[M.id] = { yildiz: yy.filter(Boolean).length, y: yy, puan: Math.max(e.puan, S.puan), sure: e.sure ? Math.min(e.sure, S.t) : S.t, kez: e.kez + 1 }; KAR.devam = null; } else { para = S.puan * .15; xp = S.puan * .03; }
} else if (S.tur === 'gosteri') { const g = S.d.gos || { n: [] }, o = gosOrt(g); y.push({ txt: 'Programı tamamla', ok }, { txt: 'Jüriden ortalama 8 al', ok: ok && o >= 8 }, { txt: 'Jüriden ortalama 9 al', ok: ok && o >= 9 }); const e = KAR.gos[M.program]; if (ok) { para = (900 + 260 * o + 250 * M.program) * (e ? .6 : 1.4); xp = (120 + 25 * o) * (e ? .5 : 1); S.rek = !!e && Math.round(o * 10) > e.ort; KAR.gos[M.program] = { ort: Math.max(e ? e.ort : 0, Math.round(o * 10)), kez: (e ? e.kez : 0) + 1 }; KAR.gosSon = M.program; } else para = S.puan * .3; }
else if (S.tur === 'serbest') { for (const o of S.kal) y.push({ txt: o.txt, ok: o.ok }); para = Math.min(2500, S.puan * .5); xp = Math.min(150, S.puan * .04); }
else if (S.tur === 'egitim') { y.push({ txt: 'Dersi bitir', ok }); if (ok) { para = KAR.egitim[M.id] ? 300 : 1500; xp = KAR.egitim[M.id] ? 60 : 300; KAR.egitim[M.id] = 3; } }
else { y.push({ txt: S.tur === 'hayatta' ? '3 dalga geç' : 'Kazan', ok: S.tur === 'hayatta' ? dv >= 3 : ok }, { txt: S.tur === 'hayatta' ? '7 dalga geç' : 'Zırhın yarıdan fazlası sağlam', ok: S.tur === 'hayatta' ? dv >= 7 : ok && W.me.hp >= .5 }, { txt: S.tur === 'hayatta' ? '12 dalga geç' : 'En az bir düşmanı TOP ile düşür', ok: S.tur === 'hayatta' ? dv >= 12 : ok && v.top > 0 }); para = S.puan * (ok ? .5 : .2) * z.od; xp = S.puan * (ok ? .07 : .03) * z.od; if (S.tur === 'hayatta') { S.rek = dv > KAR.rekor.dalga; KAR.rekor.dalga = Math.max(KAR.rekor.dalga, dv); KAR.rekor.puan = Math.max(KAR.rekor.puan, S.puan); } else if (ok) { KAR.ist.kazan++; if (S.tur === 'hizli') KAR.rekor.hizli = Math.max(KAR.rekor.hizli, S.puan); } }
if (S.donus) para += S.donus.para || 0; para = Math.round(para / 50) * 50; xp = Math.round(xp); KAR.para += para; KAR.ist.para += para; KAR.xp += xp; KAR.ist.enPuan = Math.max(KAR.ist.enPuan, S.puan); const ac = jetAc(), od = basariBak(), son = rutbe(), i = S.tur === 'gorev' ? GOREV.findIndex(g => g.id === M.id) : -1, sn = i >= 0 && ok && GOREV[i + 1] ? GOREV[i + 1].id : null;
const kt = !ok && S.tur !== 'hayatta' && S.tur !== 'menu' && !!S.kayit && S.kayit.faz > 0, SZ = ok ? ['k', S.tur === 'egitim' ? 'Güzel ders. Bir sonrakine hazırsın.' : S.tur === 'gosteri' ? gosSon() : son.i > once.i ? 'Rütben yükseldi: ' + son.ad + '. Hak ettin.' : S.M.id === 'g19' ? 'Savaş bitti evlat. Adını bu göğe sen yazdın.' : SONSOZ[(KAR.ist.kazan + KAR.ist.ucus) % SONSOZ.length]] : ['k', /kumandaya dokunmadın/.test(b.neden || '') ? 'Seni bekliyoruz evlat. Hazır olunca bir daha dene.' : kt ? 'Kontrol noktasından devam edebilirsin. Düşmanın yorgun, sen dinçsin.' : TESEL[KAR.ist.dusus % TESEL.length]];
rapor = { ok, tur: S.tur, gorev: M.id, ad: M.ad, puan: S.puan, yildiz: y, yildizN: y.filter(q => q.ok).length, para, xp, rutbe0: once, rutbe1: son, terfi: son.i > once.i, vurus: Object.assign({}, v), isabet: S.ist.atis ? Math.min(100, Math.round(100 * S.ist.isabet / S.ist.atis)) : 0, kombo: S.ist.enKombo, sure: S.t, yara: S.ist.yara, kacis: S.ist.kacis, sivil: S.sivil, dalga: dv, rekor: !!S.rek, madalya: od.madalya, basari: od.basari, odulPara: od.para, acilan: ac, kontrol: kt, faz: S.faz + 1, fazN: M.faz.length, sonraki: sn, fatura: fatura(), juri: S.tur === 'gosteri' ? gosRapor(ok) : null, inis: S.inis, donus: S.donus && S.donus.tam ? { us: S.donus.us, ad: usAd(S.donus.us), puan: S.donus.puan, txt: S.donus.txt, para: S.donus.para } : null, neden: b.neden, birak: !!b.birak, hedefler: [...S.hed, ...S.kal].map(o => ({ txt: o.txt, ok: o.ok, fail: o.fail, opt: o.opt })), soz: { who: SZ[0], txt: SZ[1], ad: KISI.k.ad, renk: KISI.k.renk }, oneri: S.tur === 'hemen' ? 'harekat' : S.tur === 'egitim' ? (DERS[DERS.indexOf(M) + 1] || {}).id || 'harekat' : sn ? 'sonraki' : ok ? 'menu' : 'tekrar' };
OPS_.end = rapor; OPS_.hint = ok ? 'Tamamlandı' : 'Tekrar deneyebilirsin'; OPS_.uyari = ''; kaydet(); BUS.emit('end', rapor);
}
const acik = i => { if (i === 0 || KAR.gorev[GOREV[i].id]) return true; let j = i - 1; while (j > 0 && GOREV[j].yan) j--; return !!KAR.gorev[GOREV[j].id]; }; // the base missions (yan) come in the story order but never lock the next one
const list = () => GOREV.map((g, i) => { const k = KAR.gorev[g.id], y = YER[g.yer]; return { id: g.id, no: i + 1, bolum: g.bolum, bolumAd: BOLUM[g.bolum].ad, ulke: BOLUM[g.bolum].ulke, ad: g.ad, alt: g.alt, acik: acik(i), bitti: !!k, yildiz: k ? k.yildiz : 0, y: k ? k.y : [false, false, false], puan: k ? k.puan : 0, enIyi: k ? k.sure : 0, devam: !!(KAR.devam && KAR.devam.gorev === g.id), brif: g.brif.map(b => ({ who: b[0], ad: KISI[b[0]].ad, renk: KISI[b[0]].renk, txt: b[1] })), hedefler: [...g.faz.flatMap(f => (f.hed || []).filter(o => !o.opt).map(o => o.txt)), ...(g.kal || []).filter(o => !o.opt).map(o => o.txt)], ek: [...(g.kal || []).filter(o => o.opt).map(o => o.txt)], fazlar: g.faz.map(f => f.ad), dusman: g.dusman.map(d => ({ type: d[0], ad: (JET[d[0]] || HAVA[d[0]] || HEDEF.TIP[d[0]] || { ad: d[0] }).ad, n: d[1] })), kanat: g.kanat.map(w => ({ who: w, ad: KISI[w].ad, rol: KISI[w].rol, renk: KISI[w].renk })), tavsiye: { jet: g.jet.filter(jetVar).concat(g.jet.filter(j => !jetVar(j))), yuk: g.yuk, yukAd: YKAD(g.yuk), neden: g.neden }, harita: { x: y.x, z: y.z, r: 24000, rota: g.rota, isaret: [{ k: 'hedef', x: y.x, z: y.z, ad: y.ad }, { k: 'basla', x: g.rota[0][0], z: g.rota[0][1], ad: 'Başlangıç' }] }, tod: g.tod, wx: g.wx, sureTxt: g.sure, zor: g.zor, odul: { para: Math.round(g.para * (k ? .5 : 1) * Z().od), xp: Math.round(g.xp * (k ? .4 : 1) * Z().od), jet: Object.keys(JETAC).find(j => JETAC[j].gorev === g.id && !KAR.jet[j]) || null }, resim: { type: g.jet[0], dusman: g.dusman[0][0], yer: g.yer, tod: g.tod, wx: g.wx }, ipucu: g.ipuc }; });
const YKAD = y => { const k = Object.keys(YK).find(q => YK[q] === y); return { yer: 'Yer saldırısı', sead: 'Radar avı', deniz: 'Deniz saldırısı', hava: 'Hava savaşı', karma: 'Karma yük' }[k] || 'Özel yük'; };
const bolumler = () => BOLUM.map((b, i) => { const l = GOREV.filter(g => g.bolum === i), n = l.filter(g => KAR.gorev[g.id]).length; return { i, ad: b.ad, ulke: b.ulke, txt: b.txt, n, max: l.length, p: n / l.length, ana: l.filter(g => !g.yan).reduce((a, g) => a + (KAR.gorev[g.id] ? 1 : 0), 0) / l.filter(g => !g.yan).length, yildiz: l.reduce((a, g) => a + (KAR.gorev[g.id] ? KAR.gorev[g.id].yildiz : 0), 0), acik: acik(GOREV.indexOf(l[0])) }; });
const cephe = () => { const u = {}; bolumler().forEach(b => { if (b.i < 3) u[b.ulke] = b.i === 2 ? (b.ana * 6 + (KAR.gorev.g19 ? 1 : 0)) / 7 : b.ana; }); return { ulke: u, yer: Object.keys(YER).map(k => ({ id: k, ad: YER[k].ad, x: YER[k].x, z: YER[k].z, k: YER[k].k, bizim: YER[k].u === 'vatan' || (u[YER[k].u] || 0) >= 1, vuruldu: GOREV.some(g => g.yer === k && KAR.gorev[g.id]) })) }; };
const sonraki = () => { const g = GOREV.find((q, i) => acik(i) && !KAR.gorev[q.id]); return g ? g.id : null; };
const dersler = () => DERS.map((d, i) => ({ id: d.id, no: i + 1, ad: d.ad, alt: d.alt, bitti: !!KAR.egitim[d.id], hedefler: d.faz.flatMap(f => f.hed.filter(o => !o.opt).map(o => o.txt)) }));
const RESIM = {
halka(o) {
const g = new THREE.Group(), r = o.r || 130, m = new THREE.MeshBasicMaterial({ color: 0x00e0b0, transparent: true, opacity: .9, depthWrite: false, fog: false, toneMapped: false }), m2 = new THREE.MeshBasicMaterial({ color: 0x40ffd8, transparent: true, opacity: .35, depthWrite: false, fog: false, toneMapped: false, side: THREE.DoubleSide });
const a = new THREE.Mesh(new THREE.TorusGeometry(r, r * .028, 6, 56), m), b = new THREE.Mesh(new THREE.RingGeometry(r * .82, r * .97, 56, 1), m2), cg = new THREE.BufferGeometry(), v = []; for (let i = 0; i < 8; i++) { const w = i * .7854, c = Math.cos(w), s = Math.sin(w), p = (u, t) => v.push(c * (1.14 * r + u) - s * t, s * (1.14 * r + u) + c * t, 0); for (const k of [1, -1]) { p(-r * .13, 0); p(r * .04, k * r * .1); p(0, 0); } } cg.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); m.side = THREE.DoubleSide; const ch = new THREE.Mesh(cg, m); g.add(a, b, ch); let t = 0;
g.userData = { update(e, dt) { t += dt || 0; const M = W.me, sira = OPS_.isaret && OPS_.isaret.e === e, d = M ? dist(M, e) : 1e4; ch.rotation.z = t * .5; b.visible = sira || d < 5000; m.opacity = (sira ? .75 + .25 * Math.sin(t * 5) : .28) * clamp(d / 260, .25, 1); m2.opacity = sira ? .22 + .12 * Math.sin(t * 5) : .05; m.color.setHex(sira ? 0x0fe8b4 : 0x3f8fe8); const k = 1 + (sira ? .02 * Math.sin(t * 5) : 0) + clamp((d - 3000) / 9000, 0, .8); a.scale.setScalar(k); }, kir() { }, dispose() { a.geometry.dispose(); b.geometry.dispose(); cg.dispose(); m.dispose(); m2.dispose(); } }; return g;
},
ikmal(o) {
const g = RESIM.halka(o), u = g.userData, up = u.update, r = o.r || 200, mk = new THREE.MeshLambertMaterial({ color: 0x6d7a4a }), ms = new THREE.MeshLambertMaterial({ color: 0xf2c14e }), pr = new THREE.MeshLambertMaterial({ color: 0xffffff, side: THREE.DoubleSide }), pk = new THREE.MeshLambertMaterial({ color: 0xe2452f, side: THREE.DoubleSide }), T_ = new THREE.Group(), kasa = new THREE.BoxGeometry(16, 11, 16), ser = new THREE.BoxGeometry(16.6, 2, 16.6), L = [];
T_.add(new THREE.Mesh(kasa, mk), new THREE.Mesh(ser, ms)); for (let i = 0; i < 8; i++) { const s = new THREE.SphereGeometry(20, 3, 6, i * .7854, .7854, 0, 1.35); L.push(s); const p = new THREE.Mesh(s, i & 1 ? pr : pk); p.position.y = 30; p.scale.y = .8; T_.add(p); } const li = new THREE.BufferGeometry(), v = []; for (let i = 0; i < 8; i++) v.push(0, 6, 0, Math.cos(i * .7854) * 19, 33, Math.sin(i * .7854) * 19); li.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); const lm = new THREE.LineBasicMaterial({ color: 0xdddddd }); T_.add(new THREE.LineSegments(li, lm)); T_.position.y = -r * .1; T_.scale.setScalar(2.2); g.add(T_); let t = 0;
u.update = (e, dt) => { up(e, dt); t += dt || 0; T_.rotation.y = t * .4; T_.rotation.z = Math.sin(t) * .06; for (const c of g.children) if (c.material && c.material.color && c !== T_) c.material.color.setHex(0xffa51c); }; const d0 = u.dispose; u.dispose = () => { d0(); kasa.dispose(); ser.dispose(); li.dispose(); lm.dispose(); for (const s of L) s.dispose(); for (const m of [mk, ms, pr, pk]) m.dispose(); }; return g;
},
seyirF() { const g = new THREE.Group(); let m = null; try { m = JETS.silah('seyir'); m.scale.setScalar(1.7); g.add(m); } catch (e) { } const am = new THREE.MeshBasicMaterial({ color: 0xffb35c, transparent: true, opacity: .8, blending: THREE.AdditiveBlending, depthWrite: false }), ag = new THREE.ConeGeometry(.45, 4.5, 8), a = new THREE.Mesh(ag, am); a.rotation.x = Math.PI / 2; a.position.z = 6.5; g.add(a); g.userData = { update(e) { a.scale.y = .8 + Math.random() * .5; if (m && m.userData && m.userData.update) try { m.userData.update(e, 0); } catch (x) { } }, kir() { }, dispose() { ag.dispose(); am.dispose(); if (m && m.userData && m.userData.dispose) m.userData.dispose(); } }; return g; },
gokkiran() {
const g = new THREE.Group(), GE = [], st = new THREE.MeshPhongMaterial({ color: 0x59626b, shininess: 40, specular: 0x333a40, flatShading: true }), dk = new THREE.MeshPhongMaterial({ color: 0x2b3036, shininess: 25, flatShading: true }), sa = new THREE.MeshPhongMaterial({ color: 0xc79a3a, flatShading: true }), pa = new THREE.MeshBasicMaterial({ color: 0xff5a2a, transparent: true, opacity: .6, blending: THREE.AdditiveBlending, depthWrite: false }), co = new THREE.MeshBasicMaterial({ color: 0xffa060 }), ku = new THREE.MeshBasicMaterial({ color: 0xff7a3a, transparent: true, opacity: .12, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }), R_ = [], K = new THREE.Group();
const add = (geo, m, x, y, z, p = g) => { GE.push(geo); const q = new THREE.Mesh(geo, m); q.position.set(x, y, z); p.add(q); return q; }; add(new THREE.CylinderGeometry(62, 70, 10, 8), dk, 0, 5, 0); add(new THREE.CylinderGeometry(50, 58, 8, 8), st, 0, 14, 0); add(new THREE.CylinderGeometry(30, 42, 16, 16), dk, 0, 26, 0); const col = new THREE.SphereGeometry(13, 20, 14); add(col, co, 0, 44, 0);
for (let i = 0; i < 4; i++) { const a = i * 1.5708 + .785, c = Math.cos(a), s = Math.sin(a); const p = add(new THREE.BoxGeometry(9, 74, 12), st, c * 30, 50, s * 30); p.rotation.set(0, -a, 0); p.rotateZ(.22); const t = add(new THREE.BoxGeometry(4, 40, 5), sa, c * 40, 34, s * 40); t.rotation.set(0, -a, 0); t.rotateZ(.55); add(new THREE.CylinderGeometry(6, 7, 14, 10), dk, c * 52, 22, s * 52); add(new THREE.CylinderGeometry(4.4, 4.4, 3, 10), pa, c * 52, 30.5, s * 52); add(new THREE.BoxGeometry(12, 7, 20), st, Math.cos(a + .785) * 60, 12, Math.sin(a + .785) * 60).rotation.y = -a - .785; }
K.position.y = 58; g.add(K); const N = [[15, 17, 20], [12.5, 14, 30], [10.5, 11.5, 34], [9, 10, 34]]; let y = 0; for (const [r1, r2, h] of N) { add(new THREE.CylinderGeometry(r1, r2, h, 12), st, 0, y + h / 2, 0, K); const rg = add(new THREE.TorusGeometry(r1 + 3.2, 1.6, 8, 24), pa, 0, y + h - 2, 0, K); rg.rotation.x = Math.PI / 2; R_.push(rg); add(new THREE.CylinderGeometry(r1 + 2.2, r1 + 2.2, 3, 12), dk, 0, y + h, 0, K); y += h; } for (let i = 0; i < 3; i++) { const a = i * 2.0944; const f = add(new THREE.BoxGeometry(3, 96, 7), dk, Math.cos(a) * 14, 60, Math.sin(a) * 14, K); f.rotation.y = -a; } add(new THREE.CylinderGeometry(12, 9, 10, 12, 1, true), dk, 0, y + 4, 0, K); K.rotation.z = .12;
const kb = new THREE.SphereGeometry(150, 32, 12, 0, 6.2832, 0, 1.5708); const kal = add(kb, ku, 0, 0, 0); const hg = new THREE.CylinderGeometry(5, 9, 2600, 10, 1, true), hm = new THREE.MeshBasicMaterial({ color: 0xffd0a0, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, side: THREE.DoubleSide }); add(hg, hm, 0, y + 1300, 0, K); const hg2 = new THREE.CylinderGeometry(26, 20, 2600, 12, 1, true), hm2 = new THREE.MeshBasicMaterial({ color: 0xff5010, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, side: THREE.DoubleSide }); add(hg2, hm2, 0, y + 1300, 0, K); const pg = new THREE.SphereGeometry(9, 16, 12), pm = new THREE.MeshBasicMaterial({ color: 0xffc080, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }), top = add(pg, pm, 0, y + 12, 0, K); g.scale.setScalar(2); let t = 0, yik = 0;
g.userData = { update(e, dt) { t += dt || 0; const d = e.dolum || 0, al = e.alive !== false; pa.opacity = al ? .25 + .7 * d * (.8 + .2 * Math.sin(t * (4 + 20 * d))) : 0; co.color.setRGB(1, .35 + .6 * d, .15 + .7 * d * d); R_.forEach((r, i) => { const u = clamp(d * 4 - i, 0, 1); r.scale.setScalar(1 + u * .12 + Math.sin(t * 9 + i) * .03 * d); }); K.rotation.y = t * .1; kal.visible = al && e.tut > .9; ku.opacity = .08 + .05 * Math.sin(t * 2.2); const s = e.vurT !== undefined && W.t ? S && S.t - e.vurT : 9; hm.opacity = s >= 0 && s < 1.2 ? (1 - s / 1.2) * .55 : 0; hm2.opacity = hm.opacity * .35; hm.visible = hm2.visible = hm.opacity > 0; pm.opacity = al && !e.kirik ? d * d * .85 : 0; top.scale.setScalar(.4 + d * 1.5 + Math.sin(t * 23) * .08 * d); if (e.kirik) { yik = Math.min(1, yik + (dt || 0) * .32); const u = yik * yik; K.rotation.set(0, .4, .12 + 1.36 * u); K.position.y = 58 - 26 * u; pa.opacity = 0; ku.opacity = 0; co.color.setRGB(.25, .08, .04); st.color.setHex(0x34302c); } }, kir(n) { if (n > .6) { K.rotation.z = .5; } }, dispose() { for (const q of GE) q.dispose(); for (const m of [st, dk, sa, pa, co, ku, hm, hm2, pm]) m.dispose(); } }; return g;
}
};
if (typeof HEDEF !== "undefined" && HEDEF) { const mk = HEDEF.make; HEDEF.make = function (t, o) { return RESIM[t] ? RESIM[t](o || {}) : mk.apply(HEDEF, arguments); }; if (!HEDEF.TIP.gokkiran) try { HEDEF.TIP.gokkiran = { ad: 'Gökkıran', hp: 1500, r: 100, k: 'bina', top: 300, cok: .3, dar: [90, 90], bos: 1 }; } catch (e) { } }
BUS.on('us', usOlay); if (typeof US !== 'undefined') try { US.tarih = () => S && S.tur === 'serbest' ? 'Serbest uçuş' : S && S.tur === 'egitim' ? 'Eğitim' : 'Harekâtın ' + (1 + Object.keys(KAR.gorev).length) + '. günü'; } catch (e) { }
BUS.on('figur', onFigur); BUS.on('kurtul', onKurtul); BUS.on('manevra', d => { if (S && S.d.ak && d && d.e === W.me) okulOlay(d); }); BUS.on('kill', onKill); BUS.on('hit', onHit); BUS.on('launch', onLaunch); BUS.on('miss', onMiss);
BUS.on('neden', d => { if (!S || !d || d.e !== W.me || !d.txt || S.bitti) return; const k = 'n_' + d.k; if (T - (soguk[k] === undefined ? -99 : soguk[k]) < 9) return; soguk[k] = T; C.not(d.txt, 'bilgi'); });
BUS.on('mws', d => { if (S && d && d.e === W.me && d.on) S.uyT = T; });
BUS.on('nefes', d => { if (!S || !W.me || S.bitti) return; S.nefT = T + d.sn; if (T - (soguk.nefes === undefined ? -99 : soguk.nefes) < 35) return; soguk.nefes = T; const l = ['Füze rampaları boşaldı, dolduruyorlar. Şimdi saldır!', 'Bataryalar nefes alıyor. Hemen dön ve vur!', 'Füzeleri bitti, yenisi yüklenene kadar vaktin var!']; radyo('g', l[S.nefN = ((S.nefN || 0) + 1) % 3], 3); });
const PMAP = { arkanda: 'kuyruk', yardim: 'kanatSikisti', ok_saldir: 'eSaldir', ok_serbest: 'eSaldir', ok_koru: 'eKoru', ok_kol: 'eDon', ok_bombala: 'eYer', gordum: 'kGordu', geliyorum: 'kGeliyor', kolda: 'kKolda', muhimmat: 'kBitti', yakit: 'kYakit', yerbitti: 'kYerBitti', hedefyok: 'kYok', fuze_sana: 'fuze', vuruldum: 'kanatYara', dostates: 'dost', atladim: 'kanatDustu', bomba: 'kBomba', top: 'kTop', kobra: 'kKobra', figur: 'kFigur' };
BUS.on('radio', d => { if (!S || !d || d.txt || !d.k || !PMAP[d.k]) return; const w = d.e && d.e.kisi; if (!w) return; const ev = PMAP[d.k], ok = d.k.startsWith('ok_') || d.k === 'hedefyok'; if (d.k === 'yardim') { d.e.dertT = T; if (d.hedef) d.e.dert = d.hedef.id; } if (d.k === 'arkanda') { if (T - (soguk.kuyruk === undefined ? -99 : soguk.kuyruk) < 20) return; soguk.kuyruk = T; } if (d.k === 'fuze_sana') { if (T - (soguk.fuze === undefined ? -99 : soguk.fuze) < 6) return; if (laf(ev, 4, w)) soguk.fuze = T; return; } if (d.k === 'vuruldum') { if (T - (d.e.yT || -99) < 25) return; d.e.yT = T; } if (d.k === 'dostates') { if (T - (soguk.dost === undefined ? -99 : soguk.dost) < 15) return; if (laf(ev, 3, w)) soguk.dost = T; return; } if (d.k === 'atladim') { if (laf(ev, 3, w)) d.e.atS = 1; return; }
if (ok) { for (const l of SOZ[ev]) if (l.w === w) { l.z = -999; said.delete(l.t); } } laf(ev, ok ? 3 : Math.min(2, num(d.pr, 1)), w); }); BUS.on('sivil', d => { if (S && d && benim(d.by)) sivilVur(d.e); });
return Object.assign(OPS_, {
KAR, KISI, SOZ, RUTBE, ZORLUK, YUKSELT, JETAC, YK, YER: HYER, GOREV, DERS, list, bolumler, cephe, dersler, sonraki, start, hizli, hayatta, egitim, tekrar, bastan, birak, tick, report: () => rapor, atla, load, save, sifirla, rutbe, jetVar, hangar, sec, yukselt, yuksOf, boyalar, boyaAl, basarilar, madalyalar, basariBak, yildizN: () => yildizN(KAR), zorluk(z) { if (ZORLUK[z]) { KAR.zorluk = z; kaydet(); } return KAR.zorluk; }, ad(a) { if (typeof a === 'string' && a.trim()) { KAR.ad = a.trim().slice(0, 18); kaydet(); } return KAR.ad; },
usGit, donusSec, defter, usler, usAd, /** air show programmes for the menu */ gosteriler,
radyo, laf: (ev, pr) => laf(ev, pr), telsizSus() { RAD.q.length = 0; }, _: { get S() { return S; }, C, get T() { return T; }, RAD, KOS, BASARI, get dur() { return S && S.bek; }, MADALYA, BOLUM, RESIM, fazaGir, bitir, bot(b) { if (S) S.bot = b; } }
});
})();