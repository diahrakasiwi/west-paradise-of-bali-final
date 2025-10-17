import translations from "../../lang/lang";

export const NavbarMenu = (locale = "id") => {
    const t = translations[locale] || {};

    const currentLang =
        new URLSearchParams(window.location.search).get("lang") || "id";

    return [
        {
            key: `home?lang=${currentLang}`, 
            href: `/?lang=${currentLang}`,
            label: t.navbar?.homePage || "Beranda",
        },
        {
            key: `about?lang=${currentLang}`,
            href: `/about?lang=${currentLang}`,
            label: t.navbar?.about || "Tentang Kami",
        },
        {
            key: `destination?lang=${currentLang}`,
            href: `/destination?lang=${currentLang}`,
            label: t.navbar?.destination || "Destinasi Wisata",
        },
        {
            key: `paket?lang=${currentLang}`, 
            href: `/paket?lang=${currentLang}`,
            label: t.navbar?.tourPackage || "Paket Wisata",
        },
        {
            key: `event?lang=${currentLang}`,
            href: `/event?lang=${currentLang}`,
            label: t.navbar?.event || "Acara",
        },
        {
            key: `news?lang=${currentLang}`,
            href: `/news?lang=${currentLang}`,
            label: t.navbar?.news || "Berita",
        },
        {
            key: `map-tour?lang=${currentLang}`,
            href: `/map-tour?lang=${currentLang}`,
            label: t.navbar?.mapTour || "Peta",
        },
        {
            key: `search-location?lang=${currentLang}`,
            href: `/search-location?lang=${currentLang}`,
            label: t.navbar?.searchLocation || "Cari Destinasi",
        },
    ];
};
