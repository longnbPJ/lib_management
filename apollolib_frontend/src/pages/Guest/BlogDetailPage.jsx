import React, { useContext, useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Container, Card, Spinner, Form, Button } from "react-bootstrap";
import api from "../../api/axios";
import { AuthContext } from "../../api/AuthProvider";
import HeaderHome from "../../components/HederHome";
import {
  showSuccess,
  showError,
  showWarning,
  showConfirm,
} from "../../components/Alert";
const BlogDetailPage = () => {
  const { blogId } = useParams();
  const [blog, setBlog] = useState(null);
  const [loading, setLoading] = useState(true);
  const [commentText, setCommentText] = useState("");
  const [addingComment, setAddingComment] = useState(false);
  const { account } = useContext(AuthContext);
  const [editingCommentId, setEditingCommentId] = useState(null);
  const [editingText, setEditingText] = useState("");
  const [menuOpenId, setMenuOpenId] = useState(null);

  useEffect(() => {
    const fetchBlog = async () => {
      try {
        const res = await api.get(`/blogs/${blogId}`);
        setBlog(res.data);
      } catch (err) {
        console.error("Failed to fetch blog:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchBlog();
  }, [blogId]);

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;

    if (!account) {
      showWarning("Bạn cần đăng nhập để bình luận!");
      return;
    }

    setAddingComment(true);
    try {
      const payload = { accountId: account.accountId, comment: commentText };
      await api.post(`/blogs/${blogId}/comments`, payload);
      const res = await api.get(`/blogs/${blogId}`);
      setBlog(res.data);
      setCommentText("");
    } catch (err) {
      console.error("Failed to add comment:", err);
    } finally {
      setAddingComment(false);
    }
  };

  if (loading)
    return (
      <div className="d-flex justify-content-center align-items-center vh-100">
        <Spinner animation="border" variant="danger" />
      </div>
    );

  if (!blog)
    return <p className="text-center mt-5 text-muted">Blog không tồn tại</p>;

  // ====== Render ======
  return (
    <div className="bg-light min-vh-100">
      <HeaderHome />

      <Container className="py-5 mt-4">
        <div className="text-center mb-5">
          <h2 className="fw-bold text-danger">
            <i className="bi bi-journal-text me-2"></i>Bài viết chi tiết
          </h2>
          <p className="text-muted">
            Chia sẻ từ cộng đồng độc giả – cảm hứng đến từ trang sách
          </p>
          <hr className="w-25 mx-auto border-danger opacity-75" />
        </div>

        <Card className="shadow-sm border-0 rounded-4 mb-5">
          <Card.Body className="p-4">
            <h2 className="fw-bold text-dark text-center mb-3">{blog.title}</h2>

            <div className="text-center text-muted mb-4">
              <i className="bi bi-person-circle text-primary me-1"></i>
              {blog.authorName || "Tác giả ẩn danh"} •{" "}
              <i className="bi bi-calendar3 text-danger me-1"></i>
              {blog.createdAt
                ? new Date(blog.createdAt).toLocaleDateString("vi-VN", {
                    day: "2-digit",
                    month: "2-digit",
                    year: "numeric",
                  })
                : "-"}
            </div>

            <div
              className="text-secondary"
              style={{
                lineHeight: "1.8",
                fontSize: "1rem",
                textAlign: "justify",
              }}
              dangerouslySetInnerHTML={{
                __html: blog.content.replace(
                  /<img /g,
                  '<img style="display:block;margin:16px auto;max-width:100%;height:auto;border-radius:8px;" '
                ),
              }}
            />
          </Card.Body>
        </Card>

        <Card className="shadow-sm border-0 rounded-4">
          <Card.Body className="p-4">
            <h5 className="fw-bold text-dark mb-4">
              <i className="bi bi-chat-dots text-danger me-2"></i>Bình luận
            </h5>

            {(!blog.comments || blog.comments.length === 0) && (
              <p className="text-muted fst-italic">
                Chưa có bình luận nào. Hãy là người đầu tiên chia sẻ cảm nghĩ!
              </p>
            )}

            {blog.comments &&
              blog.comments.map((c) => {
                const isOwner = account && account.accountId === c.accountId;
                const isEditing = editingCommentId === c.commentId;

                const handleDelete = async () => {
                  const confirmed = await showConfirm(
                    "Bạn có chắc chắn muốn xóa bình luận này?"
                  );
                  if (!confirmed) return;

                  try {
                    await api.delete(
                      `/blogs/${blogId}/comments/${c.commentId}`
                    );
                    const res = await api.get(`/blogs/${blogId}`);
                    setBlog(res.data);
                    showSuccess("Đã xóa bình luận.");
                  } catch (e) {
                    console.error("Delete failed", e);
                    showError("Xóa bình luận thất bại!");
                  }
                };

                const handleUpdate = async () => {
                  if (!editingText.trim())
                    return showWarning("Nội dung không được trống!");
                  try {
                    await api.put(`/blogs/${blogId}/comments/${c.commentId}`, {
                      comment: editingText,
                    });
                    const res = await api.get(`/blogs/${blogId}`);
                    setBlog(res.data);
                    setEditingCommentId(null);
                  } catch (e) {
                    console.error("Update failed", e);
                  }
                };

                return (
                  <Card
                    key={c.commentId}
                    className="border-0 bg-white shadow-sm mb-3 rounded-3"
                  >
                    <Card.Body className="p-3">
                      {/* Avatar + Name */}
                      <div className="d-flex justify-content-between">
                        <div className="d-flex align-items-center mb-2">
                          <img
                            src="https://cdn-icons-png.flaticon.com/512/149/149071.png"
                            alt="avatar"
                            className="rounded-circle me-2"
                            width="36"
                            height="36"
                          />
                          <div>
                            <strong>{c.accountName}</strong>
                            <div className="text-muted small">
                              {new Date(c.createdAt).toLocaleString("vi-VN")}
                            </div>
                          </div>
                        </div>

                        {isOwner && !isEditing && (
                          <div className="position-relative">
                            <Button
                              variant="light"
                              size="sm"
                              className="border-0"
                              onClick={() =>
                                setMenuOpenId(
                                  menuOpenId === c.commentId
                                    ? null
                                    : c.commentId
                                )
                              }
                            >
                              ⋮
                            </Button>

                            {menuOpenId === c.commentId && (
                              <div
                                className="position-absolute bg-white shadow rounded p-2"
                                style={{
                                  right: 0,
                                  top: "100%",
                                  zIndex: 10,
                                  minWidth: "120px",
                                }}
                              >
                                <div
                                  className="dropdown-item text-primary"
                                  style={{ cursor: "pointer" }}
                                  onClick={() => {
                                    setEditingCommentId(c.commentId);
                                    setEditingText(c.comment);
                                    setMenuOpenId(null);
                                  }}
                                >
                                  Sửa
                                </div>
<div
  style={{
    height: "1px",
    backgroundColor: "#eee",
    margin: "6px 0",
    width: "100%"
  }}
></div>                                <div
                                  className="dropdown-item text-danger"
                                  style={{ cursor: "pointer" }}
                                  onClick={() => {
                                    setMenuOpenId(null);
                                    handleDelete();
                                  }}
                                >
                                  Xóa
                                </div>
                              </div>
                            )}
                          </div>
                        )}
                      </div>

                      {/* Content or Edit box */}
                      {!isEditing ? (
                        <p className="mb-0 text-secondary">{c.comment}</p>
                      ) : (
                        <div>
                          <Form.Control
                            as="textarea"
                            rows={3}
                            value={editingText}
                            onChange={(e) => setEditingText(e.target.value)}
                            className="mb-2"
                          />
                          <div className="d-flex justify-content-end gap-2">
                            <Button
                              variant="secondary"
                              size="sm"
                              onClick={() => setEditingCommentId(null)}
                            >
                              Hủy
                            </Button>
                            <Button
                              variant="primary"
                              size="sm"
                              onClick={handleUpdate}
                            >
                              Lưu
                            </Button>
                          </div>
                        </div>
                      )}
                    </Card.Body>
                  </Card>
                );
              })}

            <Form onSubmit={handleAddComment} className="mt-4">
              <Form.Group>
                <Form.Control
                  as="textarea"
                  rows={3}
                  placeholder="Viết bình luận của bạn..."
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  style={{
                    borderRadius: "12px",
                    border: "1px solid #ddd",
                    boxShadow: "0 1px 3px rgba(0,0,0,0.05)",
                  }}
                />
              </Form.Group>
              <div className="text-end mt-3">
                <Button
                  type="submit"
                  variant="danger"
                  className="px-4 rounded-pill fw-semibold"
                  disabled={addingComment}
                >
                  {addingComment ? (
                    <>
                      <Spinner animation="border" size="sm" className="me-2" />
                      Đang gửi...
                    </>
                  ) : (
                    <>
                      <i className="bi bi-send me-1"></i> Gửi bình luận
                    </>
                  )}
                </Button>
              </div>
            </Form>
          </Card.Body>
        </Card>
      </Container>
    </div>
  );
};
export default BlogDetailPage;
