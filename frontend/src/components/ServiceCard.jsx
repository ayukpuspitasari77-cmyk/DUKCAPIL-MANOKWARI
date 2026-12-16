
import { Link } from "react-router-dom";

const ServiceCard = ({ service }) => {
    return (
        <div className="col-md-6 col-lg-4">
            <div className="service-card h-100">

                <div className="service-icon">
                    <i className={`bi ${service.icon}`}></i>
                </div>

                <h5>{service.nama_layanan}</h5>

                <p>{service.deskripsi}</p>

                <Link
                    to={`/layanan/${service.id}`}
                    className="btn btn-outline-primary w-100"
                >
                    Ajukan Sekarang
                    <i className="bi bi-arrow-right ms-2"></i>
                </Link>

            </div>
        </div>
    );
};

export default ServiceCard;
