import {
    Form,
    Input,
    Checkbox,
    Button,
    Row,
    Space,
    Col,
    Typography,
    Divider,
} from "antd";
import { EyeInvisibleOutlined, EyeTwoTone } from "@ant-design/icons";
import { useState } from "react";

const { Title, Text } = Typography;

export default function FormUser({
    onSubmit,
    onCancel,
    process,
    initialValues,
    title,
}) {
    const [form] = Form.useForm();
    const [loading, setLoading] = useState(false);

    const handleFinish = async (values) => {
        setLoading(true);
        await onSubmit(values);
    };

    return (
        <div style={{ padding: 24 }}>
            <Title level={4}>{title}</Title>
            <Divider />
            <Form
                form={form}
                layout="vertical"
                onFinish={handleFinish}
                initialValues={initialValues}
            >
                <Row gutter={16}>
                    <Col span={24}>
                        <Form.Item
                            label="NIK"
                            name="no_identity"
                            rules={[
                                {
                                    required: true,
                                    message: "NIK Admin wajib diisi",
                                },
                            ]}
                        >
                            <Input
                                placeholder="Masukkan NIK Admin"
                                autoComplete="off"
                            />
                        </Form.Item>
                    </Col>
                </Row>
                <Row gutter={16}>
                    <Col span={12}>
                        <Form.Item
                            label="Nama"
                            name="name"
                            rules={[
                                {
                                    required: true,
                                    message: "Nama Admin wajib diisi",
                                },
                            ]}
                        >
                            <Input
                                placeholder="Masukkan Nama Admin"
                                autoComplete="off"
                            />
                        </Form.Item>
                    </Col>
                    <Col span={12}>
                        <Form.Item
                            label="Email"
                            name="email"
                            rules={[
                                {
                                    required: true,
                                    message: "Email Admin wajib diisi",
                                },
                                {
                                    type: "email",
                                    message: "Format email tidak valid",
                                },
                            ]}
                        >
                            <Input
                                placeholder="Masukkan Email Admin"
                                autoComplete="off"
                            />
                        </Form.Item>
                    </Col>
                </Row>

                {process === "update" && (
                    <div
                        style={{
                            backgroundColor: "#fff",
                            padding: 24,
                            borderLeft: "6px solid orange",
                            boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
                            marginBottom: 24,
                        }}
                    >
                        <Text>
                            Kosongkan password jika tidak ingin merubah password
                        </Text>
                    </div>
                )}

                <Row gutter={16}>
                    <Col span={12}>
                        <Form.Item
                            label="Password"
                            name="password"
                            rules={
                                process === "create"
                                    ? [
                                          {
                                              required: true,
                                              message: "Password wajib diisi",
                                          },
                                          {
                                              min: 6,
                                              message:
                                                  "Password minimal 6 karakter",
                                          },
                                      ]
                                    : [
                                          {
                                              min: 6,
                                              message:
                                                  "Password minimal 6 karakter",
                                          },
                                      ]
                            }
                        >
                            <Input.Password
                                placeholder="Masukkan Password"
                                autoComplete="off"
                                iconRender={(visible) =>
                                    visible ? (
                                        <EyeTwoTone />
                                    ) : (
                                        <EyeInvisibleOutlined />
                                    )
                                }
                            />
                        </Form.Item>
                    </Col>
                    <Col span={12}>
                        <Form.Item
                            label="Konfirmasi Password"
                            name="password_confirmation"
                            dependencies={["password"]}
                            rules={[
                                ({ getFieldValue }) => ({
                                    validator(_, value) {
                                        if (!value) {
                                            if (process === "create") {
                                                return Promise.reject(
                                                    new Error(
                                                        "Konfirmasi password wajib diisi"
                                                    )
                                                );
                                            }
                                            return Promise.resolve();
                                        }
                                        if (
                                            getFieldValue("password") === value
                                        ) {
                                            return Promise.resolve();
                                        }
                                        return Promise.reject(
                                            new Error(
                                                "Konfirmasi password tidak cocok"
                                            )
                                        );
                                    },
                                }),
                            ]}
                        >
                            <Input.Password
                                placeholder="Ulangi Password"
                                autoComplete="new-password"
                                iconRender={(visible) =>
                                    visible ? (
                                        <EyeTwoTone />
                                    ) : (
                                        <EyeInvisibleOutlined />
                                    )
                                }
                            />
                        </Form.Item>
                    </Col>
                </Row>

                <Form.Item name="is_active" valuePropName="checked">
                    <Checkbox>
                        Aktif <em> * Centang jika Akun aktif.</em>
                    </Checkbox>
                </Form.Item>

                <Space>
                                        <Button onClick={onCancel} size="large" danger>
                                            Batal
                                        </Button>
                                        <Button
                                            htmlType="submit"
                                            type="primary"
                                            size="large"
                                            loading={loading}
                                            style={{
                                                backgroundColor: "#26C72B",
                                                borderColor: "#26C72B",
                                            }}
                                        >
                                            Simpan
                                        </Button>
                                    </Space>
            </Form>
        </div>
    );
}
