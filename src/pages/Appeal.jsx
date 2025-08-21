import React, { useState } from 'react';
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

const Appeal = () => {
  const user = useSelector((state) => state.user);
  const [refreshData, setRefreshData] = useState(false);
  const [statusFilter, setStatusFilter] = useState(null); // null for "All"

  const apiUrl =
    user?.user?.role === "admin"
      ? `${getEvn("VITE_API_BASE_URL")}/appeal/`
      : `${getEvn("VITE_API_BASE_URL")}/appeal/me/`;

  const { data, loading, error } = useFetch(
    apiUrl,
    {
      method: "get",
      credentials: "include",
    },
    [refreshData]
  );

  const handleResolve = async (id, email, postTitle) => {
    const confirm = window.confirm("Are you sure you want to resolve this appeal?");
    if (!confirm) return;

    try {
      const response = await fetch(
        `${getEvn("VITE_API_BASE_URL")}/appeal/resolve/${id}`,
        {
          method: "POST",
          credentials: "include",
        }
      );
      const result = await response.json();
      if (result.status) {
        setRefreshData(!refreshData);
        showToast("success", "Appeal resolved successfully");
      } else {
        showToast("error", result.message || "Failed to resolve appeal");
      }
    } catch (error) {
      showToast("error", "An error occurred while resolving appeal");
    }
  };

  const handleDismiss = async (id, email, postTitle) => {
    const confirm = window.confirm("Are you sure you want to dismiss this appeal?");
    if (!confirm) return;

    try {
      const response = await fetch(
        `${getEvn("VITE_API_BASE_URL")}/appeal/reject/${id}`,
        {
          method: "POST",
          credentials: "include",
        }
      );
      const result = await response.json();
      if (result.status) {
        setRefreshData(!refreshData);
        showToast("success", "Appeal rejected successfully");
      } else {
        showToast("error", result.message || "Failed to dismiss appeal");
      }
    } catch (error) {
      showToast("error", "An error occurred while dismissing appeal");
    }
  };

  // Map reason values to human-readable labels
  const reasonLabels = {
    "Content Misjudged": "Content Misjudged",
    "Policy Violation": "Policy Violation",
    "Other": "Other",
  };

  // Status filter options
  const statusOptions = [
    { value: "pending", label: "Pending" },
    { value: "resolved", label: "Resolved" },
    { value: "rejected", label: "Rejected" },
  ];

  // Filter appeals based on selected status
  const filteredData = data?.data?.filter((appeal) =>
    statusFilter ? appeal.status?.toLowerCase() === statusFilter.value : true
  ) || [];

  if (loading) return <Loading />;

  return (
    <div className="space-y-4">
      <Card className="shadow-sm">
        <CardHeader className="border-b">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">Appeal Management</h2>
            <div className="w-64">
              <Select
                options={statusOptions}
                value={statusFilter}
                onChange={setStatusFilter}
                placeholder="Filter by status"
                classNamePrefix="react-select"
                isClearable
                aria-label="Filter appeals by status"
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
                {user?.user?.role === "admin" && <TableHead>Type</TableHead>}
                <TableHead>Reason</TableHead>
                <TableHead>Message</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Appealed At</TableHead>
                {user?.user?.role === "admin" && <TableHead className="text-right">Actions</TableHead>}
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredData.length > 0 ? (
                filteredData.map((appeal) => (
                  <TableRow key={appeal.id} className="hover:bg-gray-50">
                    <TableCell>
                      <Link
                        to={RouteBlogDetails(appeal.tag_slug, appeal.post_slug)}
                        className="text-blue-500 hover:underline"
                      >
                        {appeal.post_title}
                      </Link>
                    </TableCell>
                    {user?.user?.role === "admin" && (
                      <TableCell>{appeal.type}</TableCell>
                    )}
                    <TableCell>{reasonLabels[appeal.reason] || appeal.reason}</TableCell>
                    <TableCell>{appeal.message || "-"}</TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          appeal.status === "resolved"
                            ? "default"
                            : appeal.status === "rejected"
                            ? "secondary"
                            : "destructive"
                        }
                      >
                        {appeal.status || "pending"}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {moment(appeal.created_at).format("DD-MM-YYYY HH:mm")}
                    </TableCell>
                    {user?.user?.role === "admin" && (
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          {(appeal.status?.toLowerCase() === "pending" || !appeal.status) && (
                            <>
                              <Button
                                onClick={() => handleResolve(appeal.id, appeal.email, appeal.post_title)}
                                variant="outline"
                                size="sm"
                                className="w-8 h-8 p-0 hover:bg-green-50 hover:text-green-600"
                                aria-label="Resolve appeal"
                              >
                                <FaCheck className="w-4 h-4" />
                              </Button>
                              <Button
                                onClick={() => handleDismiss(appeal.id, appeal.email, appeal.post_title)}
                                variant="outline"
                                size="sm"
                                className="w-8 h-8 p-0 hover:bg-red-50 hover:text-red-600"
                                aria-label="Dismiss appeal"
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
                  <TableCell colSpan={user?.user?.role === "admin" ? 7 : 5} className="h-24 text-center">
                    <div className="flex flex-col items-center justify-center py-8">
                      <p className="text-gray-500">No appeals found</p>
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

export default Appeal;