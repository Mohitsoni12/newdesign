/* Shared verbatim with vitrine/public/js/chessflare-privacy.js. */ ;
(function() {
    "use strict"
    if (window.ChessFlarePrivacy) return
    var CONSENT = "chessflare_consent_v2"
    var ATTRIBUTION = "chessflare_attribution_v1"
    var maxAge = 180 * 86400
    var domain = /(^|\.)chessflare\.com$/.test(location.hostname) ? "; Domain=chessflare.com" : ""
    var secure = location.protocol === "https:" ? "; Secure" : ""
    var keys = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "utm_id", "campaign_id", "adset_id", "ad_id"]

    function read(name) {
        try {
            var item = document.cookie.split("; ").find(function(part) {
                return part.startsWith(name + "=")
            })
            return item ? decodeURIComponent(item.slice(name.length + 1)) : null
        } catch (_) {
            return null
        }
    }

    function write(name, value, age) {
        document.cookie = name + "=" + encodeURIComponent(value) + "; Path=/; SameSite=Lax; Max-Age=" + age + domain + secure
    }

    function consent() {
        try {
            var value = JSON.parse(read(CONSENT))
            return value &&
                value.version === 2 &&
                typeof value.statistics === "boolean" &&
                typeof value.marketing === "boolean" &&
                value.updatedAt <= Date.now() &&
                value.updatedAt > Date.now() - maxAge * 1000 ?
                value :
                null
        } catch (_) {
            return null
        }
    }

    function clearAttribution() {;
        [ATTRIBUTION, "_fbc", "_fbp"].forEach(function(name) {
            write(name, "", 0)
            // Remove legacy host-only cookies as well as the new shared cookies.
            document.cookie = name + "=; Path=/; Max-Age=0" + secure
        })
    }

    function attribution() {
        if (!consent() ? .marketing) return null
        try {
            var value = JSON.parse(read(ATTRIBUTION))
            return value && value.at > Date.now() - 90 * 86400000 && value.at <= Date.now() ? value : null
        } catch (_) {
            return null
        }
    }

    function capture() {
        if (!consent() ? .marketing) {
            clearAttribution()
            return
        }
        var query = new URLSearchParams(location.search)
        var click = query.get("fbclid")
        if (click && /^[A-Za-z0-9_-]{1,500}$/.test(click)) {
            var previous = read("_fbc")
            if (!previous || !previous.endsWith("." + click)) write("_fbc", "fb.1." + Date.now() + "." + click, 90 * 86400)
        }
        var touch = {}
        keys.forEach(function(key) {
            var value = query.get(key)
            if (value && value.length <= 150 && !/[\u0000-\u001f@]/.test(value)) touch[key] = value
        })
        // An internal navigation never replaces a real campaign touch with "direct".
        if (Object.keys(touch).length) {
            write(ATTRIBUTION, JSON.stringify({
                at: Date.now(),
                parameters: touch
            }), 90 * 86400)
        }
    }
    var previousConsent = read(CONSENT)

    function notify() {
        capture()
        window.dispatchEvent(new CustomEvent("chessflare:consent", {
            detail: consent()
        }))
    }
    window.ChessFlarePrivacy = {
        get: consent,
        attribution: attribution,
        set: function(preferences) {
            write(
                CONSENT,
                JSON.stringify({
                    version: 2,
                    functional: true,
                    statistics: preferences.statistics === true,
                    marketing: preferences.marketing === true,
                    updatedAt: Date.now()
                }),
                maxAge
            )
            previousConsent = read(CONSENT)
            if (!preferences.marketing && domain && navigator.sendBeacon) {
                navigator.sendBeacon("https://app.chessflare.com/api/marketing/consent/revoke", "")
            }
            notify()
        },
        capture: capture,
        cookie: read
    }
    // Cookies are shared across subdomains. Re-read on return to an already open tab.
    window.addEventListener("focus", function() {
        if (previousConsent !== read(CONSENT)) {
            previousConsent = read(CONSENT)
            notify()
        }
    })
    document.addEventListener("visibilitychange", function() {
        if (document.visibilityState === "visible") {
            if (previousConsent !== read(CONSENT)) {
                previousConsent = read(CONSENT)
                notify()
            }
        }
    })
    capture()
})()