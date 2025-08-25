import { usePage } from "@inertiajs/inertia-react";
import { Card, Flex, notification, Table, Modal } from "antd";
import FormSelectVillage from "../../common/select/village";
import VillageColumns from "./columns";
import SearchBar from "../../../Components/common/search";
import AddButton from "../../../Components/common/add-button";
import { Inertia } from "@inertiajs/inertia";
import { useState, useEffect } from "react";

export default function VillageContent() {
    const { villages } = usePage().props;

    const [searchValue, setSearchValue] = useState("");
    const [selectedDistrict, setSelectedDistrict] = useState("");
    const [selectedVillage, setSelectedVillage] = useState("");
    const [filteredVillages, setFilteredVillages] = useState(villages || []);

    const [previewData, setPreviewData] = useState(null);

    // ✅ helper: selalu ubah ke string biar gak error
    const toSafeString = (val) => (val ? String(val).toLowerCase() : "");

    const safeIncludes = (source, target) => {
        const s1 = toSafeString(source);
        const s2 = toSafeString(target);
        return s1.includes(s2);
    };

    const columns = VillageColumns({
        onDelete: (id) => {
            Inertia.delete(`/dashboard/villages/${id}`, {
                onSuccess: () => {
                    notification.success({
                        message: "Berhasil",
                        description: "Desa wisata berhasil dihapus.",
                    });
                },
                onError: (errors) => {
                    notification.error({
                        message: "Gagal",
                        description:
                            errors?.name ||
                            "Terjadi kesalahan saat menghapus desa.",
                    });
                },
            });
        },
        onImageDetail: (record) => {
            setPreviewData(record);
        },
    });

    useEffect(() => {
        const filtered = (villages || []).filter((item) => {
            const matchSearch = safeIncludes(item?.name, searchValue);
            const matchDistrict = selectedDistrict
                ? safeIncludes(item?.district, selectedDistrict)
                : true;
            const matchVillage = selectedVillage
                ? safeIncludes(item?.village, selectedVillage)
                : true;

            return matchSearch && matchDistrict && matchVillage;
        });

        setFilteredVillages(filtered);
    }, [searchValue, selectedDistrict, selectedVillage, villages]);

    return (
        <div>
            <Card style={{ marginBottom: 16, borderRadius: 8 }}>
                <FormSelectVillage
                    onFilter={({ district, village }) => {
                        setSelectedDistrict(district);
                        setSelectedVillage(village);
                    }}
                    village={villages}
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
                            Inertia.visit("/dashboard/villages/create")
                        }
                        title="Tambah Desa Wisata"
                    />
                    <SearchBar
                        placeholder="Cari Desa"
                        value={searchValue || ""}
                        onSearch={(val) => setSearchValue(val || "")}
                        onChange={(e) =>
                            setSearchValue(e.target.value || "")
                        }
                    />
                </Flex>
                <Table
                    columns={columns}
                    rowKey="id"
                    dataSource={filteredVillages}
                    pagination={{ position: ["bottomRight"] }}
                />
            </Card>

            {/* MODAL DETAIL GAMBAR */}
            {previewData && (
                <Modal
                    open={!!previewData}
                    onCancel={() => setPreviewData(null)}
                    footer={null}
                >
                    <h2>Detail Gambar</h2>

                    <p>
                        <strong>Thumbnail:</strong>
                    </p>
                    <img
                        src={previewData.thumbnail}
                        alt="Thumbnail"
                        style={{
                            width: "100%",
                            maxHeight: 300,
                            objectFit: "cover",
                            borderRadius: 8,
                        }}
                    />

                    {previewData.images && previewData.images.length > 0 && (
                        <>
                            <p style={{ marginTop: 16 }}>
                                <strong>Foto:</strong>
                            </p>
                            <div
                                style={{
                                    display: "flex",
                                    flexWrap: "wrap",
                                    gap: 8,
                                }}
                            >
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
