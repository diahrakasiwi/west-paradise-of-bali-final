import { Inertia } from "@inertiajs/inertia";
import FormPaket from "../../../../components/common/form/paket";
import { notification } from "antd";
import Layout from "../../Layout";

export default function CreatePaket({ villages }) {
    const handleSubmit = (values) => {
        Inertia.post("/dashboard/paket", values, {
            onSuccess: () => {
                notification.success({
                    message: "Berhasil",
                    description: "Paket wisata berhasil ditambahkan.",
                });
                Inertia.visit("/dashboard/paket"); 
            },
            onError: (errors) => {
                notification.error({
                    message: "Gagal",
                    description:
                        errors?.title ||
                        "Terjadi kesalahan saat menambahkan Paket wisata.",
                });
            },
        });
    };

    const handleCancel = () => {
        Inertia.visit("/dashboard/paket");
    };

    return (
        <FormPaket
            process="create"
            title="Tambah Paket Wisata"
            villageList={villages}   // ✅ villages dikirim dari controller
            onSubmit={handleSubmit}
            onCancel={handleCancel}
        />
    );
}

CreatePaket.layout = (page) => <Layout>{page}</Layout>;
