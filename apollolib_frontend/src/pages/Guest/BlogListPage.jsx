import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Container, Row, Col, Spinner, Card } from "react-bootstrap";
import api from "../../api/axios";
import HeaderHome from "../../components/HederHome";

const BlogListPage = () => {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBlogs = async () => {
      try {
        const res = await api.get("/blogs");
        setBlogs(res.data);
      } catch (err) {
        console.error("Failed to fetch blogs:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchBlogs();
  }, []);

  const getFirstImage = (htmlContent) => {
    const div = document.createElement("div");
    div.innerHTML = htmlContent;
    const img = div.querySelector("img");
    return img ? img.src : "https://cdn-icons-png.flaticon.com/512/2965/2965879.png";
  };

  const getFirstText = (htmlContent, maxLength = 120) => {
    const div = document.createElement("div");
    div.innerHTML = htmlContent;
    div.querySelectorAll("img").forEach((img) => img.remove());
    let text = div.textContent || "";
    if (text.length > maxLength) text = text.substring(0, maxLength) + "...";
    return text;
  };

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center vh-100">
        <Spinner animation="border" variant="danger" />
      </div>
    );
  }

  return (
    <div className="bg-light min-vh-100">
      <HeaderHome />

      <Container className="py-5 mt-4">
        {/* ===== TITLE ===== */}
        <div className="text-center mb-5">
          <h2 className="fw-bold text-danger">
            <i className="bi bi-journal-text me-2"></i>Blog Thư Viện
          </h2>
          <p className="text-muted">
            Khám phá những bài viết, cảm nhận và tin tức mới nhất từ cộng đồng đọc giả.
          </p>
          <hr className="w-25 mx-auto border-danger opacity-75" />
        </div>

        {/* ===== BLOG LIST ===== */}
        <Row className="g-4">
          {blogs.map((blog) => {
            const firstImage = getFirstImage(blog.content);
            const firstText = getFirstText(blog.content);

            return (
              <Col key={blog.blogId} md={6} lg={4}>
                <Card
                  className="h-100 border-0 shadow-sm rounded-4 overflow-hidden"
                  style={{
                    transition: "all 0.3s ease",
                    background: "#fff",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = "translateY(-6px)";
                    e.currentTarget.style.boxShadow =
                      "0 8px 20px rgba(0,0,0,0.1)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = "translateY(0)";
                    e.currentTarget.style.boxShadow =
                      "0 3px 10px rgba(0,0,0,0.05)";
                  }}
                >
                  <div className="overflow-hidden position-relative">
                    <Card.Img
                      variant="top"
                      src={firstImage}
                      alt={blog.title}
                      style={{
                        height: "220px",
                        objectFit: "cover",
                        transition: "transform 0.4s ease, filter 0.3s ease",
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.transform = "scale(1.05)";
                        e.currentTarget.style.filter = "brightness(85%)";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.transform = "scale(1)";
                        e.currentTarget.style.filter = "brightness(100%)";
                      }}
                    />
                    <span
                      className="badge bg-danger position-absolute top-0 start-0 m-2 shadow-sm"
                      style={{ fontSize: "0.8rem" }}
                    >
                      {blog.categoryName || "Bài viết"}
                    </span>
                  </div>

                  <Card.Body className="px-3 pb-3">
                    <Card.Title
                      className="fw-bold text-dark mb-2"
                      style={{
                        fontSize: "1.1rem",
                        minHeight: "50px",
                        lineHeight: "1.4",
                      }}
                    >
                      {blog.title}
                    </Card.Title>

                    <Card.Subtitle className="text-muted small mb-2">
                      <i className="bi bi-person-circle me-1 text-primary"></i>
                      {blog.authorName || "Tác giả ẩn danh"} •{" "}
                      <i className="bi bi-clock me-1 text-danger"></i>
                      {new Date(blog.createdAt).toLocaleDateString("vi-VN")}
                    </Card.Subtitle>

                    <Card.Text
                      className="text-secondary mb-3"
                      style={{ fontSize: "0.9rem" }}
                    >
                      {firstText}
                    </Card.Text>

                    <div className="text-center">
                      <Link
                        to={`/blogs/${blog.blogId}`}
                        className="btn btn-outline-danger rounded-pill px-4 py-1 fw-semibold"
                      >
                        <i className="bi bi-eye me-1"></i> Xem chi tiết
                      </Link>
                    </div>
                  </Card.Body>
                </Card>
              </Col>
            );
          })}
        </Row>
      </Container>
    </div>
  );
};

export default BlogListPage;