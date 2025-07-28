import { usePage } from "@inertiajs/inertia-react";
import { Image, Button } from "antd";
import Slider from "react-slick";
import { LeftOutlined, RightOutlined } from "@ant-design/icons";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";

const ArrowStyle = {
    position: "absolute",
    top: "35%",
    transform: "translateY(-50%)",
    zIndex: 2,
    background: "rgba(255, 255, 255, 0.3)", // transparan putih
    border: "none",
    width: 40,
    height: 40,
    borderRadius: "50%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    color: "white",
    boxShadow: "0 2px 8px rgba(0,0,0,0.3)",
};

function NextArrow(props) {
    const { onClick } = props;
    return (
        <Button
            type="text"
            icon={<RightOutlined />}
            onClick={onClick}
            style={{ ...ArrowStyle, right: 10 }}
        />
    );
}

function PrevArrow(props) {
    const { onClick } = props;
    return (
        <Button
            type="text"
            icon={<LeftOutlined />}
            onClick={onClick}
            style={{ ...ArrowStyle, left: 10 }}
        />
    );
}

export default function SliderHomePage() {
    const { sliders } = usePage().props;

    const settings = {
        dots: true,
        infinite: true,
        autoplay: true,
        arrows: true,
        autoplaySpeed: 2000,
        slidesToShow: 1,
        slidesToScroll: 1,
        nextArrow: <NextArrow />,
        prevArrow: <PrevArrow />,
        responsive: [
            {
                breakpoint: 768,
                settings: {
                    arrows: false,
                    dots: true,
                },
            },
        ],
    };

    return (
        <div
            style={{
                maxWidth: 1200,
                width: "100%",
                margin: "0 auto",
                padding: "0 16px",
            }}
        >
            <div
                style={{
                    width: "100%",
                    aspectRatio: "16/7",
                    borderRadius: "30px",
                    overflow: "hidden",
                    background: "#eee",
                    boxShadow: "0 4px 24px rgba(0,0,0,0.06)",
                    position: "relative",
                }}
            >
                <Slider {...settings}>
                    {sliders?.map((item) => (
                        <div key={item.id}>
                            <Image
                                src={item.image_url}
                                alt="Slider"
                                preview={false}
                                width="100%"
                                height="100%"
                                style={{
                                    objectFit: "cover",
                                    width: "100%",
                                    height: "100%",
                                    borderRadius: "0",
                                }}
                            />
                        </div>
                    ))}
                </Slider>
            </div>
        </div>
    );
}
