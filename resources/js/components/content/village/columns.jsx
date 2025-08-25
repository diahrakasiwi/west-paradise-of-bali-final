import { Inertia } from "@inertiajs/inertia";
import ActionTable from "../../common/action-table";

const safeText = (val) => (val ? String(val) : ""); // amanin biar gak null

const VillageColumns = ({ onDelete, onImageDetail }) => {
    const columns = [
        {
            title: "No",
            key: "index",
            render: (text, record, index) => index + 1,
        },
        {
            title: "Nama Desa Wisata",
            dataIndex: "name",
            key: "name",
            render: (text) => safeText(text), // amanin
        },
        {
            title: "Kecamatan",
            dataIndex: "district",
            key: "district",
            render: (text) => safeText(text),
        },
        {
            title: "Desa/Kelurahan",
            dataIndex: "village",
            key: "village",
            render: (text) => safeText(text),
        },
        {
            title: "Alamat",
            dataIndex: "address",
            key: "address",
            render: (text) => safeText(text),
        },
        {
            title: "Status",
            dataIndex: "is_published",
            key: "is_published",
            render: (text) => {
                return (
                    <span
                        style={{
                            backgroundColor: text === 1 ? "#28C76F" : "#1E1E1E",
                            color: "#fff",
                            padding: "4px 12px",
                            borderRadius: "20px",
                            fontSize: "12px",
                            display: "inline-block",
                            fontWeight: 500,
                        }}
                    >
                        {text === 1 ? "Publish" : "Draft"}
                    </span>
                );
            },
        },
        {
            title: "Actions",
            key: "actions",
            render: (text, record) => (
                <ActionTable
                    title="Desa Wisata"
                    description={safeText(record?.name)}
                    actions="delete"
                    id={record.id}
                    process="images"
                    onEdit={() => {
                        Inertia.get(`/dashboard/villages/${record.id}/edit`);
                    }}
                    onDelete={() => {
                        onDelete(record.id);
                    }}
                    onImageDetail={() => {
                        onImageDetail(record);
                    }}
                />
            ),
        },
    ];
    return columns;
};

export default VillageColumns;
