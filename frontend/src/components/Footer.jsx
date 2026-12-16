
import { Link } from "react-router-dom";

const Footer = () => {
    return (
        <footer className="footer">
            <div className="container">
                <div className="row gy-4">

                    <div className="col-md-5">
                        <h5>
                            <i className="bi bi-building-fill-check me-2"></i>
                            DUKCAPIL KAB.MANOKWARI
                        </h5>

                        <p>
                            Layanan administrasi kependudukan
                            secara online untuk memudahkan masyarakat Manokwari
                            dalam mengajukan dokumen kependudukan.
                        </p>
                    </div>

                    <div className="col-md-3">
                        <h6>Alamat</h6>

                        <ul>
                            <li>
                                <a
                                    href="https://www.google.com/maps/search/?api=1&query=Kantor+Dinas+Kependudukan+dan+Pencatatan+Sipil+Kabupaten+Manokwari"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                >
                                    Kantor Dinas Kependudukan dan Pencatatan Sipil Kabupaten Manokwari
                                </a>
                            </li>
                        </ul>
                    </div>

                    <div className="col-md-4">
                        <h6>Informasi</h6>

                        <p>
                            Buka: Senin - Jumat, Pukul 08.00 - 15.30 WIT
                        </p>

                        <p>
                            <i className="bi bi-envelope me-2"></i>
                            <a href="https://mail.google.com/mail/?view=cm&to=pelayan92%40gmail.com">
                                pelayan92@gmail.com
                            </a>
                        </p>
                    </div>

                </div>

                <hr />

                <div className="text-center footer-bottom">
                    © {new Date().getFullYear()} Dukcapil Manokwari.
                    Seluruh Hak Dilindungi.
                </div>
            </div>
        </footer>
    );
};

export default Footer;
