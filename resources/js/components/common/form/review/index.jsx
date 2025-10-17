import { Form, Input, Rate, Button, Typography } from "antd";
import { useState } from "react";
import { usePage } from '@inertiajs/inertia-react';
import translations from "@/lang/lang";

const { TextArea } = Input;
const { Title } = Typography;

export default function FormReview({ onSubmit, type, reviewableId }) {
    const [form] = Form.useForm();
    const [rating, setRating] = useState(0);

    const onFinish = async (values) => {
        const payload = {
            ...values,
            rating: values.rating, //ditambah
            review_type: type, // optional, but if still used, keep it
            reviewable_id: reviewableId,
            reviewable_type: getReviewableType(type),
        };

        await onSubmit(payload);
        form.resetFields();
        setRating(0);
    };

    const { id, locale } = usePage().props;
    const t = translations[locale || "id"];

    // Fungsi untuk mengembalikan nama model full sesuai type
    const getReviewableType = (type) => {
        switch (type) {
            case "restoran":
                return "App\\Models\\Restaurant";
            case "destinasi":
                return "App\\Models\\TouristDestination";
            case "akomodasi":
                return "App\\Models\\accommodation";
            case "desa-wisata":
                return "App\\Models\\Village";
            case "ekonomi-kreatif":
                return "App\\Models\\CreativeEconomy";
            case "transportasi":
                return "App\\Models\\Transportation";
            case "fasilitas-kesehatan":
                return "App\\Models\\HealthFacility";
            default:
                return "";
        }
    };

    return (
        <div style={{ padding: 24 }}>
            <Title level={5} style={{ fontWeight: 700 }}>
                {t.label.provideRatings}
            </Title>

            <Form
                form={form}
                layout="vertical"
                onFinish={onFinish}
                requiredMark={false}
            >
                <Form.Item
                    label={
                        <span>
                            Rating<span style={{ color: "red", marginLeft: 4 }}>*</span>
                        </span>
                    }
                    name="rating"
                    rules={[{ required: true, message: t.message.rating }]}
                >
                    <Rate style={{ color: "#E4A70A", fontSize: 28 }} />
                </Form.Item>

                <Form.Item
                    label={
                        <span>
                            {t.label.name}<span style={{ color: "red", marginLeft: 4 }}>*</span>
                        </span>
                    }
                    name="name"
                    rules={[{ required: true, message: t.message.name }]}
                >
                    <Input placeholder={t.placeholder.addName} size="medium" 
                    autoComplete="off"/>
                </Form.Item>

                <Form.Item
                    label={
                        <span>
                            Email<span style={{ color: "red", marginLeft: 4 }}>*</span>
                        </span>
                    }
                    name="email"
                    rules={[
                        { required: true, message: t.message.email },
                        { type: "email", message: t.message.invalidEmail },
                    ]}
                >
                    <Input placeholder={t.placeholder.addEmail} size="medium"
                    autoComplete="off" />
                </Form.Item>

                <Form.Item
                    label={
                        <span>
                            {t.label.review}<span style={{ color: "red", marginLeft: 4 }}>*</span>
                        </span>
                    }
                    name="review"
                    rules={[{ required: true, message: t.message.review }]}
                >
                    <TextArea
                        rows={4}
                        placeholder={t.placeholder.addReview}
                        size="medium"
                        style={{ resize: "none" }}
                    />
                </Form.Item>

                <Form.Item>
                    <Button
                        htmlType="submit"
                        type="primary"
                        style={{
                            backgroundColor: "#E71C47",
                            border: "none",
                            fontWeight: 600,
                            padding: "6px 32px",
                            borderRadius: 999,
                            position: "absolute",
                        }}
                    >
                        {t.button.send}
                    </Button>
                </Form.Item>
            </Form>
        </div>
    );
}