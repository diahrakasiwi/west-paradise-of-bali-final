import { usePage } from "@inertiajs/inertia-react";
import { Typography, Image, Space, Button, Grid, Flex } from "antd";
import { EyeOutlined, CalendarOutlined, ArrowLeftOutlined } from "@ant-design/icons";
import dayjs from "dayjs";
import { Inertia } from "@inertiajs/inertia";
import { useState, useEffect } from "react";

const { useBreakpoint } = Grid;
const { Title } = Typography;

export default function DetailNewsContent() {
    const { news, views: totalViews, locale } = usePage().props;
    const screens = useBreakpoint();
    const isMobile = !screens.md;

    const [views, setViews] = useState(0);

    // Animasi counter view
    useEffect(() => {
        let start = 0;
        const end = totalViews ?? 0;
        const duration = 600; // durasi animasi dalam ms
        const increment = Math.ceil(end / (duration / 16)); // kira-kira 60fps

        const counter = setInterval(() => {
            start += increment;
            if (start >= end) {
                start = end;
                clearInterval(counter);
            }
            setViews(start);
        }, 16);

        return () => clearInterval(counter);
    }, [totalViews]);

    if (!news) return <div>Loading...</div>;

    return (
        <div style={{ fontFamily: "Poppins, sans-serif" }}>
            {/* Header Area */}
            <div
                style={{
                    background: `url('/assets/images/bg-detail.png') center/cover no-repeat`,
                    padding: isMobile ? 24 : 48,
                    alignItems: "center",
                }}
            >
                <Flex align="center" gap={10} style={{ marginBottom: 24, marginTop: isMobile ? 24 : 50 }}>
                    <Button
                        type="text"
                        icon={<ArrowLeftOutlined style={{ fontSize: 18 }} />}
                        onClick={() => Inertia.visit(`/news?lang=${locale}`)}
                        style={{ color: "white" }}
                    />
                    <span style={{ color: "white", fontSize: 16, fontWeight: 500 }}>
                        {locale === "en" ? "Back to News List" : "Kembali ke Pilihan Berita"}
                    </span>
                </Flex>

                <Image
                    src={news.thumbnail}
                    alt={news.title}
                    preview={false}
                    style={{
                        width: "100vw",
                        maxWidth: isMobile ? "100%" : "90vw",
                        height: isMobile ? "auto" : "80vh",
                        objectFit: "cover",
                        borderRadius: 12,
                        display: "block",
                    }}
                />
            </div>

            {/* Konten Utama */}
            <div style={{ maxWidth: 900, margin: "0 auto", padding: "32px 24px" }}>
                <Title level={2} style={{ fontWeight: 700 }}>
                    {news.title}
                </Title>

                <Space style={{ color: "#777", fontSize: 14, marginBottom: 24 }}>
                    <EyeOutlined style={{ fontSize: 18, marginRight: 4 }} />
                    <span>{views}</span> {/* <-- animasi counter */}
                    <CalendarOutlined />{" "}
                    {dayjs(news.created_at).locale(locale).format("DD MMMM YYYY")}
                </Space>

                <div
                    dangerouslySetInnerHTML={{ __html: news.description }}
                    style={{ fontSize: 16, color: "#444", lineHeight: "1.8", marginTop: 16 }}
                />
            </div>
        </div>
    );
}
