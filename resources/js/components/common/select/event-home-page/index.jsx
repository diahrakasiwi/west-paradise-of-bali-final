import { useState } from "react";
import { Card, Checkbox, Typography } from "antd";
import translations from "../../../../lang/lang";

const { Title } = Typography;

export default function EventSelect({ events = [], locale, onCategoryChange }) {
    // ambil daftar kategori unik dari events
    const categories = [...new Set(events.map((e) => e.category.name_category))];
    const t = translations[locale || "id"];

    const [selectedCategories, setSelectedCategories] = useState([]);

    const handleChange = (checkedValues) => {
        setSelectedCategories(checkedValues);
        if (onCategoryChange) {
            onCategoryChange(checkedValues); // kirim ke parent
        }
    };

    return (
        <Card
            style={{
                width: 280,
                borderRadius: 12,
                boxShadow: "0 4px 12px rgba(0, 0, 0, 0.06)",
            }}
            bodyStyle={{ padding: 24, paddingTop: 2 }}
        >
            {/* Judul kategori */}
            <Title level={5} style={{ marginBottom: 16 }}>
                {t.destination.category}
            </Title>

            {/* List kategori */}
            <Checkbox.Group
                style={{ display: "flex", flexDirection: "column", gap: 12 }}
                value={selectedCategories}
                onChange={handleChange}
            >
                {categories.map((cat) => (
                    <Checkbox key={cat} value={cat}>
                        {cat}
                    </Checkbox>
                ))}
            </Checkbox.Group>
        </Card>
    );
}
