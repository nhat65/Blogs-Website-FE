import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Link } from "react-router-dom";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { RouteBlogAdd, RouteBlogEdit } from "@/helpers/RouteName";
import { useFetch } from "@/hooks/useFetch";
import { getEvn } from "@/helpers/getEnv";
import { deleteData } from "@/helpers/handleDelete";
import { showToast } from "@/helpers/showToast";
import Loading from "@/components/Loading";
import { useState, useMemo } from "react";
import { FiEdit } from "react-icons/fi";
import { FaRegTrashAlt, FaRegPaperPlane, FaCheckCircle } from "react-icons/fa";
import moment from "moment";
import { useSelector } from "react-redux";
import { Badge } from "@/components/ui/badge";

const BlogDetails = () => {
  const user = useSelector((state) => state.user);
  const [refreshData, setRefreshData] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [statusFilter, setStatusFilter] = useState("all");
  const [isAppealDialogOpen, setIsAppealDialogOpen] = useState(false);
  const [selectedBlog, setSelectedBlog] = useState(null);
  const [appealReason, setAppealReason] = useState("");
  const [appealMessage, setAppealMessage] = useState("");

  const apiUrl =
    user?.user?.role === "admin"
      ? `${getEvn("VITE_API_BASE_URL")}/post/all`
      : `${getEvn("VITE_API_BASE_URL")}/post/user/`;

  const {
    data: blogData,
    loading,
    error,
  } = useFetch(
    apiUrl,
    {
      method: "GET",
      credentials: "include",
    },
    [refreshData]
  );

  const filteredData = useMemo(() => {
    if (!blogData?.data) return [];
    if (statusFilter === "all") return blogData.data;
    return blogData.data.filter((blog) => blog.status === statusFilter);
  }, [blogData, statusFilter]);

  const paginatedData = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return filteredData.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredData, currentPage, itemsPerPage]);

  const totalItems = filteredData.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage);

  const handleDelete = async (id) => {
    try {
      const confirmDelete = window.confirm(
        "Are you sure you want to delete this blog post?"
      );
      if (!confirmDelete) return;

      const response = await deleteData(
        `${getEvn("VITE_API_BASE_URL")}/post/${id}`
      );
      
      if (response) {
        setRefreshData(prev => !prev);
        showToast("success", "Blog post deleted successfully");
        if (paginatedData.length === 1 && currentPage > 1) {
          setCurrentPage(currentPage - 1);
        }
      }
    } catch (error) {
      showToast("error", "An error occurred while deleting");
    }
  };

  const handleOpenAppealDialog = (blog) => {
    setSelectedBlog(blog);
    setIsAppealDialogOpen(true);
  };

  const handleAppealSubmit = async () => {
    if (!selectedBlog || !appealReason) {
      showToast("error", "Please select a reason for the appeal");
      return;
    }

    try {
      const response = await fetch(
        `${getEvn("VITE_API_BASE_URL")}/appeal/post/`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({
            postId: selectedBlog.id,
            reason: appealReason,
            message: appealMessage,
          }),
        }
      );
      
      const result = await response.json();
      if (result.status) {
        setRefreshData(prev => !prev);
        showToast("success", "Appeal submitted successfully");
        setIsAppealDialogOpen(false);
        setAppealReason("");
        setAppealMessage("");
      } else {
        showToast("error", result.message || "Failed to submit appeal");
      }
    } catch (error) {
      showToast("error", "An error occurred while submitting appeal");
    }
  };

  const handleResolveAppeal = async (id) => {
    try {
      const confirmResolve = window.confirm(
        "Are you sure you want to resolve this appeal?"
      );
      if (!confirmResolve) return;

      const response = await fetch(
        `${getEvn("VITE_API_BASE_URL")}/post/resolve-appeal/${id}`,
        {
          method: "POST",
          credentials: "include",
        }
      );
      
      const result = await response.json();
      if (result.status) {
        setRefreshData(prev => !prev);
        showToast("success", "Appeal resolved successfully");
      }
    } catch (error) {
      showToast("error", "An error occurred while resolving appeal");
    }
  };

  const handleItemsPerPageChange = (value) => {
    setItemsPerPage(Number(value));
    setCurrentPage(1);
  };

  const handleStatusFilterChange = (value) => {
    setStatusFilter(value);
    setCurrentPage(1);
  };

  if (loading) return <Loading />;

  return (
    <div className="space-y-4">
      <Card className="shadow-sm">
        <CardHeader className="border-b">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <h2 className="text-xl font-semibold">Blog Management</h2>
            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium text-gray-600">Status</span>
                <Select
                  value={statusFilter}
                  onValueChange={handleStatusFilterChange}
                >
                  <SelectTrigger className="w-40">
                    <SelectValue placeholder="Filter by status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All</SelectItem>
                    <SelectItem value="posted">Posted</SelectItem>
                    <SelectItem value="hidden">Hidden</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium text-gray-600">Show</span>
                <Select
                  value={itemsPerPage.toString()}
                  onValueChange={handleItemsPerPageChange}
                >
                  <SelectTrigger className="w-20">
                    <SelectValue placeholder={itemsPerPage} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="5">5</SelectItem>
                    <SelectItem value="10">10</SelectItem>
                    <SelectItem value="20">20</SelectItem>
                    <SelectItem value="50">50</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button asChild>
                <Link to={RouteBlogAdd} className="flex items-center gap-2">
                  <span>Add New Blog</span>
                </Link>
              </Button>
            </div>
          </div>
        </CardHeader>
        
        <CardContent className="p-0">
          {error && (
            <div className="py-4 text-center text-red-500">
              {typeof error === "string" ? error : "Failed to load data"}
            </div>
          )}

          <Table>
            <TableHeader className="bg-gray-50">
              <TableRow>
                {user?.user?.role === "admin" && <TableHead>Author</TableHead>}
                <TableHead>Tag</TableHead>
                <TableHead>Title</TableHead>
                <TableHead>Slug</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Published At</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paginatedData.length > 0 ? (
                paginatedData.map((blog) => (
                  <TableRow key={blog.id}>
                    {user?.user?.role === "admin" && (
                      <TableCell>{blog?.full_name}</TableCell>
                    )}
                    <TableCell>
                      <Badge variant="outline">
                        {blog?.tag_name}
                      </Badge>
                    </TableCell>
                    <TableCell className="font-medium">
                      {blog?.title}
                    </TableCell>
                    <TableCell>
                      <code className="px-2 py-1 text-sm bg-gray-100 rounded">
                        {blog?.slug}
                      </code>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          blog?.status === "posted"
                            ? "default"
                            : blog?.status === "hidden"
                            ? "destructive"
                            : "secondary"
                        }
                        className="capitalize"
                      >
                        {blog?.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {moment(blog?.published_at).format("DD-MM-YYYY HH:mm")}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        {user?.user?.role === "admin" ? (
                          <>
                            {blog?.status === "hidden" && (
                              <Button
                                variant="outline"
                                size="icon"
                                onClick={() => handleResolveAppeal(blog.id)}
                              >
                                <FaCheckCircle className="w-4 h-4" />
                              </Button>
                            )}
                            <Button
                              variant="outline"
                              size="icon"
                              onClick={() => handleDelete(blog.id)}
                            >
                              <FaRegTrashAlt className="w-4 h-4" />
                            </Button>
                          </>
                        ) : (
                          <>
                            <Button asChild variant="outline" size="icon">
                              <Link to={RouteBlogEdit(blog.id)}>
                                <FiEdit className="w-4 h-4" />
                              </Link>
                            </Button>
                            <Button
                              variant="outline"
                              size="icon"
                              onClick={() => handleDelete(blog.id)}
                            >
                              <FaRegTrashAlt className="w-4 h-4" />
                            </Button>
                            {blog?.status === "hidden" && (
                              <Button
                                variant="outline"
                                size="icon"
                                onClick={() => handleOpenAppealDialog(blog)}
                              >
                                <FaRegPaperPlane className="w-4 h-4" />
                              </Button>
                            )}
                          </>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell
                    colSpan={user?.user?.role === "admin" ? 7 : 6}
                    className="h-24 text-center"
                  >
                    <div className="flex flex-col items-center justify-center py-8">
                      <p className="text-gray-500">No blog posts found</p>
                      <Button variant="link" asChild className="mt-2">
                        <Link to={RouteBlogAdd}>Add your first blog post</Link>
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>

          {/* Appeal Dialog */}
          <Dialog 
            open={isAppealDialogOpen} 
            onOpenChange={setIsAppealDialogOpen}
          >
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Submit Appeal</DialogTitle>
                <DialogDescription id="appeal-description">
                  Provide details for your appeal request
                </DialogDescription>
              </DialogHeader>
              
              <div className="grid gap-4 py-4">
                <div className="space-y-2">
                  <label htmlFor="blog-title" className="block text-sm font-medium">
                    Blog Title
                  </label>
                  <Input
                    id="blog-title"
                    value={selectedBlog?.title || ""}
                    readOnly
                  />
                </div>
                
                <div className="space-y-2">
                  <label htmlFor="appeal-reason" className="block text-sm font-medium">
                    Reason*
                  </label>
                  <Select
                    value={appealReason}
                    onValueChange={setAppealReason}
                    required
                  >
                    <SelectTrigger id="appeal-reason">
                      <SelectValue placeholder="Select a reason" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Content Misjudged">
                        Content Misjudged
                      </SelectItem>
                      <SelectItem value="Policy Violation">
                        Policy Violation
                      </SelectItem>
                      <SelectItem value="Other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="space-y-2">
                  <label htmlFor="appeal-message" className="block text-sm font-medium">
                    Additional Message
                  </label>
                  <Textarea
                    id="appeal-message"
                    value={appealMessage}
                    onChange={(e) => setAppealMessage(e.target.value)}
                    placeholder="Explain your appeal in detail"
                  />
                </div>
              </div>
              
              <DialogFooter>
                <Button
                  variant="outline"
                  onClick={() => setIsAppealDialogOpen(false)}
                >
                  Cancel
                </Button>
                <Button onClick={handleAppealSubmit}>
                  Submit Appeal
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex flex-col items-center justify-between gap-4 p-4 border-t sm:flex-row">
              <div className="text-sm text-gray-600">
                Showing {(currentPage - 1) * itemsPerPage + 1} to{" "}
                {Math.min(currentPage * itemsPerPage, totalItems)} of{" "}
                {totalItems} entries
              </div>
              <div className="flex items-center gap-1">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage(1)}
                >
                  «
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage(currentPage - 1)}
                >
                  ‹
                </Button>
                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                  let pageNum;
                  if (totalPages <= 5) {
                    pageNum = i + 1;
                  } else if (currentPage <= 3) {
                    pageNum = i + 1;
                  } else if (currentPage >= totalPages - 2) {
                    pageNum = totalPages - 4 + i;
                  } else {
                    pageNum = currentPage - 2 + i;
                  }
                  return (
                    <Button
                      key={pageNum}
                      variant={currentPage === pageNum ? "default" : "outline"}
                      size="sm"
                      onClick={() => setCurrentPage(pageNum)}
                    >
                      {pageNum}
                    </Button>
                  );
                })}
                <Button
                  variant="outline"
                  size="sm"
                  disabled={currentPage === totalPages}
                  onClick={() => setCurrentPage(currentPage + 1)}
                >
                  ›
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={currentPage === totalPages}
                  onClick={() => setCurrentPage(totalPages)}
                >
                  »
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default BlogDetails;