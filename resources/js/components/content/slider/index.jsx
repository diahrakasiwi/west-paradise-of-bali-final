import { usePage } from "@inertiajs/inertia-react";
import { Card, Flex, notification, Table, Typography } from "antd";
import SearchBar from "../../../Components/common/search";
import AddButton from "../../../Components/common/add-button";
import SliderColumns from "./columns";
import { Inertia } from "@inertiajs/inertia";

export default function SliderContent() {
    const { sliders } = usePage().props;
    const { Title } = Typography;
    const columns = SliderColumns({
        onDelete: (id) => {
            Inertia.delete(`/dashboard/sliders/${id}`, {
                onSuccess: () => {
                    notification.success({
                        message: "Berhasil",
                        description: "Slider berhasil dihapus.",
                    });
                },
                onError: (errors) => {
                    notification.error({
                        message: "Gagal",
                        description:
                            errors.name ||
                            "Terjadi kesalahan saat menghapus slider.",
                    });
                },
            });
        },
    });
    return (
        <div>
            <Card style={{ borderRadius: 8 }}>
                <Title level={4} style={{ marginBottom: 16, marginTop: 4 }}>Slider</Title>
                <Flex
                    justify="space-between"
                    align="middle"
                    style={{ marginBottom: 16 }}
                >
                    <AddButton
                        onClick={() =>
                            Inertia.visit("/dashboard/sliders/create")
                        }
                        title="Tambah Slider"
                    />
                    <SearchBar
                        // value={searchValue}
                        onChange={(e) => setSearchValue(e.target.value)}
                        onSearch={() => {}}
                    />
                </Flex>
                <Table
                    columns={columns}
                    dataSource={sliders}
                    rowKey="id"
                    pagination={{ position: ["bottomRight"] }}
                />
            </Card>
        </div>
    );
}
