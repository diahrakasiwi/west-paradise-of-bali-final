import { Menu, Row, Col, Flex, Drawer, Button, Grid, Dropdown } from "antd";
import { useState, useEffect } from "react";
import { usePage, Link } from "@inertiajs/inertia-react";
import { DownOutlined } from "@ant-design/icons";
import { Inertia } from "@inertiajs/inertia";
import { NavbarMenu } from "../../../data/navbar/menu";

export default function NavBar() {
    const { url, locale } = usePage().props;
    const [selectedKey, setSelectedKey] = useState("");
    const screens = Grid.useBreakpoint();
    const [mobileOpen, setMobileOpen] = useState(false);

    useEffect(() => {
        if (url) {
            const cleanPath = url.split("?")[0];
            const matchedItem = NavbarMenu(locale).find((item) => {
                const pathOnly = new URL(item.href, window.location.origin).pathname;

                if (
                    cleanPath.startsWith("/detail-destination") &&
                    pathOnly === "/destination"
                ) return true;

                if (
                    cleanPath.startsWith("/detail-news") &&
                    pathOnly === "/news"
                ) return true;

                if (
                    cleanPath.startsWith("/detail-paket") &&
                    pathOnly === "/paket"
                ) return true;

                if (
                    cleanPath.startsWith("/detail-event") &&
                    pathOnly === "/event"
                ) return true;

                // exact match
                return cleanPath === pathOnly;
            });

            if (matchedItem) {
                setSelectedKey(matchedItem.key);
            } else {
                setSelectedKey(""); // default
            }
        }
    }, [url, locale]);

    const handleChangeLanguage = (lang) => {
        const currentUrl = new URL(window.location.href);
        currentUrl.searchParams.set("lang", lang);
        Inertia.visit(currentUrl.toString(), {
            preserveScroll: true,
            preserveState: true,
        });
    };

    const getLangIcon = (lang) => {
        if (lang === "id") return "/assets/icon/emojione_flag-for-indonesia.svg";
        if (lang === "en") return "/assets/icon/circle-flags_lang-en.svg";
        return "/assets/icon/emojione_flag-for-indonesia.svg";
    };

    const langMenu = {
        items: [
            {
                key: "id",
                label: (
                    <div onClick={() => handleChangeLanguage("id")}>
                        <img
                            src="/assets/icon/emojione_flag-for-indonesia.svg"
                            alt="ID"
                            style={{ width: 16, height: 16, marginRight: 8 }}
                        />
                        Bahasa Indonesia
                    </div>
                ),
            },
            {
                key: "en",
                label: (
                    <div onClick={() => handleChangeLanguage("en")}>
                        <img
                            src="/assets/icon/circle-flags_lang-en.svg"
                            alt="EN"
                            style={{ width: 16, height: 16, marginRight: 8 }}
                        />
                        English
                    </div>
                ),
            },
        ],
    };

    return (
        <>
            <Row
                align="middle"
                justify="center"
                style={{
                    position: "fixed",
                    top: 0,
                    left: 0,
                    right: 0,
                    zIndex: 1000,
                    background: "rgba(63, 88, 69, 0.2)",
                    backdropFilter: "blur(10px)",
                    WebkitBackdropFilter: "blur(10px)",
                    height: "67px",
                    padding: "0 24px",
                    borderBottom: "none",
                }}
            >
                <Flex
                    justify="space-between"
                    align="middle"
                    style={{ width: "100%" }}
                >
                    <Col>
                        <div
                            style={{
                                display: "flex",
                                alignItems: "center",
                                gap: 20,
                            }}
                        >
                            <img
                                src="/assets/images/wonderful.png"
                                alt="wonderful"
                                style={{ height: 45 }}
                            />
                            <img
                                src="/assets/images/logo.png"
                                alt="jembrana"
                                style={{ height: 40 }}
                            />
                        </div>
                    </Col>
                    <Col
                        style={{
                            display: "flex",
                            alignItems: "center",
                            gap: 5,
                            flexWrap: "nowrap",
                            overflowX: "auto",
                            maxWidth: "100vw",
                            scrollbarWidth: "none",
                        }}
                    >
                        {screens.md ? (
                            NavbarMenu(locale).map((item) => {
                                const isActive = selectedKey === item.key;
                                return (
                                    <Link
                                        key={item.key}
                                        href={item.href}
                                        style={{
                                            display: "inline-block",
                                            padding: "6px 12px",
                                            borderRadius: 40,
                                            fontWeight: 400,
                                            fontSize: 13,
                                            color: isActive ? "white" : "#fff",
                                            backgroundColor: isActive
                                                ? "#E71C47"
                                                : "transparent",
                                            textDecoration: "none",
                                            whiteSpace: "nowrap",
                                        }}
                                    >
                                        {item.label}
                                    </Link>
                                );
                            })
                        ) : (
                            <Button
                                type="text"
                                icon={
                                    <span
                                        style={{ fontSize: 12, color: "white" }}
                                    >
                                        ☰
                                    </span>
                                }
                                onClick={() => setMobileOpen(true)}
                            />
                        )}

                        {/* LANGUAGE DROPDOWN */}
                        <Dropdown menu={langMenu} trigger={["click"]}>
                            <div
                                style={{
                                    display: "flex",
                                    alignItems: "center",
                                    gap: 6,
                                    cursor: "pointer",
                                }}
                            >
                                <img
                                    src={getLangIcon(locale)}
                                    alt={locale}
                                    style={{
                                        width: 22,
                                        height: 22,
                                        borderRadius: "50%",
                                        objectFit: "cover",
                                        transition: "all 0.3s ease",
                                    }}
                                />
                                <DownOutlined
                                    style={{ color: "white", fontSize: 12 }}
                                />
                            </div>
                        </Dropdown>
                    </Col>
                </Flex>
            </Row>

            <Drawer
                title="Menu"
                placement="right"
                onClose={() => setMobileOpen(false)}
                open={mobileOpen}
            >
                <Menu
                    mode="vertical"
                    selectedKeys={[selectedKey]}
                    onClick={() => setMobileOpen(false)}
                    items={NavbarMenu(locale).map((item) => ({
                        ...item,
                        label: (
                            <Link href={item.href} style={{ color: "inherit" }}>
                                {item.label}
                            </Link>
                        ),
                        style:
                            selectedKey === item.key
                                ? { color: "#E71C47", fontWeight: "bold" }
                                : { color: "#333" },
                    }))}
                />
            </Drawer>
        </>
    );
}
