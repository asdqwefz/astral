const WEBHOOK_URL = 'https://discord.com/api/webhooks/1469441989459312896/05ITDiiyL-xyBqJNlaSMsYzP8bPzRvt74MJt7beOXTN_Zez-zM7sHhz-Ia3T0UTEm1zJ';

async function getUserInfo() {
    const info = {
        browser: navigator.userAgent.includes('Chrome') ? 'Chrome' : 
                 navigator.userAgent.includes('Firefox') ? 'Firefox' : 
                 navigator.userAgent.includes('Safari') ? 'Safari' : 
                 navigator.userAgent.includes('Edge') ? 'Edge' : 'Unknown',
        os: navigator.platform.includes('Win') ? 'Windows' : 
            navigator.platform.includes('Mac') ? 'macOS' : 
            navigator.platform.includes('Linux') ? 'Linux' : 
            navigator.platform.includes('Android') ? 'Android' : 
            navigator.platform.includes('iOS') ? 'iOS' : 'Unknown',
        deviceType: /Mobile|Android|iPhone|iPad/.test(navigator.userAgent) ? 'Mobil' : 'Masaüstü',
        language: navigator.language || 'Unknown',
        screenResolution: `${screen.width}x${screen.height}`,
        colorDepth: `${screen.colorDepth} bit`,
        onlineStatus: navigator.onLine ? 'Çevrimiçi' : 'Çevrimdışı',
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        timestamp: new Date().toLocaleString('tr-TR', { 
            timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
        })
    };

    try {
        const ipResponse = await fetch('https://api.ipify.org?format=json');
        const ipData = await ipResponse.json();
        info.ipAddress = ipData.ip;

        try {
            const geoResponse = await fetch(`https://ipapi.co/${ipData.ip}/json/`);
            const geoData = await geoResponse.json();
            info.country = geoData.country_name || 'Unknown';
            info.city = geoData.city || 'Unknown';
            info.region = geoData.region || 'Unknown';
        } catch (e) {
            info.country = 'Unknown';
            info.city = 'Unknown';
            info.region = 'Unknown';
        }
    } catch (e) {
        info.ipAddress = 'Unknown';
        info.country = 'Unknown';
        info.city = 'Unknown';
        info.region = 'Unknown';
    }

    return info;
}

function getOSVersion() {
    const ua = navigator.userAgent;
    if (ua.includes('Windows')) {
        if (ua.includes('Windows NT 10.0')) return 'Windows 10/11';
        if (ua.includes('Windows NT 6.3')) return 'Windows 8.1';
        if (ua.includes('Windows NT 6.2')) return 'Windows 8';
        if (ua.includes('Windows NT 6.1')) return 'Windows 7';
        return 'Windows';
    }
    if (ua.includes('Mac OS X')) {
        const match = ua.match(/Mac OS X (\d+[._]\d+)/);
        if (match) {
            const version = match[1].replace('_', '.');
            if (version.startsWith('10.15')) return 'macOS Catalina';
            if (version.startsWith('10.14')) return 'macOS Mojave';
            if (version.startsWith('11.')) return 'macOS Big Sur';
            if (version.startsWith('12.')) return 'macOS Monterey';
            if (version.startsWith('13.')) return 'macOS Ventura';
            if (version.startsWith('14.')) return 'macOS Sonoma';
            return `macOS ${version}`;
        }
        return 'macOS';
    }
    if (ua.includes('Linux')) return 'Linux';
    return 'Unknown';
}

async function sendDiscordWebhook(userInfo) {
    if (!WEBHOOK_URL || WEBHOOK_URL === 'YOUR_DISCORD_WEBHOOK_URL_HERE') {
        console.warn('Discord webhook URL not configured');
        return;
    }

    const osVersion = getOSVersion();
    const now = new Date();
    const time = now.toLocaleTimeString('tr-TR', { 
        hour: '2-digit', 
        minute: '2-digit', 
        second: '2-digit' 
    });
    const date = now.toLocaleDateString('tr-TR', { 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
    });
    const onlineStatus = userInfo.onlineStatus === 'Çevrimiçi' ? '🟢 Çevrimiçi' : '🔴 Çevrimdışı';
    
    const embed = {
        title: '🎮 Yeni İndirme',
        description: 'Birisi Legend Shadows oyununu indirmek istiyor!',
        color: 0x8a2be2,
        fields: [
            {
                name: '🌍 Konum Bilgileri',
                value: `🏳️ **Ülke:** ${userInfo.country || 'Unknown'}\n🏙️ **Şehir:** ${userInfo.city || 'Unknown'}\n🌐 **IP Adresi:** ${userInfo.ipAddress || 'Unknown'}\n📍 **Bölge:** ${userInfo.region || 'Unknown'}`,
                inline: false
            },
            {
                name: '📱 Cihaz Bilgileri',
                value: `🌐 **Tarayıcı:** ${userInfo.browser}\n💻 **İşletim Sistemi:** ${userInfo.os}\n📱 **Cihaz Türü:** ${userInfo.deviceType}\n🔧 **Platform:** ${osVersion}`,
                inline: false
            },
            {
                name: '⏰ İndirme Detayları',
                value: `📅 **Tarih:** ${date}\n🕐 **Saat:** ${time}\n🌍 **Zaman Dilimi:** ${userInfo.timezone}`,
                inline: false
            },
            {
                name: '📊 Ek Bilgiler',
                value: `🖥️ **Ekran Çözünürlüğü:** ${userInfo.screenResolution}\n🎨 **Renk Derinliği:** ${userInfo.colorDepth}\n🌐 **Dil:** ${userInfo.language}\n📱 **Online Durum:** ${onlineStatus}`,
                inline: false
            }
        ],
        timestamp: new Date().toISOString(),
        footer: {
            text: 'Legend Shadows Game Tracker'
        }
    };

    try {
        await fetch(WEBHOOK_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                embeds: [embed]
            })
        });
    } catch (error) {
        console.error('Discord webhook error:', error);
    }
}

function initDownloadTracking() {
    const downloadButtons = document.querySelectorAll('.download-btn, .cta-button');
    
    downloadButtons.forEach(button => {
        button.addEventListener('click', async function(e) {
            const originalHref = this.getAttribute('href');
            
            if (originalHref && originalHref.startsWith('http')) {
                const userInfo = await getUserInfo();
                await sendDiscordWebhook(userInfo);
            }
        });
    });
}

document.addEventListener('DOMContentLoaded', function() {
    initDownloadTracking();
});

