# NEF Travel Strateji Tüzüğü (kurucu onaylı, 09.12.2026)

> Bu doküman projenin ana referansıdır. Aynı metin Supabase `private.strategy_charter` tablosunda tutulur ve her AI ajanının her çalışmasında bağlam olarak okunur. Değişiklik yalnızca kurucu onayıyla, sürüm numarası artırılarak yapılır.

## Kuzey yıldızı
NEF Travel, dünyanın tek durak seyahat platformu ve küresel pazaryeridir: milyonlarca kullanıcı, 11 hizmet (uçak, konaklama, transfer, eSIM, araç kiralama, turistik noktalar, sigorta, turlar, lounge, fast track, otobüs), tek AI planlayıcı, tek sepet, dürüst toplam fiyat. Hedef: unicorn (1 milyar $+ değerleme). primeSIM'in iştirakidir; primeSIM ile bağlantılı ama ayrı yapıdır.

## Booking.com ve Trip.com'dan daha iyi olmamızı sağlayan 10 fark
1. AI Concierge: 11 hizmeti tek sohbette planlar.
2. Dürüst toplam fiyat: vergi, ücret, depozito ilk ekranda.
3. Her yolculuğa eSIM (primeSIM): iner inmez online.
4. Havalimanı akışı: fast track → lounge → karşılama → transfer.
5. Tek sepet, tek ödeme, seyahat cüzdanı.
6. Proaktif aksaklık yönetimi (Guardian).
7. NEF Miles: hizmetler arası tek sadakat.
8. İçerik üretici ve affiliate pazaryeri.
9. B2B / white-label API.
10. Şeffaf AI ekibi ve insan onayı.

## Oyun kurucu model (üç katman)
1. Planlama ve güven katmanı NEF'indir: kullanıcı ilişkisi ve niyet verisi bizde kalır.
2. Köprü tedarik: yalnızca resmi affiliate / derin link / widget programları (Booking.com CJ, Trip.com, Travelpayouts, DiscoverCars, obilet, Omio, GetYourGuide, Viator...). Kazıma ve içerik kopyalama yasaktır (kurucu kararı 09.12.2026).
3. Doğrudan tedarik: hacim oluşunca API / bedbank ile tek sepete geçilir (Duffel, Hotelbeds, Expedia Rapid...).

Mezuniyet: bir markaya ayda 100+ rezervasyon → oran görüşmesi; bir dikeyde ayda 1.000+ çıkış tıklaması → meta-arama/API başvurusu; API sözleşmesi → NEF ödemesi ve paket indirimi.

## Yol haritası
- **Faz 0 · Temel (Ara 2026 – Şub 2027):** web + 23 ajan, eSIM canlı, 5 dikey canlı/partner, ilk gelir.
- **Faz 1 · Pazar yeri (Mar – Ağu 2027):** 11 dikey canlı, 500+ SEO sayfası, superapp mağazada, 250 bin aylık kullanıcı, 25 milyon $ yıllık GBV.
- **Faz 2 · Süper uygulama (Eyl 2027 – 2028):** tek sepet ve ödeme, NEF Miles, otomatik aksaklık yönetimi, 2 milyon aylık kullanıcı, 250 milyon $ GBV.
- **Faz 3 · Platform (2029+):** B2B / white-label API, creator pazaryeri, 12 dil, 10 milyon+ kullanıcı, 1 milyar $+ GBV.

Faz hedefleri `public.roadmap_targets` tablosunda; güncel değerler Ops Konsolu'ndaki "Unicorn yol haritası" panelinde izlenir.

## Değişmez kurallar
- Uydurma fiyat, stok, ortaklık veya istatistik yok; doğrulanmamış bilgi "(doğrulanmalı)".
- Örnek ilanlar etiketli ve noindex; partner yönlendirmeleri "partner sitesinde tamamlanır" ve `rel="sponsored"`.
- Para, fiyat, yayın, başvuru ve dış iletişim kurucu onayı olmadan yapılmaz; ajanlar hiçbir şeyi kendileri göndermez.
- primeSIM sistemlerine yazılmaz; primeSIM'den yalnızca herkese açık katalog okunur, talepler primeSIM ekibine onaylı olarak iletilir.
- Kişisel veri en azdır (KVKK/GDPR); ölçüm kişisel veri içermez.
- Her karar şu soruyla sınanır: "Bu bizi milyonlarca kullanıcıya ve unicorn hedefine yaklaştırıyor mu?"

## Öncelik: ilk 90 gün küresel bilinirlik (kurucu kararı 09.12.2026, tüzük v2)
- Ara 2026 – Mar 2027 arasında ana hedef neftravel.com'un dünya çapında tanınması ve trafik kazanmasıdır. Komisyon geliri bu dönemde ikincildir; hiçbir iş "komisyonu düşük" diye ertelenmez.
- Arama sonuçları, partner anlaşması ve pazarlık beklemeden, yalnızca kayıtla hemen erişilen resmi veri kaynaklarıyla doldurulur: Travelpayouts / Aviasales Data API (önbellekteki gerçek uçuş fiyatları, statik sayfalar için), Duffel self-serve (uçuş, konaklama, araç arama ve satış), affiliate widget'ları ve derin linkler. Kazıma yok kuralı geçerlidir.
- Bilinirlik kaldıraçları: her destinasyon × dikey için gerçek veriyle SEO sayfası, çok dilli içerik, AI Concierge'in paylaşılabilir planları, basın ve topluluk lansmanı, primeSIM müşteri tabanıyla çapraz tanıtım (primeSIM ekibinin onayıyla).
- Bu dönemin ölçütleri: oturum, indekslenebilir sayfa, paylaşılan plan, marka araması, basın/backlink.
