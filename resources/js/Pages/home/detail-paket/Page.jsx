import { usePage } from "@inertiajs/inertia-react";
import HomeLayout from "../../../components/container/home-layout";
import DetailPaketContent from "../../../components/content/detail-paket";

export default function DetailPaket() {
    const { locale } = usePage().props;
    return (
        <HomeLayout locale={locale}>
            <DetailPaketContent />
        </HomeLayout>
    );
}
