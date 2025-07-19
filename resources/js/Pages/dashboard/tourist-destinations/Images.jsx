import React from "react";
import { Card, Typography, Divider, Image } from "antd";

const { Title } = Typography;

export default function Images({ touristDestinations }) {
    return (
        <Card style={{ borderRadius: 10 }}>
            <Title level={3}>Gambar Destinasi Wisata</Title>
            <Divider />
            <Title level={4}>{touristDestinations.name}</Title>

            <Title level={5}>Thumbnail</Title>
            {touristDestinations.thumbnail ? (
                <Image
                    src={touristDestinations.thumbnail}
                    width={300}
                    style={{ borderRadius: 8 }}
                />
            ) : (
                <p>Tidak ada thumbnail.</p>
            )}

            <Title level={5} style={{ marginTop: 20 }}>
                Foto Lainnya
            </Title>
            {touristDestinations.images?.length > 0 ? (
                <div style={{ display: "flex", flexWrap: "wrap", gap: 16 }}>
                    {touristDestinations.images.map((img, idx) => (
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
