import { Inertia } from "@inertiajs/inertia";
import { usePage } from "@inertiajs/inertia-react";
import {
  Card,
  Flex,
  notification,
  Table,
  Select,
  Form,
  Typography
} from "antd";
import React, { useState, useMemo } from "react";
import SearchBar from "../../../Components/common/search";
import AddButton from "../../../Components/common/add-button";
import { UserColumns } from "./colums";

export default function UserContent() {
  const { users, locale } = usePage().props;
  const [statusFilter, setStatusFilter] = useState("all");
  const { Title } = Typography;

  const columns = UserColumns({
    onDelete: (id) => {
      Inertia.delete(`/dashboard/accounts/${id}`, {
        onSuccess: () => {
          notification.success({
            message: "Berhasil",
            description: "Akun berhasil dihapus.",
          });
        },
        onError: (errors) => {
          notification.error({
            message: "Gagal",
            description:
              errors.name || "Terjadi kesalahan saat menghapus akun.",
          });
        },
      });
    },
  });

  const filteredUsers = useMemo(() => {
    if (statusFilter === "all") return users;
    return users.filter((u) => String(u.is_active) === statusFilter);
  }, [users, statusFilter]);

  return (
    <div>
      {/* Ganti FormSelectUser dengan Filter Form */}
      <Card style={{ marginBottom: 16, borderRadius: 8 }}>
        <Title level={4} style={{ marginBottom: 16, marginTop: 4 }}>Akun</Title>
        <Form layout="inline">
          <Form.Item label="Pilih Status">
            <Select
              value={statusFilter}
              onChange={(value) => setStatusFilter(value)}
              style={{ width: 160 }}
            >
              <Select.Option value="all">Semua</Select.Option>
              <Select.Option value="1">Aktif</Select.Option>
              <Select.Option value="0">Tidak Aktif</Select.Option>
            </Select>
          </Form.Item>
        </Form>
      </Card>

      <Card style={{ borderRadius: 8 }}>
        <Flex
          justify="space-between"
          align="center"
          style={{ marginBottom: 16 }}
        >
          <AddButton
            onClick={() => {
              Inertia.get("/dashboard/accounts/create");
            }}
            title="Tambah Akun"
          />
          <SearchBar locale={locale} />
        </Flex>

        <Table columns={columns} dataSource={filteredUsers} rowKey="id" />
      </Card>
    </div>
  );
}
