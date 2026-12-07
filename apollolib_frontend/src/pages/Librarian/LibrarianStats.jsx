// src/pages/Librarian/LibrarianStats.jsx

import React, { useEffect, useState } from "react";
import api from "../../api/axios";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
} from "recharts";

import "../../styles/LibrarianStats.css";

const COLORS = [
  "#0088FE",
  "#00C49F",
  "#FFBB28",
  "#FF8042",
  "#845EC2",
  "#D65DB1",
];

// convert Map → Array
const normalizeOrderStatusStats = (map) =>
  map ? Object.entries(map).map(([status, count]) => ({ status, count })) : [];

// custom label cho X axis
const BookNameTick = ({ x, y, payload }) => {
  return (
    <g transform={`translate(${x},${y})`}>
      <text
        x={0}
        y={0}
        dy={16}
        textAnchor="end"
        fill="#6b7280"
        fontSize={12}
        transform="rotate(-45)"
      >
        {payload.value}
      </text>
    </g>
  );
};

const CustomTooltipBorrow = ({ active, payload, label }) =>
  !active || !payload ? null : (
    <div className="custom-tooltip">
      <p className="tooltip-title">{label}</p>
      <p className="tooltip-value">Số lần mượn: {payload[0].value}</p>
    </div>
  );

export default function LibrarianStats() {
  const [stats, setStats] = useState(null);
  const [rangeType, setRangeType] = useState("LAST_7_DAYS");

  const [revenueStats, setRevenueStats] = useState(null);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());

  const [error, setError] = useState("");

  useEffect(() => {
    loadStats();
  }, [rangeType]);

  useEffect(() => {
    loadRevenue();
  }, [selectedYear]);

  const loadStats = async () => {
    try {
      setError("");
      const res = await api.get("/librarian/stats", {
        params: { range: rangeType },
      });
      setStats(res.data);
    } catch (e) {
      setError("Không tải được dữ liệu thống kê.");
    }
  };

  const loadRevenue = async () => {
    try {
      const res = await api.get(`/librarian/stats/revenue`, {
        params: { year: selectedYear },
      });
      setRevenueStats(res.data);
    } catch (e) {
      console.error("Failed to load revenue stats", e);
    }
  };

  if (!stats && !error) return <p className="loading">Đang tải...</p>;

  return (
    <div className="stats-layout">
      {/* HEADER */}
      <div className="stats-header">
        <h2> Thống Kê Mượn Sách</h2>
        <select
          className="stats-filter"
          value={rangeType}
          onChange={(e) => setRangeType(e.target.value)}
        >
          <option value="LAST_7_DAYS">7 ngày qua</option>
          <option value="LAST_30_DAYS">30 ngày qua</option>
          <option value="CURRENT_MONTH">Tháng này</option>
          <option value="CURRENT_YEAR">Năm nay</option>
        </select>
      </div>

      {stats && (
        <>
          {/* ========================== ROW 1 ========================== */}
          <div className="stats-cards-row">
            {/* CARD 1 — Trạng thái đơn */}
            <div className="stats-card">
              <h4 className="stats-card-title">Trạng Thái Đơn Hàng</h4>

              <ResponsiveContainer width="100%" height={380}>
                <PieChart>
                  <Pie
                    data={normalizeOrderStatusStats(stats.orderStatusStats)}
                    dataKey="count"
                    nameKey="status"
                    outerRadius={110}
                    label={(entry) => `${entry.status} (${entry.count})`}
                  >
                    {(stats.orderStatusStats &&
                      Object.keys(stats.orderStatusStats).map((_, i) => (
                        <Cell key={i} fill={COLORS[i % COLORS.length]} />
                      ))) ||
                      []}
                  </Pie>

                  <Tooltip
                    formatter={(value) => [`${value} đơn`, "Số lượng"]}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>

            {/* CARD 2 — Độc giả mượn nhiều nhất (được đưa từ Row 3 lên Row 1) */}
            <div className="stats-card">
              <h4 className="stats-card-title">Độc Giả Mượn Nhiều Nhất</h4>
              <h3 className="card-highlight">
                {stats.topReaders?.length
                  ? stats.topReaders[0].fullName +
                    " (" +
                    stats.topReaders[0].totalBorrowedBooks +
                    " quyển)"
                  : "Chưa có dữ liệu"}
              </h3>

              <ResponsiveContainer width="100%" height={380}>
                <PieChart>
                  <Pie
                    data={stats.topReaders || []}
                    dataKey="totalBorrowedBooks"
                    nameKey="fullName"
                    outerRadius={100}
                    label={(e) =>
                      `${e.fullName?.slice(0, 14)} (${e.totalBorrowedBooks})`
                    }
                  >
                    {(stats.topReaders || []).map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value) => [`${value} quyển sách`, "Tổng sách"]}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* ========================== ROW 2 ========================== */}
          <div className="charts-row">
            {/* Top borrowed */}
            <div className="chart-card">
              <h4>Sách Mượn Nhiều Nhất</h4>
              <ResponsiveContainer width="100%" height={380}>
                <BarChart data={stats.topBorrowedBooks || []}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis
                    dataKey="bookName"
                    interval={0}
                    tick={<BookNameTick />}
                  />
                  <YAxis />
                  <Tooltip content={<CustomTooltipBorrow />} />
                  <Bar dataKey="borrowCount" fill="#2563eb" />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Least borrowed */}
            <div className="chart-card">
              <h4>Sách Ít Được Mượn</h4>
              <ResponsiveContainer width="100%" height={380}>
                <BarChart data={stats.leastBorrowedBooks || []}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis
                    dataKey="bookName"
                    interval={0}
                    tick={<BookNameTick />}
                  />
                  <YAxis />
                  <Tooltip content={<CustomTooltipBorrow />} />
                  <Bar dataKey="borrowCount" fill="#FF8042" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* ========================== ROW 3 — Doanh thu ========================== */}
          <div className="chart-card full">
            <div className="revenue-header">
              <h4>📈 Doanh Thu Theo Tháng</h4>

              <select
                className="year-filter"
                value={selectedYear}
                onChange={(e) => setSelectedYear(Number(e.target.value))}
              >
                {Array.from({ length: 5 }).map((_, idx) => {
                  const y = new Date().getFullYear() - idx;
                  return (
                    <option key={y} value={y}>
                      {y}
                    </option>
                  );
                })}
              </select>
            </div>

            {revenueStats && (
              <ResponsiveContainer width="100%" height={330}>
                <LineChart data={revenueStats.months}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip formatter={(v) => [`${v.toLocaleString()}₫`]} />
                  <Line
                    type="monotone"
                    dataKey="totalRevenue"
                    stroke="#2563eb"
                    strokeWidth={3}
                    dot={{ r: 4 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            )}
          </div>
        </>
      )}
    </div>
  );
}
