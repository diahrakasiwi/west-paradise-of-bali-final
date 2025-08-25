import { Button, Col, Form, Row, Select, Typography } from "antd";

export default function FormReviewSelect({ onFilter, review }) {
    const [form] = Form.useForm();

    // Ambil semua unique review_type dari data review
    const sector = Array.from(new Set(review.map((item) => item.review_type)));
    const { Title } = Typography;

    const handleChange = () => {
        const values = form.getFieldsValue();
        onFilter({
            sector: values.sector,
        });
    };

    return (
        <Form form={form} onFinish={handleChange} layout="vertical">
            <Title level={4} style={{ marginBottom: 16, marginTop: 4}}>Rating dan Ulasan</Title>
            <Row gutter={[16, 16]}>
                <Col span={8}>
                    <Form.Item name="sector" label={<span style={{ fontSize: 16 }}>Pilih Sektor</span>}>
                        <Select
                            placeholder="Pilih Sektor"
                            allowClear
                            onChange={handleChange}
                            // style={{ marginTop: "15px" }}
                        >
                            {sector.map((sector) => (
                                <Select.Option key={sector} value={sector}>
                                    {sector.charAt(0).toUpperCase() + sector.slice(1)}
                                </Select.Option>
                            ))}

                        </Select>
                    </Form.Item>
                </Col>
                <Col span={8}>
                    <Button
                        type="primary"
                        htmlType="submit"
                        style={{ width: "90px", marginTop: "32px" }}
                    >
                        Filter
                    </Button>
                </Col>
            </Row>
        </Form>
    );
}
