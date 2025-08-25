import { Input, Space } from "antd";
import { usePage } from "@inertiajs/inertia-react";

const translations = {
  id: {
    placeholder: "Masukkan kata kunci...",
    search: "Cari",
  },
  en: {
    placeholder: "Enter keyword...",
    search: "Search",
  },
};

export default function SearchBar({ onSearch, value, width }) {
  const { locale } = usePage().props; // Ambil dari Inertia
  const t = translations[locale] || translations.id;

  return (
    <Space direction="horizontal">
      <Input.Search
        placeholder={t.placeholder}
        allowClear
        enterButton={t.search}
        onSearch={onSearch}
        onChange={(e) => onSearch(e.target.value)}
        value={value}
        style={{ width: width || 300 }}
      />
    </Space>
  );
}
