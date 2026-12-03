# Vercel web paneli

Telefon tarayıcısında çalışan ana uygulama. Veritabanı, mağaza geçmişi ve analytics yoktur. Riot parolası bu uygulamaya girilmez; yalnızca Riot'un tahsis ettiği RSO/OIDC yetkilendirme sayfasına yönlendirilir.

## Önemli sınır

Riot RSO/OIDC istemci bilgileri herkese açık bir genel OAuth yapılandırması değildir. Bu projeyi canlıya almak için Riot'tan uygulamanıza özel olarak tahsis edilmiş client ID, izinli callback ve endpoint bilgileri gerekir. Bu bilgiler yokken `Riot ile bağlan` güvenli olarak etkinleşmez; herhangi bir şifre toplama veya resmî olmayan giriş akışı uygulanmamıştır.

## Yerelde çalıştırma

```powershell
cd C:\Users\bugra\ValorantShopChecker
npm install
Copy-Item apps/web-panel/.env.example apps/web-panel/.env.local
npm run dev
```

Panel parolası için scrypt değeri üretin (çıktıyı yalnız `.env.local` içindeki `PANEL_PASSWORD_HASH` alanına koyun):

```powershell
node -e "const c=require('crypto');const s=c.randomBytes(16);const h=c.scryptSync(process.argv[1],s,32,{N:16384,r:8,p:1});console.log('scrypt$16384$8$1$'+s.toString('base64url')+'$'+h.toString('base64url'))" "parolanız"
```

`SESSION_SECRET` ve `OAUTH_TRANSIENT_SECRET` için en az 32 karakterlik rastgele base64url değerleri kullanın. Üretim ortamında bunları sadece Vercel Project Settings → Environment Variables altında tanımlayın.

## Dağıtım

Vercel'de **Root Directory** olarak `apps/web-panel` seçin. `RIOT_OAUTH_REDIRECT_URI` değerini tam olarak `https://alanadın.com/api/auth/riot/callback` yapın ve Riot tarafında yalnız bu tek URL'yi kaydedin. Vercel bölgesi `fra1` olarak ayarlanmıştır.

## Güvenlik özellikleri

- 30 dakikalık, `HttpOnly`, `Secure`, `SameSite=Strict`, AES-GCM ile şifreli oturum çerezi
- OAuth `state`, `nonce`, PKCE S256 ve callback dönüşünün taşıyabilmesi için `SameSite=Lax` olan 10 dakikalık geçici çerez
- ID token issuer/audience/nonce doğrulaması
- Giriş/çıkışta same-origin CSRF kontrolü; çıkışta çerez silme
- `no-store`, CSP, HSTS, frame/referrer/permissions header'ları
- IP başına shop rate limit (Vercel'de dağıtık kalıcılık istenirse Redis/KV ile değiştirilmelidir)
- Token, URL parametresi ve shop içeriği loglanmaz; shop sağlayıcısı yalnız sunucudan çağrılır

`SHOP_PROVIDER_URL`, sağlayıcının onaylı sunucu endpoint'i olmalıdır. Tarayıcı hiçbir Riot token'ını görmez. Sağlayıcı bu projeye dâhil değildir ve ilgili Riot sözleşmeleri/izinleri sağlanmadan uygulanmamalıdır.
