import {
    Button,
    Card,
    Checkbox,
    Col,
    Divider,
    Form,
    Input,
    Row,
    Space,
    Typography,
    Popconfirm,
    message,
    Select,
} from "antd";
import { DeleteOutlined } from "@ant-design/icons";
import Title from "antd/es/typography/Title";
import { useEffect, useState } from "react";
import ReactQuill from "react-quill";
import SupaImageUploader from "../../../../utils/image-uploader";
import { supabase } from "../../../../utils/supabase-client";
import dayjs from "dayjs";

const { Text } = Typography;

export default function FormPaket({
    onSubmit,
    onCancel,
    process,
    initialValues,
    title,
    villageList = [],
}) {
    const [form] = Form.useForm();
    const [loading, setLoading] = useState(false);

    const [thumbnailPreview, setThumbnailPreview] = useState("");
    const [photosPreview, setPhotosPreview] = useState([]);

    const handleFinish = async (values) => {
        setLoading(true);
        const formattedValues = {
            ...values,
            start_time: values.start_time
                ? dayjs(values.start_time).format("HH:mm")
                : null,
            end_time: values.end_time
                ? dayjs(values.end_time).format("HH:mm")
                : null,
        };
        await onSubmit(formattedValues);
        form.resetFields(); // ✅ reset form setelah submit sukses
        setLoading(false);
    };

    useEffect(() => {
        if (initialValues) {
            form.setFieldsValue({
                ...initialValues,
                village_id: initialValues?.village_id || null, // ✅ auto isi dropdown desa
                start_time: initialValues?.start_time
                    ? dayjs(initialValues.start_time, "HH:mm")
                    : null,
                end_time: initialValues?.end_time
                    ? dayjs(initialValues.end_time, "HH:mm")
                    : null,
                photos: initialValues?.images?.map((img) => img.image_url) || [],
                thumbnail: initialValues?.thumbnail || "",
                description: initialValues?.description || "", // ✅ auto isi deskripsi
            });

            setThumbnailPreview(initialValues?.thumbnail || "");
            setPhotosPreview(
                initialValues?.images?.map((img) => img.image_url) || []
            );
        }
    }, [initialValues]);

    const getPathFromUrl = (url) => {
        const { pathname } = new URL(url);
        return decodeURIComponent(pathname.split("/").slice(4).join("/"));
    };

    return (
        <div>
            <Card style={{ borderRadius: 10 }}>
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
                                name="title"
                                label="Nama Paket wisata"
                                rules={[
                                    {
                                        required: true,
                                        message: "Nama Paket wisata wajib diisi",
                                    },
                                ]}
                            >
                                <Input placeholder="Masukkan Nama Paket wisata..." />
                            </Form.Item>
                        </Col>

                        {/* Dropdown Village */}
                        <Col span={24}>
                            <Form.Item
                                name="village_id"
                                label="Pilih Desa Wisata"
                                rules={[
                                    {
                                        required: true,
                                        message: "Silakan pilih Desa Wisata!",
                                    },
                                ]}
                            >
                                <Select
                                    placeholder="Pilih Desa Wisata"
                                    options={villageList.map((village) => ({
                                        label: village.name,
                                        value: village.id,
                                    }))}
                                />
                            </Form.Item>
                        </Col>

                        <Col span={24}>
                            <Form.Item
                                label="Thumbnail"
                                name="thumbnail"
                                rules={[
                                    {
                                        required: process !== "update",
                                        message: "Thumbnail wajib diisi",
                                    },
                                ]}
                            >
                                <>
                                    <div
                                        style={{
                                            backgroundColor: "#FFFDF0",
                                            padding: 10,
                                            borderLeft: "6px solid orange",
                                            boxShadow:
                                                "0 4px 12px rgba(0,0,0,0.1)",
                                            marginBottom: 24,
                                            fontWeight: 320,
                                        }}
                                    >
                                        <Text>
                                            <b>Petunjuk Thumbnail:</b> Disarankan
                                            rasio gambar: 4:3 (landscape) |
                                            Maksimal ukuran file: 10 MB | Format
                                            jpg, jpeg, png, atau webp.
                                        </Text>
                                    </div>

                                    {process === "update" && thumbnailPreview ? (
                                        <div style={{ marginBottom: 10 }}>
                                            <img
                                                src={thumbnailPreview}
                                                alt="Thumbnail Preview"
                                                style={{
                                                    border: "1px dashed #ccc",
                                                    width: "100%",
                                                    marginBottom: 10,
                                                    borderRadius: 8,
                                                    maxHeight: 200,
                                                    objectFit: "cover",
                                                }}
                                            />
                                            <Popconfirm
                                                title="Hapus thumbnail ini?"
                                                onConfirm={async () => {
                                                    const path =
                                                        getPathFromUrl(
                                                            thumbnailPreview
                                                        );
                                                    const { error } =
                                                        await supabase.storage
                                                            .from("images")
                                                            .remove([path]);

                                                    if (error) {
                                                        message.error(
                                                            "Gagal menghapus thumbnail: " +
                                                                error.message
                                                        );
                                                    } else {
                                                        message.success(
                                                            "Thumbnail berhasil dihapus!"
                                                        );
                                                        setThumbnailPreview("");
                                                        form.setFieldsValue({
                                                            thumbnail: "",
                                                        });
                                                    }
                                                }}
                                                okText="Ya"
                                                cancelText="Batal"
                                            >
                                                <Button
                                                    icon={<DeleteOutlined />}
                                                    danger
                                                    type="primary"
                                                    size="large"
                                                >
                                                    Hapus Thumbnail
                                                </Button>
                                            </Popconfirm>
                                        </div>
                                    ) : (
                                        <SupaImageUploader
                                            folder="thumbnails"
                                            bucket="images"
                                            label="Upload Thumbnail"
                                            onUpload={async (path) => {
                                                const { data } =
                                                    supabase.storage
                                                        .from("images")
                                                        .getPublicUrl(path);
                                                const imageUrl = data.publicUrl;
                                                form.setFieldsValue({
                                                    thumbnail: imageUrl,
                                                });
                                                setThumbnailPreview(imageUrl);
                                            }}
                                        />
                                    )}
                                </>
                            </Form.Item>
                        </Col>

                        <Col span={24}>
                            <Form.Item
                                name="description"
                                label="Deskripsi"
                                rules={[
                                    {
                                        required: true,
                                        message: "Deskripsi wajib diisi",
                                    },
                                ]}
                            >
                                <div>
                                    <ReactQuill
                                        theme="snow"
                                        value={form.getFieldValue("description")} // ✅ fix: isi otomatis saat edit
                                        onChange={(content) =>
                                            form.setFieldsValue({
                                                description: content,
                                            })
                                        }
                                        placeholder="Tulis Deskripsi..."
                                    />
                                </div>
                            </Form.Item>
                        </Col>

                        <Col span={24}>
                            <Form.Item
                                name="is_published"
                                valuePropName="checked"
                            >
                                <Checkbox>
                                    Publish{" "}
                                    <span
                                        style={{
                                            fontStyle: "italic",
                                            color: "#888",
                                        }}
                                    >
                                        * Centang jika Paket wisata dipublish.
                                    </span>
                                </Checkbox>
                            </Form.Item>
                        </Col>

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
                    </Row>
                </Form>
            </Card>
        </div>
    );
}
