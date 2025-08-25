import { Link, usePage } from "@inertiajs/inertia-react";
import { Col, Row, Typography, Button } from "antd";
import CustomCard from "../../card";
import EventCard from "../../event-card";
import dayjs from "dayjs";
import NewsCard from "../../news-card";
import translations from "../../../../lang/lang";
import PaketCard from "../../paket-card";

const { Title } = Typography;

export default function CardHomePage() {
    const {
        touristDestinations,
        restaurants,
        accommodations,
        paket,
        events,
        news,
        locale,
        viewsCount,
        averageRating
    } = usePage().props;

    const currentLang = new URLSearchParams(window.location.search).get("lang") || "id";
    const t = translations[locale || "id"];

    return (
        <div style={{ padding: "80px 60px 60px 60px", minHeight: "100vh" }}>

            {/* Destinasi Wisata */}
            <div style={{ marginBottom: 150 }}>
                <SectionHeader
                    title={t.type.destinasi}
                    link={`/destination?lang=${currentLang}&type=destinasi`}
                    buttonLabel={t.cardHomePage.moreDestination}
                />
                <Row gutter={[16, 24]} justify="start">
                    {Array.isArray(touristDestinations) && touristDestinations.map((destination) => (
                        <Col key={destination.id} xs={24} sm={12} md={8} lg={6} style={{ display: "flex", justifyContent: "center" }}>
                            <CustomCard
                                id={destination.id}
                                name={destination.name}
                                imageUrl={destination.thumbnail}
                                category={destination.category?.name_category}
                                district={destination.district}
                                model="destinasi"
                                type="destination"
                                views={destination.total_view ?? 0}
                                rating={destination.average_rating ?? 0}
                                locale={currentLang}
                                style={{
                                    borderRadius: 42,
                                    boxShadow: "0 8px 32px rgba(0,0,0,0.10)",
                                    minWidth: 290,
                                    maxWidth: 340,
                                    width: "100%",
                                    margin: "0 auto",
                                }}
                            />
                        </Col>
                    ))}
                </Row>
            </div>

            {/* Restoran */}
            <div style={{ marginBottom: 150 }}>
                <SectionHeader
                    title={t.type.restoran}
                    link={`/destination?lang=${currentLang}&type=restoran`}
                    buttonLabel={t.cardHomePage.moreRestaurant}
                />
                <Row gutter={[16, 24]} justify="start">
                    {Array.isArray(restaurants) && restaurants.map((restaurant) => (
                        <Col key={restaurant.id} xs={24} sm={12} md={8} lg={6} style={{ display: "flex", justifyContent: "center" }}>
                            <CustomCard
                                id={restaurant.id}
                                name={restaurant.name}
                                imageUrl={restaurant.thumbnail}
                                district={restaurant.district}
                                type="destination"
                                model="restoran"
                                views={restaurant.total_view ?? 0}
                                rating={restaurant.average_rating ?? 0}
                                locale={currentLang}
                                style={{
                                    borderRadius: 42,
                                    boxShadow: "0 8px 32px rgba(0,0,0,0.10)",
                                    minWidth: 290,
                                    maxWidth: 340,
                                    width: "100%",
                                    margin: "0 auto",
                                }}
                            />
                        </Col>
                    ))}
                </Row>
            </div>

            {/* Akomodasi */}
            <div style={{ marginBottom: 150 }}>
                <SectionHeader
                    title={t.type.akomodasi}
                    link={`/destination?lang=${currentLang}&type=akomodasi`}
                    buttonLabel={t.cardHomePage.moreAccommodation}
                />
                <Row gutter={[16, 24]} justify="start">
                    {Array.isArray(accommodations) && accommodations.map((accommodation) => (
                        <Col key={accommodation.id} xs={24} sm={12} md={8} lg={6} style={{ display: "flex", justifyContent: "center" }}>
                            <CustomCard
                                id={accommodation.id}
                                name={accommodation.name}
                                imageUrl={accommodation.thumbnail}
                                district={accommodation.district}
                                type="destination"
                                model="akomodasi"
                                views={accommodation.total_view ?? 0}
                                rating={accommodation.average_rating ?? 0}
                                locale={currentLang}
                                style={{
                                    borderRadius: 42,
                                    boxShadow: "0 8px 32px rgba(0,0,0,0.10)",
                                    minWidth: 290,
                                    maxWidth: 340,
                                    width: "100%",
                                    margin: "0 auto",
                                }}
                            />
                        </Col>
                    ))}
                </Row>
            </div>

            {/* Kalender Event */}
            <div style={{ marginBottom: 150 }}>
                <SectionHeader
                    title={`${t.cardHomePage.event} ${dayjs().year()}`}
                    link="/event"
                    buttonLabel={t.cardHomePage.moreEvent}
                />
                <EventCard events={Array.isArray(events) ? events : []} locale={locale} />
            </div>

            {/* News */}
            <div style={{ marginBottom: 150 }}>
                <SectionHeader
                    title={t.cardHomePage.news}
                    link="/news"
                    buttonLabel={t.cardHomePage.moreNews}
                />
                <Row gutter={[24, 24]} justify="start">
                    {Array.isArray(news) && news.map((item) => (
                        <Col key={item.id} xs={24} sm={12} md={8} lg={6} style={{ display: "flex", justifyContent: "center" }}>
                            <NewsCard
                                title={item.title}
                                name={item.name}
                                createdAt={item.created_at}
                                views={item.views_count ?? 0}
                                imageUrl={item.thumbnail}
                                slug={item.slug}
                                type="news"
                                style={{
                                    borderRadius: 42,
                                    boxShadow: "0 8px 32px rgba(0,0,0,0.10)",
                                    minWidth: 290,
                                    maxWidth: 340,
                                    width: "100%",
                                    margin: "0 auto",
                                }}
                            />
                        </Col>
                    ))}
                </Row>
            </div>

            {/* Paket Wisata */}
            <div style={{ marginBottom: 80 }}>
                <SectionHeader
                    title={t.cardHomePage.tourPackage}
                    link="/paket"
                    buttonLabel={t.cardHomePage.moreTourPackage}
                />
                <Row gutter={[24, 24]} justify="start">
                    {Array.isArray(paket) && paket.map((item) => (
                        <Col key={item.id} xs={24} sm={12} md={8} lg={6} style={{ display: "flex", justifyContent: "center" }}>
                            <PaketCard
                                title={item.title}
                                name={item.name}
                                createdAt={item.created_at}
                                villageName={item.villageName}
                                views={item.views_count ?? 0}
                                imageUrl={item.thumbnail}
                                slug={item.slug}
                                type="paket"
                                style={{
                                    borderRadius: 42,
                                    boxShadow: "0 8px 32px rgba(0,0,0,0.10)",
                                    minWidth: 290,
                                    maxWidth: 340,
                                    width: "100%",
                                    margin: "0 auto",
                                }}
                            />
                        </Col>
                    ))}
                </Row>
            </div>

        </div>
    );
}

// Komponen reusable: SectionHeader
function SectionHeader({ title, link, buttonLabel }) {
    return (
        <div
            style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 44,
                gap: 36,
                flexWrap: "wrap",
            }}
        >
            <Title
                level={1}
                style={{
                    margin: 0,
                    fontSize: 45,
                    fontWeight: 500,
                    fontFamily: "Playfair Display, serif",
                    lineHeight: "1.1",
                }}
            >
                {title}
            </Title>

            {link && buttonLabel && (
                <Link href={link}>
                    <Button
                        type="primary"
                        shape="round"
                        style={{
                            background: "#E71C47",
                            color: "#fff",
                            fontSize: 15,
                            fontWeight: 500,
                            boxShadow: "0 4px 24px rgba(232,30,75,0.15)",
                            padding: "0 32px",
                            height: 49,
                            marginTop: 10,
                        }}
                    >
                        {buttonLabel}
                        <span style={{ marginLeft: 8, fontSize: 35, marginBottom: 6 }}>→</span>
                    </Button>
                </Link>
            )}
        </div>
    );
}
