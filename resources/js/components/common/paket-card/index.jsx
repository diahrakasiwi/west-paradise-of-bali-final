import { CalendarOutlined, EyeOutlined } from "@ant-design/icons";
import { Card } from "antd";
import dayjs from "dayjs";
import { Link } from "@inertiajs/inertia-react";
import "dayjs/locale/id";

dayjs.locale("id");

export default function PaketCard({
    slug = "",
    title = "Tanpa Judul",
    createdAt = null,
    imageUrl = "/assets/images/placeholder.png",
    cardStyle = {},
    villageName = "",
    views
}) {
    return (
        <Link href={`/detail-paket/${slug}`} style={{ textDecoration: "none" }}>
            <Card
                hoverable
                style={{
                    width: cardStyle?.width || 275,
                    minHeight: cardStyle?.minHeight || 200,
                    borderRadius: cardStyle?.borderRadius || 20,
                    overflow: "hidden",
                    boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
                    fontFamily: "sans-serif",
                    cursor: "pointer",
                    display: "flex",
                    flexDirection: "column",
                }}
                styles={{ body: { padding: "16px" } }}
                cover={
                    <img
                        src={imageUrl || "/assets/images/placeholder.png"}
                        alt={title}
                        style={{
                            height: 180,
                            objectFit: "cover",
                            borderTopLeftRadius: 20,
                            borderTopRightRadius: 20,
                            marginBottom: 8,
                        }}
                    />
                }
            >
                {/* Judul */}
                <div
                    style={{
                        fontWeight: 600,
                        fontSize: 16,
                        marginBottom: 2,
                        height: 48,
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        display: "-webkit-box",
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: "vertical",
                    }}
                >
                    {title}
                </div>

                {/* Nama Desa Wisata */}
                {villageName && (
                    <div
                        style={{
                            fontSize: 14,
                            color: "#888",
                            marginBottom: 12,
                        }}
                    >
                        {villageName}
                    </div>
                )}

                {/* Info tanggal */}
                <div
                    style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        color: "#888",
                        fontSize: 14,
                    }}
                >
                    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                        <CalendarOutlined />
                        {createdAt ? dayjs(createdAt).format("D MMMM YYYY") : "-"}
                    </div>
                    <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
                        <EyeOutlined /> {views ?? 0} 
                    </span>
                </div>
            </Card>
        </Link>
    );
}
