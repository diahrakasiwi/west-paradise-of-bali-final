import { Form, Row, Col, Select } from "antd";
import Title from "antd/es/typography/Title";
import { useState } from "react";

const safeText = (val) => (val ? String(val) : ""); // amanin

export default function FormSelectVillage({ onFilter, village }) {
    const [district, setDistrict] = useState("");
    const [selectedVillage, setSelectedVillage] = useState("");

    const districts = Array.from(
        new Set(village.map((item) => safeText(item?.district)))
    ).filter(Boolean); // filter yg kosong/null
    const villages = Array.from(
        new Set(village.map((item) => safeText(item?.village)))
    ).filter(Boolean);

    const handleFilterChange = (field, value) => {
        if (field === "district") setDistrict(value);
        if (field === "village") setSelectedVillage(value);
        onFilter({
            district: field === "district" ? value : district,
            village: field === "village" ? value : selectedVillage,
        });
    };

    return (
        <Form>
            <Title level={4} style={{ marginBottom: 16, marginTop: 4 }}>
                Desa Wisata
            </Title>
            <Row gutter={[16, 16]}>
                <Col span={6}>
                    <Form.Item
                        label="Pilih Kecamatan"
                        style={{ marginBottom: 0 }}
                    />
                    <Select
                        placeholder="Pilih Kecamatan"
                        style={{ width: "100%" }}
                        value={district || undefined}
                        onChange={(val) => handleFilterChange("district", val)}
                    >
                        {districts.map((d) => (
                            <Select.Option key={d} value={d}>
                                {d}
                            </Select.Option>
                        ))}
                    </Select>
                </Col>
                <Col span={6}>
                    <Form.Item
                        label="Pilih Desa/Kelurahan"
                        style={{ marginBottom: 0 }}
                    />
                    <Select
                        placeholder="Desa/Kelurahan"
                        style={{ width: "100%" }}
                        value={selectedVillage || undefined}
                        onChange={(val) => handleFilterChange("village", val)}
                    >
                        {villages.map((v) => (
                            <Select.Option key={v} value={v}>
                                {v}
                            </Select.Option>
                        ))}
                    </Select>
                </Col>
            </Row>
        </Form>
    );
}
