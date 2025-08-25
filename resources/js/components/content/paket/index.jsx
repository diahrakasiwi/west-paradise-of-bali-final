import { usePage } from "@inertiajs/inertia-react";
import { useState } from "react";
import { Card, Table, Modal, notification, Typography } from "antd";
import SearchBar from "../../../Components/common/search";
import AddButton from "../../../Components/common/add-button";
import PaketColumns from "./columns";
import { Inertia } from "@inertiajs/inertia";

export default function PaketContent() {
    const [previewData, setPreviewData] = useState(null);
    const { paket } = usePage().props;
    const { Title } = Typography;

    const columns = PaketColumns({
        onDelete: (id) => {
            Inertia.delete(`/dashboard/paket/${id}`, {
                onSuccess: () => notification.success({ message: "Berhasil", description: "Paket wisata berhasil dihapus." }),
                onError: (errors) => notification.error({ message: "Gagal", description: errors?.name || "Terjadi kesalahan saat menghapus Paket wisata." })
            });
        },
        onImageDetail: (record) => setPreviewData(record)
    });

    return (
        <div>
            <Card style={{ borderRadius: 8 }}>
                <Title level={4} style={{ marginBottom: 16, marginTop: 4 }}>Paket Wisata</Title>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 16 }}>
                    <AddButton onClick={() => Inertia.visit("/dashboard/paket/create")} title="Tambah Paket wisata" />
                    <SearchBar onChange={(e) => console.log(e.target.value)} onSearch={() => {}} />
                </div>
                <Table columns={columns} dataSource={paket} rowKey="id" pagination={{ position: ["bottomRight"] }} />
            </Card>

            {previewData && (
                <Modal open={!!previewData} onCancel={() => setPreviewData(null)} footer={null}>
                    <h2>Detail Gambar</h2>
                    {previewData.thumbnail && <img src={previewData.thumbnail} alt="Thumbnail" style={{ width: "100%", maxHeight: 300, objectFit: "cover", borderRadius: 8 }} />}
                    {previewData.images?.length > 0 && (
                        <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 16 }}>
                            {previewData.images.map((img, index) => (
                                <img key={index} src={img.image_url} alt={`Gallery ${index + 1}`} style={{ width: "48%", borderRadius: 8, objectFit: "cover" }} />
                            ))}
                        </div>
                    )}
                </Modal>
            )}
        </div>
    );
}
