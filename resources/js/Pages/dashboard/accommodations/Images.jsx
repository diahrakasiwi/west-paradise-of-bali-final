import React from "react";
import { Card, Typography, Divider, Image } from "antd";

const { Title } = Typography;

export default function Images({ accommodation }) {
    return (
        <Card style={{ borderRadius: 10 }}>
            <Title level={3}>Gambar Akomodasi</Title>
            <Divider />
            <Title level={4}>{accommodation.name}</Title>

            {/* Thumbnail */}
            <Title level={5}>Thumbnail</Title>
            {accommodation.thumbnail ? (
                <Image
                    src={accommodation.thumbnail}
                    width={300}
                    style={{ borderRadius: 8 }}
                />
            ) : (
                <p>Tidak ada thumbnail.</p>
            )}

            {/* Foto lainnya */}
            <Title level={5} style={{ marginTop: 20 }}>Foto Lainnya</Title>
            {accommodation.images?.length > 0 ? (
                <div style={{ display: "flex", flexWrap: "wrap", gap: 16 }}>
                    {accommodation.images.map((img, idx) => (
                        <Image
                            key={idx}
                            src={img.image_url}
                            width={200}
                            style={{ borderRadius: 8 }}
                        />
                    ))}
                </div>
            ) : (
                <p>Tidak ada foto lainnya.</p>
            )}
        </Card>
    );
}
