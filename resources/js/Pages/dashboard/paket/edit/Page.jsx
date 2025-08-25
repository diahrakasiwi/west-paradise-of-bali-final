import { usePage } from "@inertiajs/inertia-react";
import FormPaket from "../../../../components/common/form/paket";
import Layout from "../../Layout";
import { Inertia } from "@inertiajs/inertia";
import { notification } from "antd";

export default function EditPaket() {
    const { paket, villages } = usePage().props;

    const handleFinish = (values) => {
        Inertia.put(`/dashboard/paket/${paket.id}`, values, {
            onSuccess: () => {
                notification.success({
                    message: "Berhasil",
                    description: "Paket wisata berhasil diperbarui.",
                });
                Inertia.visit("/dashboard/paket");
            },
            onError: (errors) => {
                notification.error({
                    message: "Gagal",
                    description:
                        errors?.name ||
                        "Terjadi kesalahan saat memperbarui Paket wisata.",
                });
            },
        });
    };

    const handleCancel = () => {
        Inertia.visit("/dashboard/paket");
    };

    return (
        <FormPaket
            process="update"
            title="Edit Paket Wisata"
            initialValues={{
                ...paket,
                village_id: paket.village_id, // ✅ auto preselect desa
            }}
            villageList={villages} // ✅ isi daftar desa
            onSubmit={handleFinish}
            onCancel={handleCancel}
        />
    );
}

EditPaket.layout = (page) => <Layout>{page}</Layout>;
