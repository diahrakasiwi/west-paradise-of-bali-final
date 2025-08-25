import { Button, Form, Row, Col, Select, Typography } from "antd";
import { useState } from "react";

export default function FormSelectCategory({ category, onFilter }) {
    const [selectedType, setSelectedType] = useState("");
    const uniqueTypes = Array.from(
        new Set(category.map((item) => item.type_category))
    );
    const { Title } = Typography;

    return (
        <div>
            <Form layout="vertical">
                <Title level={4} style={{ marginBottom: 16, marginTop: 4}}>Kategori</Title>
                <Row gutter={[16, 16]} align="bottom">
                    <Col span={8}>
                        <Form.Item
                            label="Jenis Kategori"
                            style={{ marginBottom: 0 }}
                        >
                            <Select
                                placeholder="Kategori Umum"
                                style={{
                                    width: "100%",
                                    height: "35px",
                                    fontSize: 12,
                                }}
                                size="medium"
                                value={
                                    selectedType || "Kategori Umum"
                                }
                                onChange={(value) => setSelectedType(value)}
                            >
                                {uniqueTypes.map((type) => (
                                    <Select.Option key={type} value={type}>
                                        {type}
                                    </Select.Option>
                                ))}
                            </Select>
                        </Form.Item>
                    </Col>
                    <Col span={4}>
                        <Button
                            type="primary"
                            onClick={() => onFilter(selectedType)}
                            icon={<i className="fas fa-search" />}
                            size="large"
                            style={{
                                width: "100%",
                                height: "35px",
                            }}
                        >
                            Filter
                        </Button>
                    </Col>
                </Row>
            </Form>
        </div>
    );
}
