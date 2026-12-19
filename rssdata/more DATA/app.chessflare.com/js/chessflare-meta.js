;
(function() {
    "use strict"
    var privacy = window.ChessFlarePrivacy
    var pixel = document.currentScript ? .dataset.pixelId
    if (!privacy || !pixel || !/^[0-9]+$/.test(pixel)) return
    var initialized = false
    var lastPage = ""

    function canTrackPage() {
        // Never send authentication callbacks, reset tokens or arbitrary query data to Meta.
        if (/\/(auth|oauth|callback|reset-password|verify-email|invites)(\/|$)/.test(location.pathname)) return false
        if (/(?:^#|[&?])(access_token|id_token|token|code|password)=/i.test(location.hash || "")) return false
        var allowed = [
            "fbclid",
            "utm_source",
            "utm_medium",
            "utm_campaign",
            "utm_content",
            "utm_term",
            "utm_id",
            "campaign_id",
            "adset_id",
            "ad_id",
            "lang"
        ]
        return Array.from(new URLSearchParams(location.search).keys()).every(function(key) {
            return allowed.includes(key)
        })
    }

    function refresh() {
        if (!privacy.get() ? .marketing || !canTrackPage()) {
            if (window.fbq) window.fbq("consent", "revoke")
            lastPage = ""
            return
        }
        privacy.capture()
        if (!initialized) {
            var fbq = (window.fbq = function() {
                fbq.callMethod ? fbq.callMethod.apply(fbq, arguments) : fbq.queue.push(arguments)
            })
            if (!window._fbq) window._fbq = fbq
            fbq.push = fbq
            fbq.loaded = true
            fbq.version = "2.0"
            fbq.queue = []
            fbq("consent", "grant")
            fbq("set", "autoConfig", false, pixel)
            fbq("init", pixel)
            var script = document.createElement("script")
            script.async = true
            script.src = "https://connect.facebook.net/en_US/fbevents.js"
            document.head.appendChild(script)
            initialized = true
        } else window.fbq("consent", "grant")
        var page = location.origin + location.pathname
        if (page !== lastPage) {
            window.fbq("trackSingle", pixel, "PageView")
            lastPage = page
        }
    }
    window.addEventListener("chessflare:consent", refresh)
    document.addEventListener("inertia:navigate", refresh)
    window.addEventListener("popstate", refresh)
    window.addEventListener("hashchange", refresh)
    refresh()
})()