import React, { useEffect, useState } from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import HeaderHome from "../../components/HederHome";
import Footer from "../../components/Footer";
import api from "../../api/axios";
import { showError } from "../../components/Alert";
import "../../styles/About.css"; // File theme đỏ mới

function About() {
  const [setting, setSetting] = useState(null);

  useEffect(() => {
    fetchSetting();
  }, []);

  const fetchSetting = async () => {
    try {
      const res = await api.get("/settings/latest");
      setSetting(res.data);
    } catch (err) {
      showError("Không thể tải giá thuê!");
    }
  };

  return (
    <main className="bg-light" style={{ marginTop: "30px" }}>
      <HeaderHome />

      <div className="container py-5">
        {/* HERO */}
        <section className="text-center mb-5">
          <h1 className="display-5 fw-bold text-danger">
            Giới thiệu Thư viện ApolloLib
          </h1>
          <p className="lead text-muted">
            Không gian tri thức – nơi kết nối đam mê đọc sách cho mọi người.
          </p>
        </section>

        {/* MISSION */}
        <section className="row align-items-center mb-5">
          <div className="col-md-6">
            <h3 className="fw-bold text-danger">Sứ mệnh của chúng tôi</h3>
            <p>
              ApolloLib mang đến trải nghiệm thư viện hiện đại, nơi mọi hoạt
              động mượn – trả – quản lý sách đều được tự động hóa và minh bạch.
            </p>
            <p>
              Chúng tôi hướng đến việc tạo ra môi trường đọc sách thân thiện, dễ
              tiếp cận và truyền cảm hứng học tập không ngừng.
            </p>
          </div>

          <div className="col-md-6 text-center">
            <img
              src="https://cdn.lawnet.vn//uploads/tintuc/2022/11/11/thu-viennn.jpg"
              alt="Mission"
              className="img-fluid rounded shadow-sm"
            />
          </div>
        </section>

        {/* VISION */}
        <section className="row align-items-center mb-5 flex-md-row-reverse">
          <div className="col-md-6">
            <h3 className="fw-bold text-danger">Tầm nhìn</h3>
            <p>
              Xây dựng nền tảng thư viện số hiện đại nhất dành cho sinh viên và
              cộng đồng, nơi tri thức được chia sẻ rộng rãi và tiếp cận dễ dàng.
            </p>
          </div>

          <div className="col-md-6 text-center">
            <img
              src="https://sothebys-com.brightspotcdn.com/dims4/default/f0e32ff/2147483647/strip/true/crop/1800x1207+0+0/resize/1432x960!/quality/90/?url=http%3A%2F%2Fsothebys-brightspot.s3.amazonaws.com%2Fdotcom%2Fa0%2F0b%2F44908a560858089f1061e45b49b9%2Feast-room-south-east-view.jpg"
              alt="Vision"
              className="img-fluid rounded shadow-sm"
            />
          </div>
        </section>

        {/* POLICIES */}
        <section className="my-5">
          <h3 className="fw-bold text-center text-danger mb-4">
            Chính sách thư viện
          </h3>

          <div className="row g-4">
            <div className="col-md-6">
              <div className="policy-card p-4 rounded shadow-sm border-start border-4 border-danger bg-white">
                <h5 className="fw-bold text-danger">
                  <i className="bi bi-journal-arrow-up me-2"></i>
                  Chính sách mượn sách
                </h5>
                <ul className="mt-2">
                  <li>
                    Thời hạn mượn: {setting?.result?.basePeriodDays} ngày + 5
                    ngày ship 2 chiều.
                  </li>
                </ul>
              </div>
            </div>

            <div className="col-md-6">
              <div className="policy-card p-4 rounded shadow-sm border-start border-4 border-danger bg-white">
                <h5 className="fw-bold text-danger">
                  <i className="bi bi-arrow-return-left me-2"></i>
                  Chính sách trả sách
                </h5>
                <ul className="mt-2">
                  <li>Trả đúng hạn để tránh phát sinh phí phạt.</li>
                  <li>Trả sách tại quầy hoặc thông qua thủ thư.</li>
                  <li>Sách phải còn nguyên vẹn.</li>
                </ul>
              </div>
            </div>

            <div className="col-md-6">
              <div className="policy-card p-4 rounded shadow-sm border-start border-4 border-danger bg-white">
                <h5 className="fw-bold text-danger">
                  <i className="bi bi-exclamation-triangle me-2"></i>
                  Chính sách phí & vi phạm
                </h5>
                <ul className="mt-2">
                  <li>Phạt trễ hạn: {setting?.result?.extraFeePerDay}/ngày.</li>
                  <li>Mất sách: Đền 100% giá bìa + phí xử lý.</li>
                  <li>Hư hỏng: Bồi thường theo mức độ.</li>
                </ul>
              </div>
            </div>

            <div className="col-md-6">
              <div className="policy-card p-4 rounded shadow-sm border-start border-4 border-danger bg-white">
                <h5 className="fw-bold text-danger">
                  <i className="bi bi-shield-lock me-2"></i>
                  Chính sách bảo vệ tài khoản
                </h5>
                <ul className="mt-2">
                  <li>Bảo mật thông tin tuyệt đối.</li>
                  <li>Xác thực email khi đăng ký / đổi mật khẩu.</li>
                  <li>Mã hóa dữ liệu theo chuẩn an toàn.</li>
                </ul>
              </div>
            </div>

            <div className="col-md-6">
              <div className="policy-card p-4 rounded shadow-sm border-start border-4 border-danger bg-white">
                <h5 className="fw-bold text-danger">
                  <i className="bi bi-star me-2"></i>
                  Chính sách đánh giá & review
                </h5>
                <ul className="mt-2">
                  <li>Chỉ độc giả đã mượn sách mới được review.</li>
                  <li>Review được sửa 1 lần.</li>
                  <li>Review vi phạm sẽ bị ẩn.</li>
                </ul>
              </div>
            </div>

            <div className="col-md-6">
              <div className="policy-card p-4 rounded shadow-sm border-start border-4 border-danger bg-white">
                <h5 className="fw-bold text-danger">
                  <i className="bi bi-headset me-2"></i>
                  Chính sách hỗ trợ người dùng
                </h5>
                <ul className="mt-2">
                  <li>Hỗ trợ 24/7 qua email & hotline.</li>
                  <li>Thủ thư trực tại quầy 8:00–21:00.</li>
                  <li>Phản hồi trong 24 giờ.</li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* CORE VALUES */}
        <section className="my-5">
          <h3 className="fw-bold text-center text-danger mb-4">
            Giá trị cốt lõi
          </h3>

          <div className="row g-4">
            <div className="col-md-4">
              <div className="text-center p-4 shadow-sm bg-white rounded-3">
                <i className="bi bi-shield-check display-4 text-danger"></i>
                <h5 className="fw-bold mt-3">Minh bạch</h5>
                <p>
                  Thông tin rõ ràng, quy trình dễ hiểu – giúp người dùng yên
                  tâm.
                </p>
              </div>
            </div>

            <div className="col-md-4">
              <div className="text-center p-4 shadow-sm bg-white rounded-3">
                <i className="bi bi-lightning-charge display-4 text-danger"></i>
                <h5 className="fw-bold mt-3">Thuận tiện</h5>
                <p>
                  Mượn sách online, tra cứu nhanh, theo dõi trạng thái realtime.
                </p>
              </div>
            </div>

            <div className="col-md-4">
              <div className="text-center p-4 shadow-sm bg-white rounded-3">
                <i className="bi bi-people display-4 text-danger"></i>
                <h5 className="fw-bold mt-3">Chia sẻ tri thức</h5>
                <p>
                  Xây dựng cộng đồng yêu sách chất lượng, tạo môi trường học
                  hỏi.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* MAP */}
        <section className="my-5">
          <h3 className="fw-bold text-center text-danger mb-3">
            Bản đồ vị trí
          </h3>

          <div className="d-flex justify-content-center">
            <div
              className="shadow rounded overflow-hidden"
              style={{ maxWidth: "600px" }}
            >
              <iframe
                title="ApolloLib Map"
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d4073.6788114996357!2d105.52271427562417!3d21.012416680632814!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3135abc60e7d3f19%3A0x2be9d7d0b5abcbf4!2zVHLGsOG7nW5nIMSQ4bqhaSBo4buNYyBGUFQgSMOgIE7hu5lp!5e1!3m2!1svi!2s!4v1763525352593!5m2!1svi!2s"
                width="600"
                height="300"
                style={{ border: 0 }}
                loading="lazy"
              ></iframe>
            </div>
          </div>
        </section>
      </div>

      <Footer />
    </main>
  );
}

export default About;
