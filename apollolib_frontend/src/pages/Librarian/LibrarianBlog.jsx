import { useState, useEffect, useContext } from "react";
import { useNavigate } from "react-router-dom";
import {
  showSuccess,
  showError,
  showWarning,
  showConfirm,
} from "../../components/Alert";
import { CKEditor } from "@ckeditor/ckeditor5-react";
import ClassicEditor from "@ckeditor/ckeditor5-build-classic";
import { AuthContext } from "../../api/AuthProvider";
import api from "../../api/axios";
import { API_BASE_URL } from "../../config/endpoints";

function stripHtml(html) {
  const tmp = document.createElement("div");
  tmp.innerHTML = html;
  return tmp.textContent || tmp.innerText || "";
}

function LibrarianBlog() {
  const [blogs, setBlogs] = useState([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const navigate = useNavigate();
  const [showUpdateModal, setShowUpdateModal] = useState(false);
  const [updateBlog, setUpdateBlog] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [newBlog, setNewBlog] = useState({
    title: "",
    content: "",
  });
  const { account, loadingAccount } = useContext(AuthContext);

  useEffect(() => {
    if (loadingAccount) return;

    if (!account || account.role.roleName !== "librarian") {
      showError("Bạn không có quyền truy cập trang này!");
      navigate("/");
    }
  }, [account, loadingAccount, navigate]);
  useEffect(() => {
    if (account && account.role.roleName === "librarian") {
      api
        .get("/blogs", {
          headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
        })
        .then((res) => setBlogs(res.data))
        .catch((err) => console.error(err));
    }
  }, [account]);
  const handleDeleteBlog = async (id) => {
    const confirmed = await showConfirm(
      "Xác nhận xóa",
      "Bạn có chắc chắn muốn xóa blog này?"
    );
    if (!confirmed) return;

    try {
      await api.delete(`/blogs/${id}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });
      setBlogs((prev) => prev.filter((b) => b.blogId !== id));
      showSuccess("Đã xóa blog thành công!");
    } catch (error) {
      console.error(error);
      showError("Lỗi khi xóa blog!");
    }
  };

  const handleAddBlog = async () => {
    if (!newBlog.title || !newBlog.content) {
      showWarning("Vui lòng nhập đầy đủ thông tin!");
      return;
    }

    try {
      const payload = {
        title: newBlog.title,
        content: newBlog.content,
        authorId: account.accountId,
      };

      const res = await api.post("/blogs", payload, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });

      setBlogs((prev) => [...prev, res.data]);
      setShowAddModal(false);
      setNewBlog({ title: "", content: "" });
      showSuccess("Thêm blog thành công!");
    } catch (error) {
      console.error(error);
      showError("Lỗi khi thêm blog!");
    }
  };

  const handleUpdateBlog = async () => {
    if (!updateBlog || !updateBlog.title || !updateBlog.content) {
      showWarning("Vui lòng nhập đầy đủ thông tin!");
      return;
    }

    try {
      const payload = {
        title: updateBlog.title,
        content: updateBlog.content,
      };

      const res = await api.put(`blogs/${updateBlog.blogId}`, payload, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });

      setBlogs((prev) =>
        prev.map((b) => (b.blogId === updateBlog.blogId ? res.data : b))
      );
      setShowUpdateModal(false);
      setUpdateBlog(null);
      showSuccess("Cập nhật blog thành công!");
    } catch (error) {
      console.error("Lỗi khi cập nhật:", error);
      showError("Lỗi khi cập nhật blog!");
    }
  };
  const filteredBlogs = blogs.filter((blog) =>
    blog.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="container-fluid py-4" style={{ marginTop: "60px" }}>
      {/* TITLE + SEARCH */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="fw-bold text-primary m-0">Bài viết</h2>

        <div className="input-group" style={{ width: "320px" }}>
          <span className="input-group-text bg-white">
            <i className="bi bi-search"></i>
          </span>
          <input
            type="text"
            className="form-control"
            placeholder="Tìm kiếm theo tiêu đề..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {/* BUTTON ADD */}
      <div className="mb-3">
        <button
          className="btn btn-primary"
          onClick={() => setShowAddModal(true)}
        >
          <i className="bi bi-plus-circle me-2"></i> Thêm bài viết
        </button>
      </div>

      {/* TABLE */}
      {blogs.length === 0 ? (
        <p className="text-muted fst-italic">Chưa có bài viết nào.</p>
      ) : (
        <div className="table-responsive">
          <table className="table table-hover align-middle">
            <thead className="table-primary">
              <tr>
                <th>Tiêu đề</th>
                <th>Nội dung</th>
                <th>Tác giả</th>
                <th>Ngày tạo</th>
                <th>Ngày cập nhật</th>
                <th className="text-center">Hành động</th>
              </tr>
            </thead>

            <tbody>
              {blogs
                .filter((blog) =>
                  blog.title.toLowerCase().includes(searchTerm.toLowerCase())
                )
                .map((blog) => (
                  <tr key={blog.blogId}>
                    <td className="fw-semibold">{blog.title}</td>

                    <td style={{ maxWidth: "320px" }}>
                      <div
                        className="text-truncate"
                        style={{ maxWidth: "300px" }}
                      >
                        {stripHtml(blog.content).substring(0, 100) + "..."}
                      </div>
                    </td>

                    <td>{blog.authorName || "Không xác định"}</td>
                    <td>{new Date(blog.createdAt).toLocaleString()}</td>
                    <td>{new Date(blog.updatedAt).toLocaleString()}</td>

                    <td className="text-center">
                      <div className="d-flex justify-content-center gap-2">
                        <button
                          className="btn btn-warning btn-sm"
                          onClick={() => {
                            setUpdateBlog(blog);
                            setShowUpdateModal(true);
                          }}
                        >
                          <i className="bi bi-pencil-square"></i>
                        </button>

                        <button
                          className="btn btn-danger btn-sm"
                          onClick={() => handleDeleteBlog(blog.blogId)}
                        >
                          <i className="bi bi-trash"></i>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      )}

      {/* MODAL: ADD BLOG */}
      {showAddModal && (
        <div className="modal fade show d-block" tabIndex="-1">
          <div className="modal-dialog modal-lg">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title"> Thêm Blog mới</h5>
                <button
                  className="btn-close"
                  onClick={() => setShowAddModal(false)}
                />
              </div>

              <div className="modal-body">
                <label className="form-label">Tiêu đề</label>
                <input
                  type="text"
                  className="form-control mb-3"
                  placeholder="Tiêu đề"
                  value={newBlog.title}
                  onChange={(e) =>
                    setNewBlog({ ...newBlog, title: e.target.value })
                  }
                />

                <label className="form-label">Nội dung (ảnh &lt; 1MB):</label>
                <CKEditor
                  editor={ClassicEditor}
                  data={newBlog.content}
                  onChange={(event, editor) => {
                    const data = editor.getData();
                    setNewBlog({ ...newBlog, content: data });
                  }}
                  config={{
                    ckfinder: {
                      uploadUrl: `${API_BASE_URL}/blogs/upload`,
                      headers: {
                        Authorization: `Bearer ${localStorage.getItem(
                          "token"
                        )}`,
                      },
                    },
                  }}
                />
              </div>

              <div className="modal-footer">
                <button
                  className="btn btn-secondary"
                  onClick={() => setShowAddModal(false)}
                >
                  Hủy
                </button>
                <button className="btn btn-primary" onClick={handleAddBlog}>
                  Lưu
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: UPDATE BLOG */}
      {showUpdateModal && updateBlog && (
        <div className="modal fade show d-block" tabIndex="-1">
          <div className="modal-dialog modal-lg">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Cập nhật Blog</h5>
                <button
                  className="btn-close"
                  onClick={() => setShowUpdateModal(false)}
                />
              </div>

              <div className="modal-body">
                <label className="form-label">Tiêu đề</label>
                <input
                  type="text"
                  className="form-control mb-3"
                  value={updateBlog.title}
                  onChange={(e) =>
                    setUpdateBlog({ ...updateBlog, title: e.target.value })
                  }
                />

                <label className="form-label">Nội dung</label>
                <CKEditor
                  editor={ClassicEditor}
                  data={updateBlog.content}
                  onChange={(event, editor) => {
                    const data = editor.getData();
                    setUpdateBlog({ ...updateBlog, content: data });
                  }}
                  config={{
                    ckfinder: {
                      uploadUrl: `${API_BASE_URL}/blogs/upload`,
                      headers: {
                        Authorization: `Bearer ${localStorage.getItem(
                          "token"
                        )}`,
                      },
                    },
                  }}
                />
              </div>

              <div className="modal-footer">
                <button
                  className="btn btn-secondary"
                  onClick={() => setShowUpdateModal(false)}
                >
                  Hủy
                </button>
                <button className="btn btn-primary" onClick={handleUpdateBlog}>
                  Lưu
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default LibrarianBlog;
