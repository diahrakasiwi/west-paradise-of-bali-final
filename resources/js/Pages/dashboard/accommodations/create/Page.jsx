import { Inertia } from "@inertiajs/inertia";
import FormAccommodation from "../../../../components/common/form/accommodation";
import Layout from "../../Layout";
import { notification } from "antd";

export default function CreateAccommodation() {
    const handleSubmit = (values) => {
        Inertia.post("/dashboard/accommodations", values, {
            onSuccess: () => {
                notification.success({
                    message: "Berhasil",
                    description: "Akomodasi berhasil ditambahkan.",
                });
            },
            onError: (errors) => {
                notification.error({
                    message: "Gagal",
                    description:
                        errors.name ||
                        "Terjadi kesalahan saat menambahkan akomodasi.",
                });
            },
        });
    };

    const handleCancel = () => {
        Inertia.visit("/dashboard/accommodations");
    };
    return (
        <FormAccommodation
            onSubmit={handleSubmit}
            title="Tambah Akomodasi"
            onCancel={handleCancel}
            process="create"
        />
    );
}

CreateAccommodation.layout = (page) => <Layout children={page} />;
