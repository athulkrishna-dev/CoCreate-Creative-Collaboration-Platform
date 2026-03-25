import React, { useEffect, useState } from "react";
import style from "./ManageReports.module.css";
import axios from "axios";

const ManageReports = () => {
  const [reports, setReports] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const [selectedReport, setSelectedReport] = useState(null);
  const [showModal, setShowModal] = useState(false);

  const fetchReports = async () => {
    try {
      const res = await axios.get("http://localhost:5000/admin/reports");
      setReports(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  const filteredReports = reports.filter((r) => {
    const matchesSearch =
      (r.creator_id?.creator_name || "")
        .toLowerCase()
        .includes(search.toLowerCase()) ||
      (r.collaborater_id?.collaborater_name || "")
        .toLowerCase()
        .includes(search.toLowerCase()) ||
      (r.complaint_title || "").toLowerCase().includes(search.toLowerCase());

    const matchesStatus =
      statusFilter === "" || r.complaint_status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const openModal = (report) => {
    setSelectedReport(report);
    setShowModal(true);
  };

  const closeModal = () => {
    setSelectedReport(null);
    setShowModal(false);
  };

  const resolveReport = async (id) => {
    if (!window.confirm("Mark this report as resolved?")) return;

    try {
      await axios.put(`http://localhost:5000/admin/report/resolve/${id}`);
      fetchReports();
    } catch (err) {
      console.error(err);
    }
  };

  const dismissReport = async (id) => {
    if (!window.confirm("Dismiss this report?")) return;

    try {
      await axios.put(`http://localhost:5000/admin/report/dismiss/${id}`);
      fetchReports();
    } catch (err) {
      console.error(err);
    }
  };
  const reportCounts = {};

  reports.forEach((r) => {
    const key = r.creator_id?._id || r.collaborater_id?._id;

    if (key) {
      reportCounts[key] = (reportCounts[key] || 0) + 1;
    }
  });

  return (
    <div className={style.reportWrap}>
      <div className={style.reportHeader}>
        <h2>REPORT CONTROL</h2>
        <p>Monitor and resolve platform complaints</p>
      </div>

      <div className={style.reportFilters}>
        <input
          type="text"
          placeholder="Search by user or title"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="">All Status</option>
          <option value="Pending">Pending</option>
          <option value="Resolved">Resolved</option>
          <option value="Dismissed">Dismissed</option>
        </select>
      </div>

      <div className={style.reportTableBox}>
        <table className={style.reportTable}>
          <thead>
            <tr>
              <th>#</th>
              <th>Reported User</th>
              <th>Reported By</th>

              <th>Title</th>
              <th>Date</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {filteredReports.map((report, index) => (
              <tr
                key={report._id}
                className={
                  reportCounts[
                    report.creator_id?._id || report.collaborater_id?._id
                  ] >= 3
                    ? style.dangerRow
                    : ""
                }
              >
                <td>{index + 1}</td>

                <td className={style.reportedUserCell}>
                  {report.creator_id?.creator_name ||
                    report.collaborater_id?.collaborater_name}

                  {reportCounts[
                    report.creator_id?._id || report.collaborater_id?._id
                  ] > 1 && (
                    <span className={style.reportBadge}>
                      {
                        reportCounts[
                          report.creator_id?._id || report.collaborater_id?._id
                        ]
                      }{" "}
                      reports
                    </span>
                  )}
                </td>
                <td>{report.reporter_name}</td>

                <td>{report.complaint_title}</td>

                <td>{new Date(report.createdAt).toLocaleDateString()}</td>

                <td
                  className={`${style.status} ${
                    report.complaint_status === "Resolved"
                      ? style.done
                      : report.complaint_status === "Dismissed"
                        ? style.cancel
                        : style.active
                  }`}
                >
                  {report.complaint_status}
                </td>

                <td>
                  <button
                    className={style.btnView}
                    onClick={() => openModal(report)}
                  >
                    View
                  </button>

                  <button
                    className={style.btnResolve}
                    onClick={() => resolveReport(report._id)}
                  >
                    Resolve
                  </button>

                  <button
                    className={style.btnDismiss}
                    onClick={() => dismissReport(report._id)}
                  >
                    Dismiss
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showModal && selectedReport && (
        <div className={style.modalOverlay}>
          <div className={style.modalBox}>
            <h3>Report Details</h3>

            <div className={style.modalContent}>
              <p>
                <strong>Title:</strong>
                {selectedReport.complaint_title}
              </p>

              <p>
                <strong>Message:</strong>
                {selectedReport.complaint_content}
              </p>
              {selectedReport.post_id?.image && (
                <div className={style.reportPreview}>
                  <img
                    src={`http://localhost:5000${selectedReport.post_id.image}`}
                    alt="reported artwork"
                    className={style.reportImage}
                  />
                </div>
              )}

              <p>
                <strong>Reported Item:</strong>
                {selectedReport.creator_id?.creator_name ||
                  selectedReport.collaborater_id?.collaborater_name ||
                  selectedReport.post_id?.title}
              </p>

              <p>
                <strong>Date:</strong>
                {new Date(selectedReport.createdAt).toLocaleString()}
              </p>
            </div>

            <button className={style.btnClose} onClick={closeModal}>
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageReports;
