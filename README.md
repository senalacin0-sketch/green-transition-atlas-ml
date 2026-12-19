# Yeşil Dönüşüm Atlası

[Canlı atlası aç](https://yesil-donusum-atlasi.chirpylyre8.chatgpt.site)

Kişi başına gelir artarken kişi başına CO₂ emisyonu azalabilir mi? 2000 ve 2019 için her iki göstergesi de mevcut 186 ülke ve bölgenin 51’inde bu iki değişim birlikte görüldü. Bu karşılaştırma yalnızca iki uç yılı kapsar.

## Atlası keşfet

- 213 ülke ve bölge için 14 göstergeyi 2000–2020 aralığında karşılaştır.
- Yıl ve gösterge seçerek sıralamaları incele ve seçtiğin verileri CSV olarak indir.
- Beş soruluk testi çöz ve model sonuçlarını SHAP grafikleriyle incele.

## Analiz

[World Development Indicators](https://databank.worldbank.org/source/world-development-indicators) verileri Python, pandas ve scikit-learn ile analiz edildi. Hedef [kişi başına CO₂ emisyonu](https://data.worldbank.org/indicator/EN.GHG.CO2.PC.CE.AR5). Aynı yılın 13 göstergesi kullanıldı. Eğitim 2000–2016, test 2017–2020 dönemini kapsıyor.

| Model | MAE | RMSE | R² |
| --- | ---: | ---: | ---: |
| Random Forest | 0,590 | 1,873 | 0,924 |
| Gradient Boosting | 0,992 | 3,557 | 0,726 |
| Doğrusal regresyon | 1,835 | 4,782 | 0,504 |

Model sonuçları orijinal analizdeki toplu kayıtları da içeriyor. Atlas ülke karşılaştırmalarında bu toplamları dışarıda bırakıyor. Eksik yıllar grafikte boş kalıyor. Özellikle 2020 kapsamı sınırlı.

## Yerel çalıştırma

Bu depo statik web arayüzünü, işlenmiş verileri ve analiz çıktılarını içerir. Model eğitim defteri ayrı tutulmuştur. Python 3 ile proje klasöründe aşağıdaki komutu çalıştırıp [yerel siteyi](http://localhost:8000) açabilirsin.

```sh
python -m http.server 8000
```
