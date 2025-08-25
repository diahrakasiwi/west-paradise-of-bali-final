import { usePage } from "@inertiajs/inertia-react";
import CreativeEconomyColumns from "./columns";
import { Inertia } from "@inertiajs/inertia";
import { Card, Flex, notification, Table, Modal } from "antd";
import FormSelectCreativeEconomy from "../../common/select/creative-economy";
import SearchBar from "../../../Components/common/search";
import AddButton from "../../../Components/common/add-button";
import { useState, useEffect } from "react";

export default function CreativeEconomyContent() {
    const { creativeEconomy = [] } = usePage().props;

    const [searchValue, setSearchValue] = useState("");
    const [selectedDistrict, setSelectedDistrict] = useState("");
    const [selectedVillage, setSelectedVillage] = useState("");
    const [selectedCategory, setSelectedCategory] = useState("");
    const [filteredData, setFilteredData] = useState(creativeEconomy);

    const [previewVisible, setPreviewVisible] = useState(false);
    const [previewData, setPreviewData] = useState(null);

    const columns = CreativeEconomyColumns({
        onDelete: (id) => {
            Inertia.delete(`/dashboard/creative-economy/${id}`, {
                onSuccess: () => {
                    notification.success({
                        message: "Berhasil",
                        description: "Ekonomi Kreatif berhasil dihapus.",
                    });
                },
                onError: (errors) => {
                    notification.error({
                        message: "Gagal",
                        description:
                            errors.name ||
                            "Terjadi kesalahan saat menghapus ekonomi kreatif.",
                    });
                },
            });
        },
        onImageDetail: (record) => {
            setPreviewData(record);
            setPreviewVisible(true);
        },
    });

    useEffect(() => {
        const filtered = creativeEconomy.filter((item) => {
            const matchSearch = (item.name || "")
                .toLowerCase()
                .includes(searchValue.toLowerCase());

            const matchDistrict = selectedDistrict
                ? item.district === selectedDistrict
                : true;

            const matchVillage = selectedVillage
                ? item.village === selectedVillage
                : true;
            const matchCategory = selectedCategory
                ? item.category?.name_category === selectedCategory
                : true;
            return matchSearch && matchDistrict && matchVillage && matchCategory;
        });

        setFilteredData(filtered);
    }, [creativeEconomy, searchValue, selectedDistrict, selectedVillage, selectedCategory]);

    return (
        <div>
            <Card style={{ marginBottom: 16, borderRadius: 8 }}>
                <FormSelectCreativeEconomy
                    creativeEconomy={creativeEconomy}
                    onFilter={({ district, village, category }) => {
                        setSelectedDistrict(district);
                        setSelectedVillage(village);
                        setSelectedCategory(category);
                    }}
                />
            </Card>
            <Card style={{ borderRadius: 8 }}>
                <Flex
                    justify="space-between"
                    align="middle"
                    style={{ marginBottom: 16 }}
                >
                    <AddButton
                        onClick={() =>
                            Inertia.visit("/dashboard/creative-economy/create")
                        }
                        title="Tambah Ekonomi Kreatif"
                    />
                    <SearchBar
                        placeholder="Cari Ekonomi Kreatif"
                        value={searchValue}
                        onChange={(e) => setSearchValue(e.target.value)}
                        onSearch={(val) => setSearchValue(val)}
                    />
                </Flex>
                <Table
                    columns={columns}
                    dataSource={filteredData}
                    rowKey="id"
                    pagination={{ position: ["bottomRight"] }}
                />
            </Card>

            {/* MODAL DETAIL GAMBAR */}
            {previewData && (
            <Modal
                visible={!!previewData}
                onCancel={() => setPreviewData(null)}
                footer={null}
            >
                <h2>Detail Gambar</h2>

                <p><strong>Thumbnail:</strong></p>
                <img
                src={previewData.thumbnail}
                alt="Thumbnail"
                style={{ width: "100%", maxHeight: 300, objectFit: "cover", borderRadius: 8 }}
                />

                {/* Tambahkan ini untuk menampilkan galeri */}
                {previewData.images && previewData.images.length > 0 && (
                <>
                    <p style={{ marginTop: 16 }}><strong>Foto:</strong></p>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                    {previewData.images.map((img, index) => (
                        <img
                        key={index}
                        src={img.image_url}
                        alt={`Gallery ${index + 1}`}
                        style={{
                            width: "48%",
                            borderRadius: 8,
                            objectFit: "cover",
                        }}
                        />
                    ))}
                    </div>
                </>
                )}
            </Modal>
            )}
        </div>
    );
}
