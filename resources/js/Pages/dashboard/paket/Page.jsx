import PaketContent from "../../../components/content/paket";
import Layout from "../Layout";

export default function Paket() {
    return <PaketContent />;
}

Paket.layout = (page) => <Layout children={page} />;
