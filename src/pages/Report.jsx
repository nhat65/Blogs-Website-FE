import React, { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useFetch } from "@/hooks/useFetch";
import { getEvn } from "@/helpers/getEnv";
import Loading from "@/components/Loading";
import { FaCheck, FaTimes } from "react-icons/fa";
import { showToast } from "@/helpers/showToast";
import moment from "moment";
import { Badge } from "@/components/ui/badge";
import { Link } from "react-router-dom";
import { RouteBlogDetails } from "@/helpers/RouteName";
import Select from "react-select";
import { useSelector } from "react-redux";

const Report = () => {
  const user = useSelector((state) => state.user);
  const [refreshData, setRefreshData] = useState(false);
  const [statusFilter, setStatusFilter] = useState(null); // null for "All"

  const apiUrl =
    user?.user?.role === "admin"
      ? `${getEvn("VITE_API_BASE_URL")}/report/`
      : `${getEvn("VITE_API_BASE_URL")}/report/user/`;

  const { data, loading, error } = useFetch(
    apiUrl,
    {
      method: "get",
      credentials: "include",
    },
    [refreshData]
  );

  const handleResolve = async (id) => {
    const confirm = window.confirm("Are you sure you want to resolve this report?");
    if (!confirm) return;

    try {
      const response = await fetch(
        `${getEvn("VITE_API_BASE_URL")}/report/resolve/${id}`,
        {
          method: "POST",
          credentials: "include",
        }
      );
      const result = await response.json();
      if (result.status) {
        setRefreshData(!refreshData);
        showToast("success", "Report resolved successfully");
      } else {
        showToast("error", result.message || "Failed to resolve report");
      }
    } catch (error) {
      showToast("error", "An error occurred while resolving report");
    }
  };

  const handleDismiss = async (id) => {
    const confirm = window.confirm("Are you sure you want to dismiss this report?");
    if (!confirm) return;

    try {
      const response = await fetch(
        `${getEvn("VITE_API_BASE_URL")}/report/dismiss/${id}`,
        {
          method: "POST",
          credentials: "include",
        }
      );
      const result = await response.json();
      if (result.status) {
        setRefreshData(!refreshData);
        showToast("success", "Report dismissed successfully");
      } else {
        showToast("error", result.message || "Failed to dismiss report");
      }
    } catch (error) {
      showToast("error", "An error occurred while dismissing report");
    }
  };

  // Map reason values to human-readable labels
  const reasonLabels = {
    inappropriate: "Inappropriate Content",
    spam: "Spam or Misleading",
    harassment: "Harassment or Bullying",
    hate_speech: "Hate Speech",
    copyright: "Copyright Violation",
    other: "Other",
  };

  // Status filter options
  const statusOptions = [
    { value: "pending", label: "Pending" },
    { value: "resolved", label: "Resolved" },
    { value: "dismissed", label: "Dismissed" },
  ];

  // Filter reports based on selected status
  const filteredData = data?.data?.filter((report) =>
    statusFilter ? report.status?.toLowerCase() === statusFilter.value : true
  ) || [];

  if (loading) return <Loading />;

  return (
    <div className="space-y-4">
      <Card className="shadow-sm">
        <CardHeader className="border-b">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">Report Management</h2>
            <div className="w-64">
              <Select
                options={statusOptions}
                value={statusFilter}
                onChange={setStatusFilter}
                placeholder="Filter by status"
                classNamePrefix="react-select"
                isClearable
                aria-label="Filter reports by status"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {error && (
            <p className="py-4 text-center text-red-500">{error}</p>
          )}
          <Table className="min-w-full">
            <TableHeader className="bg-gray-50">
              <TableRow>
                <TableHead>Blog</TableHead>
                {user?.user?.role === "admin" && <TableHead>Reporter</TableHead>}
                <TableHead>Reason</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Reported At</TableHead>
                {user?.user?.role === "admin" && <TableHead className="text-right">Actions</TableHead>}
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredData.length > 0 ? (
                filteredData.map((report) => (
                  <TableRow key={report.id} className="hover:bg-gray-50">
                    <TableCell>
                      <Link
                        to={RouteBlogDetails(report.tag_slug, report.post_slug)}
                        className="text-blue-500 hover:underline"
                      >
                        {report.post_title}
                      </Link>
                    </TableCell>
                    {user?.user?.role === "admin" && (
                      <TableCell>{report.user_full_name}</TableCell>
                    )}
                    <TableCell>{reasonLabels[report.content] || report.content}</TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          report.status === "resolved"
                            ? "default"
                            : report.status === "dismissed"
                            ? "secondary"
                            : "destructive"
                        }
                      >
                        {report.status || "pending"}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {moment(report.reported_at).format("DD-MM-YYYY HH:mm")}
                    </TableCell>
                    {user?.user?.role === "admin" && (
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          {(report.status?.toLowerCase() === "pending" || !report.status) && (
                            <>
                              <Button
                                onClick={() => handleResolve(report.id)}
                                variant="outline"
                                size="sm"
                                className="w-8 h-8 p-0 hover:bg-green-50 hover:text-green-600"
                                aria-label="Resolve report"
                              >
                                <FaCheck className="w-4 h-4" />
                              </Button>
                              <Button
                                onClick={() => handleDismiss(report.id)}
                                variant="outline"
                                size="sm"
                                className="w-8 h-8 p-0 hover:bg-red-50 hover:text-red-600"
                                aria-label="Dismiss report"
                              >
                                <FaTimes className="w-4 h-4" />
                              </Button>
                            </>
                          )}
                        </div>
                      </TableCell>
                    )}
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={user?.user?.role === "admin" ? 6 : 4} className="h-24 text-center">
                    <div className="flex flex-col items-center justify-center py-8">
                      <p className="text-gray-500">No reports found</p>
                    </div>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
};

export default Report;