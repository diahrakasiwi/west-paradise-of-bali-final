import { usePage } from "@inertiajs/inertia-react";
import Title from "antd/es/typography/Title";
import {
    Row,
    Col,
    Pagination,
    Card,
    Flex,
    Button,
    Empty,
    notification,
    Grid,
} from "antd";
import PaketCard from "../../common/paket-card";
import SearchBar from "../../../Components/common/search";
import { useState, useEffect } from "react";
import Hero from "../../common/hero";
import translations from "../../../lang/lang";

export default function PaketContent() {
    const { paket = [], locale } = usePage().props; // ✅ ambil props paket wisata
    const screens = Grid.useBreakpoint();
    const t = translations[locale || "id"];

    const [searchTerm, setSearchTerm] = useState("");
    const [filteredPaket, setFilteredPaket] = useState(paket);
    const [currentPage, setCurrentPage] = useState(1);
    const pageSize = 8;

    const handleSearch = (value) => {
        const filtered = paket.filter((item) =>
            item.title.toLowerCase().includes(value.toLowerCase())
        );

        setSearchTerm(value);
        setFilteredPaket(filtered);
        setCurrentPage(1);

        if (value && filtered.length === 0) {
            notification.warning({
                message: t.paket.notification.notFound,
                description: t.paket.notification.searchNotFound,
                placement: "topRight",
            });
        }
    };

    useEffect(() => {
        setFilteredPaket(paket);
    }, [paket]);

    const paginatedPaket = filteredPaket.slice(
        (currentPage - 1) * pageSize,
        currentPage * pageSize
    );

    return (
        <>
            <Hero
                image="/assets/images/hero-about.png"
                title={t.tourPackage.title}
                description={t.tourPackage.description}
            />

            <div style={{ margin: screens.xs ? "0 16px" : "0 40px" }}>
                <div
                    style={{
                        padding: screens.xs ? 16 : "32px 32px 0",
                        background: "#fff",
                    }}
                >
                    <Flex
                        justify="space-between"
                        align="center"
                        wrap="wrap"
                        style={{ gap: 16 }}
                    >
                        <Flex align="center" gap={16} wrap>
                            <Title
                                level={4}
                                style={{
                                    margin: 0,
                                    fontWeight: 700,
                                    fontFamily: "Poppins, sans-serif",
                                }}
                            >
                                {t.tourPackage.packageForYou}
                            </Title>
                        </Flex>

                        <SearchBar onSearch={handleSearch} value={searchTerm} />
                    </Flex>
                </div>

                <div style={{ padding: screens.xs ? 16 : 32 }}>
                    {filteredPaket.length === 0 ? (
                        <Empty description={t.paket.notification.notFound} />
                    ) : (
                        <>
                            <Card style={{ borderRadius: 8 }}>
                                <Row gutter={[24, 24]}>
                                    {paginatedPaket.map((item) => (
                                        <Col
                                            key={item.id}
                                            xs={24}
                                            sm={12}
                                            md={8}
                                            lg={6}
                                            style={{
                                                display: "flex",
                                                justifyContent: "center",
                                            }}
                                        >
                                            <PaketCard
                                                slug={item.slug}
                                                villageName={item.villageName}
                                                title={item.title}
                                                imageUrl={item.thumbnail}
                                                createdAt={item.created_at}
                                                views={item.views_count ?? 0}
                                                type="paket"
                                                locale={locale}
                                                cardStyle={{
                                                    width: 260,
                                                    minHeight: 320,
                                                    borderRadius: 12,
                                                }}
                                            />
                                        </Col>
                                    ))}
                                </Row>

                                <div
                                    style={{
                                        width: "100%",
                                        maxWidth: 200,
                                        textAlign: "center",
                                        marginTop: 32,
                                    }}
                                >
                                    <Pagination
                                        current={currentPage}
                                        total={filteredPaket.length}
                                        pageSize={pageSize}
                                        onChange={(page) =>
                                            setCurrentPage(page)
                                        }
                                    />
                                </div>
                            </Card>
                        </>
                    )}
                </div>
            </div>
        </>
    );
}
