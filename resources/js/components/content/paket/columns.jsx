import { Inertia } from "@inertiajs/inertia";
import ActionTable from "../../common/action-table";

const PaketColumns = ({ onDelete, onImageDetail }) => [
    { title: "No", key: "index", render: (_, __, index) => index + 1 },
    { title: "Nama Paket Wisata", dataIndex: "title", key: "title" },
    { title: "Nama Desa Wisata", render: (_, record) => record.village?.name || "Desa Wisata Tidak Tersedia", key: "name" },
    { title: "Status", dataIndex: "is_published", key: "is_published",
        render: (text) => (
            <span style={{ backgroundColor: text === 1 ? "#28C76F" : "#1E1E1E", color: "#fff", padding: "4px 12px", borderRadius: 20, fontSize: 12, fontWeight: 500 }}>
                {text === 1 ? "Publish" : "Draft"}
            </span>
        )
    },
    {
        title: "Aksi",
        key: "actions",
        render: (_, record) => (
            <ActionTable
                title="Paket Wisata"
                description={record?.title || '-'}
                actions="delete"
                id={record?.id}
                process="images"
                onEdit={() => record?.id && Inertia.get(`/dashboard/paket/${record.id}/edit`)}
                onDelete={() => record?.id && onDelete(record.id)}
                onImageDetail={() => record && onImageDetail(record)}
            />
        )
    }
];

export default PaketColumns;
