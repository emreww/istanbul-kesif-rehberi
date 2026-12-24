-- 14. madde: kategorisi olmayan mekanlara, adlarından kategori verir. Tek işlemdir.
-- Yalnızca category_id boş olan kayıtları değiştirir; adı eşleşmeyenler boş kalır.
-- Eski hâle dönmek için verilen kategoriler yedek.places_kategori tablosunda tutulur.

begin;
set local lock_timeout = '10s';
set local statement_timeout = '2min';

insert into public.categories (id, name, slug) overriding system value values
  (139, 'Otopark', 'otopark'),
  (140, 'Akaryakıt İstasyonu', 'akaryakit-istasyonu'),
  (141, 'Taksi & Ulaşım', 'taksi-ulasim'),
  (142, 'Kamu Kurumu', 'kamu-kurumu'),
  (143, 'Kurs & Eğitim', 'kurs-egitim'),
  (144, 'Hizmet & Ofis', 'hizmet-ofis'),
  (145, 'Oto Servis', 'oto-servis'),
  (146, 'Elektronik & Beyaz Eşya', 'elektronik-beyaz-esya'),
  (147, 'Evcil Hayvan Ürünleri', 'evcil-hayvan-urunleri'),
  (148, 'Pastane & Tatlıcı', 'pastane-tatlici'),
  (149, 'Hamam', 'hamam')
on conflict (id) do nothing;

do $$
begin
  -- Sabit kimlikler (139-149) uygulama koduyla (lib/categories.ts) aynı olmalı
  if (select count(*) from public.categories where slug in ('otopark', 'akaryakit-istasyonu', 'taksi-ulasim', 'kamu-kurumu', 'kurs-egitim', 'hizmet-ofis', 'oto-servis', 'elektronik-beyaz-esya', 'evcil-hayvan-urunleri', 'pastane-tatlici', 'hamam')
        and id between 139 and 149) <> 11 then
    raise exception 'Yeni kategoriler eklenemedi, hiçbir şey değiştirilmedi';
  end if;
  if pg_get_serial_sequence('public.categories', 'id') is not null then
    perform setval(pg_get_serial_sequence('public.categories', 'id'),
                   (select max(id) from public.categories));
  end if;
end;
$$;

-- Sıralı kurallar: ilk eşleşen kazanır. Adlar küçük harfe ve Türkçe karaktersiz hâle çevrilir.
create temp table _kural (sira int primary key, kategori int, desen text) on commit drop;
insert into _kural values
  (1, 136, '\y(cami+|mescidi|kilisesi)$'),
  (2, 139, '\ytir parki'),
  (3, 29, '\yeczane(si)?\y'),
  (4, 19, '\yatm\y|\ybankamatik'),
  (5, 139, '\yispark\y|\yotopark|\ykatli oto ?park'),
  (6, 140, '^(shell|opet|bp|petrol ofisi|total|totalenergies|aytemiz|lukoil|po|tp|alpet|sunpet|go|kadoil|moil|termopet)$|\y(shell|opet|aytemiz|lukoil|alpet|petrol ofisi|kadoil|sunpet|totalenergies|turkiye petrolleri)\y|\ytotal energies|\ysharz\y|\yakaryakit|\ypetrol\y'),
  (7, 141, '\ytaksi\y|\yiskelesi\y|\yiett\y|\yminibus|\ydolmus|\yotogar|\ymetro istasyonu|\ymetrobus'),
  (8, 79, '\yveteriner'),
  (9, 92, '\ydis (hekim|klini|poliklini|hastane|merkez)|\ydent(al)?\y|\yagiz ve dis'),
  (10, 70, '\yhastane|\yhospital\y'),
  (11, 89, '\ykirtasiye'),
  (12, 78, '\yhali yikama|\ycamasirhane|\ykuru temizleme'),
  (13, 115, '\yanaokul|\ykres(i)?\y|\ycocuk yuvasi|\ygunduz bakim'),
  (14, 14, '\ylise(si)?\y|\yilkokul|\yortaokul|\yilkogretim|\yokul(u|lari)?\y|\ykolej(i|leri)?\y|\yimam hatip|\ymesleki egitim|\yogretim kurum|\yozel egitim'),
  (15, 36, '\yuniversite(si)?\y|\yfakulte|\ykampus|\yyerleskesi\y|\ymeslek yuksek|\yyuksekokul'),
  (16, 9, '\yaile sagligi|\yaile sagl?ik|\ysaglik (ocagi|merkezi)|\ytip merkezi|\ypoliklini|\yklinik|\yklinigi|\yasm\y|\ydispanser|\ytoplum sagligi'),
  (17, 136, '^(?!.*\y(hotel|otel|cafe|kafe|restoran|restaurant|market|kebap|lokanta|aile sagligi|apart|suites?|eczane|parki$|is hani)\y).*(\ycami+i?\y|\ycamisi\y|\ymescid|\ymescit|\ykilise|\ysinagog|\yhavra|\yturbe|\ycemevi|\ychurch\y|\ymosque\y|\ysurp\y|\yaya\y|\yayios\y|\ydergah|\ytekke|\yhz\y|\ymanastir)'),
  (18, 149, '\yhamam'),
  (19, 6, '^(?!.*\y(hotel|otel|cafe|kafe|restoran|restaurant|market|kebap|lokanta|aile sagligi|apart|suites?|eczane|parki$|is hani)\y).*(\ykasri\y|\ykosku\y|\ymedrese|\ykulliye|\ysarnic|\ybedesten|\yhani$|\y(topkapi|dolmabahce|beylerbeyi|ciragan|yildiz|tekfur|aynalikavak) sarayi)'),
  (20, 46, '\ykalesi\y|\ysurlari\y'),
  (21, 30, '\yaniti?\y|\yheykeli'),
  (22, 25, '\yplaji?\y'),
  (23, 64, '\ymezarlig'),
  (24, 3, '\ymuze(si)?\y|\ymuseum'),
  (25, 39, '\ykutuphane'),
  (26, 66, '\yitfaiye'),
  (27, 28, '\ypolis\y|\ykarakol|\yemniyet (mudurlugu|amirligi)|\yjandarma'),
  (28, 11, '\yptt\y|\ypostane'),
  (29, 40, '\ybelediye(si)? (baskanligi|binasi|hizmet|ek hizmet)|\ybelediyesi$'),
  (30, 63, '\yadliye|\yadalet sarayi'),
  (31, 142, '\ymuhtarlig|\ykaymakam|\ymudurlugu\y|\ynufus|\yvergi dairesi|\ynoter|\yvaliligi|\ycezaevi'),
  (32, 102, '\ykonsoloslug'),
  (33, 81, '\ycesme(si|ler|leri)?\y|\ysebil'),
  (34, 33, '\ycocuk (parki|oyun)|\yoyun parki'),
  (35, 53, '\ypazar ?(yeri|alani)|\y(halk|semt) pazari|\y(sali|persembe|cuma|carsamba|cumartesi|pazartesi) pazar'),
  (36, 4, '\ypark(i)?$|\ykorusu\y|\ykoru$|\ybahcesi parki|\ykent ormani|\ytabiat parki|\ymillet bahcesi|\ymesire'),
  (37, 93, '\yavm\y|\yalisveris merkezi'),
  (38, 84, '\ysinema|\ycinemaximum|\ycinema\y'),
  (39, 85, '\ytiyatro|\ysahnesi\y'),
  (40, 83, '\ykultur (merkezi|ve sanat|evi)|\ysanat merkezi|\ysanat evi'),
  (41, 8, '\ysanat galerisi|\ygaleri(si)? sanat|\yart gallery'),
  (42, 143, '\ysurucu kursu|\ydershane|\ykurs(u|lari)?\y|\ymotorlu tasit|\yetut|\yakademi(si)?\y|\yegitim (merkezi|kurum)|\ydil okulu'),
  (43, 45, '\ytoplum merkezi|\ygenclik merkezi|\ybilgi evi|\yhalk egitim|\ydernegi|\yvakfi\y|\yismek\y|\yaile yasam|\yyasam merkezi'),
  (44, 100, '\yhostel'),
  (45, 60, '\ypansiyon'),
  (46, 22, '\yhotel|\yotel(i|leri)?\y|\ysuites?\y|\yapart\y|\yresidence\y|\ykonukevi|\ymisafirhane'),
  (47, 127, '\yspor salonu'),
  (48, 24, '\yhali saha|\ytenis kort|\yfutbol sahasi|\ystadi?\y|\ystadyum'),
  (49, 98, '\yfitness|\ygym\y|\ymacfit|\ypilates|\yyoga\y'),
  (50, 51, '\yspor (kulubu|merkezi|kompleksi|tesis)'),
  (51, 144, '\ydoviz|\yexchange\y|\ykargo\y|\ysigorta|\yemlak|\ygayrimenkul|\yterzi|\ygetir\y|\yfotograf|\yfoto\y|\ymatbaa|\ydugun salonu|\ynikah|\ycilingir|\ytercume|\yhukuk|\yavukat|\ymuhasebe|\ydovme|\ytattoo'),
  (52, 77, '\yoto yikama|\yauto wash|\ycar wash'),
  (53, 73, '\yrent a car|\yarac kiralama|\yoto kiralama'),
  (54, 145, '\yoto\y|\yotomotiv|\ylastik|\yservis(i)?$|\ysanayi|\yaku\y|\ymotor(lu)?\y|\ymuayene ist|\ytuvturk|\ykaporta|\yegzoz|\yjant'),
  (55, 74, '\yturizm\y|\yseyahat|\ytravel\y|\ytour(s)?\y'),
  (56, 87, '\ykuyumcu|\ysarraf|\ypirlanta|\ymucevher|\yjewel'),
  (57, 75, '\yoptik\y|\ygozluk'),
  (58, 105, '\yayakkabi|\ykundura|\yflo\y'),
  (59, 101, '\yturk telekom|\yvodafone|\yturkcell|\ygsm\y|\yiletisim\y|\ytelefoncu'),
  (60, 82, '\ybilgisayar|\ycomputer'),
  (61, 146, '\yarcelik|\ybeko\y|\ybosch\y|\yvestel|\ysiemens|\yprofilo|\yregal\y|\ysamsung|\yelektronik|\yelektrik|\yteknosa|\ymedia ?markt|\ybeyaz esya|\ysaat\y|\yisitme cihaz|\ymedikal|\yaydinlatma|\yavize'),
  (62, 18, '\ykoctas|\ybauhaus|\ynalbur|\yhirdavat|\yyapi market|\yinsaat|\yseramik|\yboya\y'),
  (63, 90, '\ymobilya|\yhali\y|\yperde|\yzuccaciye|\yev tekstil|\ymadame coco|\yenglish home|\yikea\y|\yyatak\y|\ybellona|\yistikbal|\ydekor|\ykarpet'),
  (64, 56, '\ykuafor|\yberber|\ycoiffeur'),
  (65, 91, '\yguzellik|\ybeauty|\yepilasyon|\ygratis\y|\ywatsons|\ykozmetik|\ycosmetic|\yparfum|\ynail\y|\yrossmann'),
  (66, 122, '\yoyuncak|\ytoyzz'),
  (67, 58, '\ykitabevi|\ykitap|\ysahaf|\yd&r\y'),
  (68, 52, '\ycicek'),
  (69, 147, '\ypet ?shop|\ypet\y|\yakvaryum'),
  (70, 34, '\ykasap|\ykasab|\yet (dunyasi|galerisi|pazari)|\ysarkuteri'),
  (71, 37, '\ymanav'),
  (72, 21, '\yfirin|\yborek|\ysimit|\yekmek|\yunlu mamul|\ybakery'),
  (73, 148, '\ydondurma|\ycikolata|\ypastane|\ypatisserie|\ytatli|\ybaklava|\ylokum|\yhelva|\ysekerleme|\yhaci bekir'),
  (74, 121, '\ytekel\y'),
  (75, 20, '\ymigros|\ysok market|\ysok$|\ya ?101\y|\ycarrefour|\ybim\y|\ymacrocenter|\yhakmar|\yonur market|\ysupermarket|\yhipermarket|\yfile market'),
  (76, 16, '\ykuruyemis|\yaktar|\ybaharat|\ypeynir|\ymarket|\ybakkal|\ygida\y'),
  (77, 57, '\ybufe'),
  (78, 35, '\ydoner|\yburger|\ypizza|\ycig ?kofte|\ydurum\y|\ytost|\ykumpir|\ymcdonald|\ykfc\y|\ypopeyes'),
  (79, 76, '\ybar\y|\ybirahane'),
  (80, 95, '\ypub\y'),
  (81, 2, '\ycafe|\ykafe|\ycoffee|\ykahve|\ycay (bahcesi|evi|ocagi)|\ystarbucks|\ykiraathane|\ynargile'),
  (82, 1, '\yrestoran|\yrestaurant|\ylokanta|\ykebap|\ykebab|\ykofte|\yocakbasi|\ybalik|\ypide|\ylahmacun|\ycorba|\ymeyhane|\ysofrasi|\ysosyal tesis|\yizgara|\ypilav|\ymanti|\ysteak|\ykokorec|\ymutfak|\ymutfagi|\yev yemekleri'),
  (83, 49, '\ytekstil|\ysarac|\yderi\y|\ygiyim|\ybutik|\ymoda\y|\ygelinlik|\ycanta|\yic giyim|\ycorap|\yboutique|\ywear\y|\yjeans|\ydefacto|\ylc waikiki|\ykoton\y|\ytrikotaj|\ydikimevi');

create temp table _sonuc_kategori on commit drop as
select id, lower(translate(name, 'İIıŞşĞğÜüÖöÇçÂâÎîÛû', 'iiissgguuooccaaiiuu')) as ad, null::int as kategori
from public.places
where category_id is null and status = 'approved';

-- Kural başına tek geçiş: PostgreSQL ~32 derlenmiş desen saklar; kayıt başına tüm desenleri
-- denemek her seferinde yeniden derletir ve zaman aşımına uğrar.
do $$
declare
  k record;
begin
  for k in select kategori, desen from _kural order by sira loop
    update _sonuc_kategori set kategori = k.kategori
    where kategori is null and ad ~ k.desen;
  end loop;
end;
$$;
delete from _sonuc_kategori where kategori is null;

create schema if not exists yedek;
revoke all on schema yedek from public, anon, authenticated;
create table if not exists yedek.places_kategori (id uuid primary key, kategori int);
insert into yedek.places_kategori select id, kategori from _sonuc_kategori on conflict (id) do nothing;

update public.places p set category_id = s.kategori
from _sonuc_kategori s where s.id = p.id and p.category_id is null;

commit;

select
  (select count(*) from yedek.places_kategori) as kategori_verilen,
  (select count(*) from public.places where status = 'approved' and category_id is null) as kategorisiz_kalan,
  (select count(*) from public.places where status = 'approved' and category_id = 136) as dini_yapi;

-- Geri alma:
-- update public.places p set category_id = null from yedek.places_kategori y
--   where y.id = p.id and p.category_id = y.kategori;
