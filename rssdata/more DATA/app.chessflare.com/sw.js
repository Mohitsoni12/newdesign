if (!self.define) {
    let e, i = {};
    const n = (n, s) => (n = new URL(n + ".js", s).href, i[n] || new Promise(i => {
        if ("document" in self) {
            const e = document.createElement("script");
            e.src = n, e.onload = i, document.head.appendChild(e)
        } else e = n, importScripts(n), i()
    }).then(() => {
        let e = i[n];
        if (!e) throw new Error(`Module ${n} didn’t register its module`);
        return e
    }));
    self.define = (s, c) => {
        const r = e || ("document" in self ? document.currentScript.src : "") || location.href;
        if (i[r]) return;
        let t = {};
        const o = e => n(e, r),
            a = {
                module: {
                    uri: r
                },
                exports: t,
                require: o
            };
        i[r] = Promise.all(s.map(e => a[e] || o(e))).then(e => (c(...e), t))
    }
}
define(["./workbox-9e85e06f"], function(e) {
    "use strict";
    self.skipWaiting(), e.clientsClaim(), e.precacheAndRoute([{
        url: "favicon.ico",
        revision: "c110f9a9b8950a7ff4c7976a4b04ea9a"
    }, {
        url: "favicon-32x32.png",
        revision: "18c09ccc2bdb70eb7657ef245eb69730"
    }, {
        url: "apple-touch-icon.png",
        revision: "0ff468491f98169263deb305c2118022"
    }, {
        url: "manifest.webmanifest",
        revision: "ff4b19cfd4fce0ed5aed1b2a827dce51"
    }, {
        url: "manifest.webmanifest",
        revision: "63525fcfc74b947785c3227642dcf3c6"
    }], {}), e.cleanupOutdatedCaches(), e.registerRoute(({
        sameOrigin: e,
        url: i
    }) => e && i.pathname.startsWith("/build/assets/"), new e.StaleWhileRevalidate({
        cacheName: "cf-vite-assets-v1",
        plugins: [new e.ExpirationPlugin({
            maxEntries: 160,
            maxAgeSeconds: 604800
        })]
    }), "GET"), e.registerRoute(({
        sameOrigin: e,
        url: i
    }) => e && (i.pathname.startsWith("/images/") || i.pathname.startsWith("/svgs/") || i.pathname.startsWith("/icons/")), new e.CacheFirst({
        cacheName: "cf-static-media-v1",
        plugins: [new e.ExpirationPlugin({
            maxEntries: 240,
            maxAgeSeconds: 2592e3
        })]
    }), "GET"), e.registerRoute(({
        sameOrigin: e,
        url: i
    }) => e && (i.pathname.startsWith("/vendor/stockfish/") || i.pathname.startsWith("/stockfish/")), new e.CacheFirst({
        cacheName: "cf-chess-engines-v1",
        plugins: [new e.ExpirationPlugin({
            maxEntries: 30,
            maxAgeSeconds: 2592e3
        })]
    }), "GET"), e.registerRoute(({
        sameOrigin: e,
        url: i
    }) => e && i.pathname.startsWith("/i18n/"), new e.StaleWhileRevalidate({
        cacheName: "cf-i18n-v1",
        plugins: [new e.ExpirationPlugin({
            maxEntries: 20,
            maxAgeSeconds: 604800
        })]
    }), "GET")
});