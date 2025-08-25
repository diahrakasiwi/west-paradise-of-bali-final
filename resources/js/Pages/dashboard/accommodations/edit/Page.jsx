import { usePage } from "@inertiajs/inertia-react";
import FormAccommodation from "../../../../components/common/form/accommodation";
import Layout from "../../Layout";
import { Inertia } from "@inertiajs/inertia";
import { notification } from "antd";

export default function EditAccommodation() {
    const { accommodation } = usePage().props;

    const handleSubmit = (values) => {
        Inertia.put(
            `/dashboard/accommodations/${accommodation.id}`,
            values,
            {
                onSuccess: () => {
                    notification.success({
                        message: "Berhasil",
                        description: "Destinasi Wisata berhasil diupdate.",
                    });
                    Inertia.visit("/dashboard/accommodations");
                },
                onError: (errors) => {
                    notification.error({
                        message: "Gagal",
                        description:
                            errors.name ||
                            "Terjadi kesalahan saat update destinasi wisata.",
                    });
                },
            }
        );
    };

    const handleCancel = () => {
        Inertia.visit("/dashboard/accommodations");
    };

    return (
        <FormAccommodation
            title={"Edit Destinasi Wisata"}
            initialValues={accommodation}
            process="update"
            onSubmit={handleSubmit}
            onCancel={handleCancel}
        />
    );
}

EditAccommodation.layout = (page) => <Layout children={page} />;
