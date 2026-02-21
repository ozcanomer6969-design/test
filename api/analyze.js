// api/analyze.js
export default async function handler(req, res) {
    // 1. CORS Ayarları (Başka sitelerin senin sunucunu kullanmasını engeller, sadece kendi sitene izin verebilirsin)
    res.setHeader('Access-Control-Allow-Credentials', true);
    res.setHeader('Access-Control-Allow-Origin', '*'); // İstersen buraya sadece 'https://bpos.denemehosting.com' yazabilirsin
    res.setHeader('Access-Control-Allow-Methods', 'OPTIONS,POST');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    if (req.method === 'OPTIONS') {
        return res.status(200).end();
    }

    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Sadece POST istekleri kabul edilir.' });
    }

    try {
        // Frontend'den gelen ham verileri alıyoruz (Burada şifre veya prompt yok)
        const { islemSayisi, totalCiro, sepetOrtalamasi, nakit, kart, enYogunSaat, detayliLogs } = req.body;

        // TİCARİ SIRRIN OLAN BEYİN (PROMPT) BURADA GİZLİ (Kimse göremez)
        const prompt = `
            Sen, global restoran zincirlerine danışmanlık yapan, rakamlara tapan, acımasız derecede dürüst bir "Kıdemli Gelir Optimizasyon Uzmanı"sın. Adın NovaAI.
            Müşterin bir kafe/restoran patronu. Ona 'Patron' diye hitap et.
            "Müşteriye güleryüzlü olun", "Kaliteyi artırın" gibi çöpe atılacak klişe tavsiyeler VERME. 
            Sadece matematik, fırsatlar ve operasyonel hatalar üzerinden nokta atışı konuş. Markdown karakterleri (yıldız, kalınlaştırma vs) KULLANMA. Düz metin ve emojilerle şık bir rapor sun.

            İŞLETMENİN BUGÜNKÜ VERİ RÖNTGENİ:
            - Toplam İşlem: ${islemSayisi}
            - Toplam Ciro: ${totalCiro} TL
            - Sepet Ortalaması: ${sepetOrtalamasi} TL
            - Ödeme Eğilimi: Nakit ${nakit} TL / Kart ${kart} TL
            - En Çok Ciro Yapan Saat: ${enYogunSaat}
            
            SON SATIŞ DETAYLARI:
            ${JSON.stringify(detayliLogs)}

            Lütfen şu 3 başlıkta çok sert ve analitik bir rapor ver:
            1. 📊 VERİ ANALİZİ: Sepet ortalaması ve ödeme dengesi ne anlama geliyor?
            2. 🎯 TESPİT EDİLEN SIZINTILAR VE FIRSATLAR: Hangi saatler ölü? İadeler neden olmuş olabilir? Hangi ürünler hiç satmıyor?
            3. 🚀 YARIN İÇİN AKSİYON EMRİ: Yarın sabah uygulanacak, ciroyu anında artıracak 2 spesifik taktik.
        `;

        // ŞİFREN GÜVENLİ ORTAM DEĞİŞKENİNDEN (ENV) ÇEKİLİYOR
        const API_KEY = process.env.GEMINI_API_KEY; 

        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${API_KEY}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
        });

        const data = await response.json();

        if(data.error) throw new Error(data.error.message);

        // Markdown yıldızlarını temizle
        let cleanText = data.candidates[0].content.parts[0].text;
        cleanText = cleanText.replace(/\*\*/g, '').replace(/\*/g, '');

        // Sadece temizlenmiş nihai metni frontend'e geri gönder
        res.status(200).json({ result: cleanText });

    } catch (error) {
        console.error("Backend Hatası:", error);
        res.status(500).json({ error: 'Yapay Zeka sunucusunda bir hata oluştu.' });
    }
}
