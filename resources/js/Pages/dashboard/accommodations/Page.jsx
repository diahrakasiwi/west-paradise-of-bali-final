import AccommodationContent from "../../../components/content/accommodation";
import Layout from "../Layout";

export default function Accommodation() {
    return <AccommodationContent />;
}

Accommodation.layout = (page) => <Layout children={page} />;
