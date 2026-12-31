import Script from "next/script";

const GTM_ID = "GTM-PPJR3HH8";

/** Google Tag Manager container (owner request 2026-12-31). Rendered once in the root [lang] layout. */
export function GoogleTagManager() {
  return (
    <>
      <Script id="gtm-loader" src={`https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`} strategy="afterInteractive" />
      <Script id="gtm-init" strategy="afterInteractive">{`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());`}</Script>
    </>
  );
}
