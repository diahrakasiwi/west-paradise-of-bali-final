import { Inertia } from "@inertiajs/inertia";
import ActionTable from "../../common/action-table";

const EventColumns = ({ onDelete, onImageDetail }) => {
    const columns = [
        {
            title: "No",
            key: "index",
            render: (text, record, index) => index + 1,
        },
        {
            title: "Nama Acara",
            dataIndex: "name",
            key: "name",
        },
        {
            title: "Kategori",
            key: "category",
            render: (_, record) => record.category?.name_category || "-",
        },
        {
            title: "Tanggal Mulai",
            dataIndex: "start_date",
            key: "start_date",
        },
        {
            title: "Tanggal Selesai",
            dataIndex: "end_date",
            key: "end_date",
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
            title: "Aksi",
            key: "actions",
            render: (text, record) => (
                <ActionTable
                    title="Acara"
                    description={record.name}
                    actions="delete"
                    id={record.id}
                    process="images"
                    onEdit={() => {
                        Inertia.get(`/dashboard/events/${record.id}/edit`);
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
}
export default EventColumns;