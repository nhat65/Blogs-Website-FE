import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import React, { useState, useMemo } from 'react'
import { Link } from 'react-router-dom'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { useFetch } from '@/hooks/useFetch'
import { getEvn } from '@/helpers/getEnv'
import Loading from '@/components/Loading'
import { FaRegTrashAlt } from "react-icons/fa";
import { deleteData } from '@/helpers/handleDelete'
import { showToast } from '@/helpers/showToast'
import { Badge } from "@/components/ui/badge"
import { RouteBlogDetails } from '@/helpers/RouteName'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

const Comments = () => {
  const [refreshData, setRefreshData] = useState(false)
  const [currentPage, setCurrentPage] = useState(1)
  const [itemsPerPage, setItemsPerPage] = useState(10)

  const { data, loading, error } = useFetch(
    `${getEvn('VITE_API_BASE_URL')}/comment/me`, 
    {
      method: 'get',
      credentials: 'include'
    }, 
    [refreshData]
  )

  // Pagination logic
  const paginatedData = useMemo(() => {
    if (!data?.data) return []
    const startIndex = (currentPage - 1) * itemsPerPage
    const endIndex = startIndex + itemsPerPage
    return data.data.slice(startIndex, endIndex)
  }, [data, currentPage, itemsPerPage])

  const totalItems = data?.data?.length || 0
  const totalPages = Math.ceil(totalItems / itemsPerPage)

  const handleDelete = async (id) => {
    
    try {
      const response = await deleteData(`${getEvn('VITE_API_BASE_URL')}/comment/${id}`)
      if (response) {
        setRefreshData(!refreshData)
        showToast('success', 'Comment deleted successfully')
        // Reset to previous page if last item on current page is deleted
        if (paginatedData.length === 1 && currentPage > 1) {
          setCurrentPage(currentPage - 1)
        }
      } else {
        showToast('error', 'Failed to delete comment')
      }
    } catch (error) {
      showToast('error', 'An error occurred while deleting')
    }
  }

  const handleItemsPerPageChange = (value) => {
    setItemsPerPage(Number(value))
    setCurrentPage(1) // Reset to first page when changing items per page
  }

  if (loading) return <Loading />

  return (
    <div className="space-y-4">
      <Card className="shadow-sm">
        <CardHeader className="border-b">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <h2 className="text-xl font-semibold">My Comments</h2>
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-600">Show</span>
              <Select 
                value={itemsPerPage.toString()}
                onValueChange={handleItemsPerPageChange}
              >
                <SelectTrigger className="w-20">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="5">5</SelectItem>
                  <SelectItem value="10">10</SelectItem>
                  <SelectItem value="20">20</SelectItem>
                  <SelectItem value="50">50</SelectItem>
                </SelectContent>
              </Select>
              <span className="text-sm text-gray-600">entries</span>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <Table className="min-w-full">
            <TableHeader className="bg-gray-50">
              <TableRow>
                <TableHead>Blog</TableHead>
                <TableHead>Comment</TableHead>
                <TableHead>Type</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paginatedData.length > 0 ? (
                paginatedData.map(comment => (
                  <TableRow key={comment.id} className="hover:bg-gray-50">
                    <TableCell>
                      <Link 
                       to={RouteBlogDetails(comment.tag_slug, comment.post_slug)}
                        className="text-blue-500 hover:underline"
                      >
                        {comment?.post_title}
                      </Link>
                    </TableCell>
                    <TableCell>{comment?.content}</TableCell>
                    <TableCell>
                      <Badge variant={comment.parent_id ? "secondary" : "default"}>
                        {comment.parent_id ? "Reply" : "Main Comment"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button 
                        onClick={() => handleDelete(comment.id)} 
                        variant="outline" 
                        size="sm"
                        className="w-8 h-8 p-0 hover:bg-red-50 hover:text-red-600"
                      >
                        <FaRegTrashAlt className="w-4 h-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={4} className="h-24 text-center">
                    <div className="flex flex-col items-center justify-center py-8">
                      <p className="text-gray-500">No comments found</p>
                    </div>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex flex-col items-center justify-between gap-4 p-4 border-t sm:flex-row">
              <div className="text-sm text-gray-600">
                Showing {(currentPage - 1) * itemsPerPage + 1} to{' '}
                {Math.min(currentPage * itemsPerPage, totalItems)} of {totalItems} entries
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
                  let pageNum
                  if (totalPages <= 5) {
                    pageNum = i + 1
                  } else if (currentPage <= 3) {
                    pageNum = i + 1
                  } else if (currentPage >= totalPages - 2) {
                    pageNum = totalPages - 4 + i
                  } else {
                    pageNum = currentPage - 2 + i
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
                  )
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
  )
}

export default Comments