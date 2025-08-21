import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { RouteAddUser } from "@/helpers/RouteName";
import React, { useState } from "react";
import { Link } from "react-router-dom";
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
import { FaRegTrashAlt, FaLock, FaUnlock } from "react-icons/fa";
import { deleteData } from "@/helpers/handleDelete";
import { showToast } from "@/helpers/showToast";
import usericon from "@/assets/images/user.png";
import moment from "moment";
import { Badge } from "@/components/ui/badge";

const User = () => {
  const [refreshData, setRefreshData] = useState(false);

  const { data, loading, error } = useFetch(
    `${getEvn("VITE_API_BASE_URL")}/user/`,
    {
      method: "get",
      credentials: "include",
    },
    [refreshData]
  );

  const handleDelete = async (id) => {
    const confirm = window.confirm("Are you sure you want to delete this user?");
    if (!confirm) return;
    
    try {
      const response = await deleteData(
        `${getEvn("VITE_API_BASE_URL")}/user/${id}`
      );
      if (response) {
        setRefreshData(!refreshData);
        showToast("success", "User deleted successfully");
      } else {
        showToast("error", "Failed to delete user");
      }
    } catch (error) {
      showToast("error", "An error occurred while deleting user");
    }
  };

  const handleLock = async (id) => {
    try {
      const response = await fetch(
        `${getEvn("VITE_API_BASE_URL")}/user/lock/${id}`,
        {
          method: "POST",
          credentials: "include",
        }
      );
      const result = await response.json();
      if (result.status) {
        setRefreshData(!refreshData);
        showToast("success", "User locked successfully");
      } else {
        showToast("error", result.message || "Failed to lock user");
      }
    } catch (error) {
      showToast("error", "An error occurred while locking user");
    }
  };

  const handleUnlock = async (id) => {
    try {
      const response = await fetch(
        `${getEvn("VITE_API_BASE_URL")}/user/unlock/${id}`,
        {
          method: "POST",
          credentials: "include",
        }
      );
      const result = await response.json();
      if (result.status) {
        setRefreshData(!refreshData);
        showToast("success", "User unlocked successfully");
      } else {
        showToast("error", result.message || "Failed to unlock user");
      }
    } catch (error) {
      showToast("error", "An error occurred while unlocking user");
    }
  };

  if (loading) return <Loading />;
  
  return (
    <div className="space-y-4">
      <Card className="shadow-sm">
        <CardHeader className="border-b">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">User Management</h2>
            <Button asChild>
              <Link to={RouteAddUser}>
                Create New Account
              </Link>
            </Button>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <Table className="min-w-full">
            <TableHeader className="bg-gray-50">
              <TableRow>
                <TableHead>Role</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Avatar</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Joined At</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data?.data?.length > 0 ? (
                data.data.map((user) => (
                  <TableRow key={user.id} className="hover:bg-gray-50">
                    <TableCell>
                      <Badge variant={user.role === "admin" ? "default" : "secondary"}>
                        {user.role}
                      </Badge>
                    </TableCell>
                    <TableCell>{user.full_name}</TableCell>
                    <TableCell>{user.email}</TableCell>
                    <TableCell>
                      <img
                        src={
                          user.avatar_url
                            ? `${getEvn("VITE_API_BASE_URL")}${user.avatar_url}`
                            : usericon
                        }
                        className="object-cover w-10 h-10 rounded-full"
                        alt="User avatar"
                      />
                    </TableCell>
                    <TableCell>
                      <Badge variant={user.status === "locked" ? "destructive" : "default"}>
                        {user.status || "active"}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {moment(user.joined_at).format("DD-MM-YYYY")}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button
                          onClick={() => handleDelete(user.id)}
                          variant="outline"
                          size="sm"
                          className="w-8 h-8 p-0 hover:bg-red-50 hover:text-red-600"
                        >
                          <FaRegTrashAlt className="w-4 h-4" />
                        </Button>
                        <Button
                          onClick={() =>
                            user.status === "locked"
                              ? handleUnlock(user.id)
                              : handleLock(user.id)
                          }
                          variant="outline"
                          size="sm"
                          className="w-8 h-8 p-0 hover:bg-yellow-50 hover:text-yellow-600"
                        >
                          {user.status === "locked" ? (
                            <FaUnlock className="w-4 h-4" />
                          ) : (
                            <FaLock className="w-4 h-4" />
                          )}
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={7} className="h-24 text-center">
                    <div className="flex flex-col items-center justify-center py-8">
                      <p className="text-gray-500">No users found</p>
                      <Button variant="link" asChild className="mt-2">
                        <Link to={RouteAddUser}>
                          Create your first user
                        </Link>
                      </Button>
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

export default User;