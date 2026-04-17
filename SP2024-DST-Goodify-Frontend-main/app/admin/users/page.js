"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import Header from "@/app/components/header";
import { fetchAllUsers } from "@/app/slices/adminSlice";

// Mock data for users (50 users)
const mockUsers = Array.from({ length: 50 }, (_, index) => ({
  id: index + 1,
  userId: `user${(index + 1).toString().padStart(3, "0")}`,
  email: `user${index + 1}@example.com`,
  isActive: Math.random() > 0.5, // Randomly set active/inactive for demo
}));

export default function AdminDashboard() {
  const dispatch = useDispatch();
  const router = useRouter();
  const { accessToken } = useSelector((state) => state.auth);
  const {
    users,
    total,
    status: fetchStatus,
  } = useSelector((state) => state.admin);

  // State for user data and pagination
  //const [users, setUsers] = useState(mockUsers); // Use mock data
  const [totalUsers, setTotalUsers] = useState(0);
  const [activeUsers, setActiveUsers] = useState(0);
  const [inactiveUsers, setInactiveUsers] = useState(0);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All Status");
  const [currentPage, setCurrentPage] = useState(1);
  const usersPerPage = 10;

  useEffect(() => {
    dispatch(
      fetchAllUsers({
        page: currentPage,
        limit: usersPerPage,
        search: searchTerm,
        status: statusFilter !== "All Status" ? statusFilter : "",
      })
    );
  }, [dispatch, currentPage, searchTerm, statusFilter]);

  // Calculate statistics based on mock data
  useEffect(() => {
    setTotalUsers(users.length);
    setActiveUsers(users.filter((user) => user.isActive).length);
    setInactiveUsers(users.filter((user) => !user.isActive).length);
  }, [users]);

  // Filter users based on search term and status
  const filteredUsers = users.filter((user) => {
    const matchesSearch = user.email
      .toLowerCase()
      .includes(searchTerm.toLowerCase());
    const matchesStatus =
      statusFilter === "All Status" ||
      user.isActive === (statusFilter === "Active");
    return matchesSearch && matchesStatus;
  });

  // Pagination logic
  const indexOfLastUser = currentPage * usersPerPage;
  const indexOfFirstUser = indexOfLastUser - usersPerPage;
  const currentUsers = filteredUsers.slice(indexOfFirstUser, indexOfLastUser);

  // Handle page change
  const paginate = (pageNumber) => setCurrentPage(pageNumber);
  const [screenWidth, setScreenWidth] = useState(0);

  useEffect(() => {
    // Function to update state on resize
    const handleResize = () => setScreenWidth(window.innerWidth);
    handleResize();

    // Add event listener
    window.addEventListener("resize", handleResize);

    // Cleanup event listener on unmount
    return () => window.removeEventListener("resize", handleResize);
  }, []);
  // Function to generate pagination buttons
  const renderPagination = () => {
    const totalPages = Math.ceil(filteredUsers.length / usersPerPage);
    const maxVisiblePages = 5; // Number of visible page numbers (e.g., 1, 2, 3, ..., 10)

    // Determine which pages to show
    let startPage, endPage;
    if (totalPages <= maxVisiblePages) {
      startPage = 1;
      endPage = totalPages;
    } else if (currentPage <= Math.floor(maxVisiblePages / 2)) {
      startPage = 1;
      endPage = maxVisiblePages;
    } else if (currentPage + Math.floor(maxVisiblePages / 2) >= totalPages) {
      startPage = totalPages - maxVisiblePages + 1;
      endPage = totalPages;
    } else {
      startPage = currentPage - Math.floor(maxVisiblePages / 2);
      endPage = currentPage + Math.floor(maxVisiblePages / 2);
    }

    // Render pagination buttons
    const paginationButtons = [];
    paginationButtons.push(
      <button
        key="first"
        onClick={() => paginate(1)}
        disabled={currentPage === 1}
        className={`w-8 h-8 border rounded-l-md bg-white flex items-center justify-center text-xs ${
          currentPage === 1 ? "cursor-not-allowed opacity-50" : ""
        }`}
      >
        {`<<`}
      </button>
    );
    paginationButtons.push(
      <button
        key="prev"
        onClick={() => paginate(currentPage - 1)}
        disabled={currentPage === 1}
        className={`w-8 h-8 border bg-white flex items-center justify-center text-xs ${
          currentPage === 1 ? "cursor-not-allowed opacity-50" : ""
        }`}
      >
        {`<`}
      </button>
    );

    if (startPage > 1) {
      paginationButtons.push(
        <button
          key="page-1"
          onClick={() => paginate(1)}
          className="w-8 h-8 border rounded-md bg-white flex items-center justify-center text-xs"
        >
          1
        </button>
      );
      if (startPage > 2) {
        paginationButtons.push(
          <span
            key="ellipsis-start"
            className="w-8 h-8 border rounded-md bg-white flex items-center justify-center text-xs"
          >
            ...
          </span>
        );
      }
    }

    for (let i = startPage; i <= endPage; i++) {
      paginationButtons.push(
        <button
          key={i}
          onClick={() => paginate(i)}
          className={`w-8 h-8 border rounded-md flex items-center justify-center text-xs ${
            currentPage === i ? "bg-indigo-500 text-white" : "bg-white"
          }`}
        >
          {i}
        </button>
      );
    }

    if (endPage < totalPages) {
      if (endPage < totalPages - 1) {
        paginationButtons.push(
          <span
            key="ellipsis-end"
            className="w-8 h-8 border rounded-md bg-white flex items-center justify-center text-xs"
          >
            ...
          </span>
        );
      }
      paginationButtons.push(
        <button
          key="page-last"
          onClick={() => paginate(totalPages)}
          className="w-8 h-8 border rounded-md bg-white flex items-center justify-center text-xs"
        >
          {totalPages}
        </button>
      );
    }

    paginationButtons.push(
      <button
        key="next"
        onClick={() => paginate(currentPage + 1)}
        disabled={currentPage >= Math.ceil(filteredUsers.length / usersPerPage)}
        className={`w-8 h-8 border bg-white flex items-center justify-center text-xs ${
          currentPage >= Math.ceil(filteredUsers.length / usersPerPage)
            ? "cursor-not-allowed opacity-50"
            : ""
        }`}
      >
        {`>`}
      </button>
    );
    paginationButtons.push(
      <button
        key="last"
        onClick={() => paginate(totalPages)}
        disabled={currentPage === totalPages}
        className={`w-8 h-8 border rounded-r-md bg-white flex items-center justify-center text-xs ${
          currentPage === totalPages ? "cursor-not-allowed opacity-50" : ""
        }`}
      >
        {`>>`}
      </button>
    );

    return paginationButtons;
  };
  return (
    <div
      style={{
        backgroundColor: "#f0f4f8",
        minHeight: "100vh",
      }}
    >
      <Header title="Admin Dashboard" navigate={`/admin`} />
      <div
        style={{
          backgroundColor: "#f0f4f8",
          height: "100%",
          width: "100%",
          paddingTop: "80px",
        }}
      >
        {/* Statistics Cards */}
        <div
          className="flex justify-center gap-4 mb-4"
          style={{ marginTop: "2%" }}
        >
          <div
            className="bg-white rounded-lg shadow-md text-center cursor-pointer"
            style={{
              width: "115px",
              height: "80px",
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <h2
              style={{
                color: "#838383",
                textAlign: "center",
                fontFamily: "Inter",
                fontSize: "10px",
                fontWeight: 400,
                lineHeight: "14px",
                letterSpacing: "0.5px",
              }}
            >
              Total Users
            </h2>
            <p
              style={{
                color: "#202020",
                textAlign: "center",
                fontFamily: "Inter",
                fontSize: "16px",
                fontWeight: 600,
                lineHeight: "22px",
                letterSpacing: "0.5px",
              }}
            >
              {totalUsers}
            </p>
          </div>
          <div
            className="bg-white rounded-lg shadow-md text-center cursor-pointer"
            style={{
              width: "115px",
              height: "80px",
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <h2
              style={{
                color: "#838383",
                textAlign: "center",
                fontFamily: "Inter",
                fontSize: "10px",
                fontWeight: 400,
                lineHeight: "14px",
                letterSpacing: "0.5px",
              }}
            >
              Active Users
            </h2>
            <p
              style={{
                color: "#202020",
                textAlign: "center",
                fontFamily: "Inter",
                fontSize: "16px",
                fontWeight: 600,
                lineHeight: "22px",
                letterSpacing: "0.5px",
              }}
            >
              {activeUsers}
            </p>
          </div>
          <div
            className="bg-white rounded-lg shadow-md text-center cursor-pointer"
            style={{
              width: "115px",
              height: "80px",
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <h2
              style={{
                color: "#838383",
                textAlign: "center",
                fontFamily: "Inter",
                fontSize: "10px",
                fontWeight: 400,
                lineHeight: "14px",
                letterSpacing: "0.5px",
              }}
            >
              Inactive Users
            </h2>
            <p
              style={{
                color: "#202020",
                textAlign: "center",
                fontFamily: "Inter",
                fontSize: "16px",
                fontWeight: 600,
                lineHeight: "22px",
                letterSpacing: "0.5px",
              }}
            >
              {inactiveUsers}
            </p>
          </div>
        </div>

        {/* Search and Filter */}
        <div className="mt-2 px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center mb-8">
            <div className="relative w-full max-w-xl">
              <input
                type="text"
                placeholder="Search users..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:border-blue-500"
              />
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="absolute top-0 bottom-0 my-auto right-3 h-5 w-5 text-gray-400"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-4 py-2 ml-4 border rounded-lg focus:outline-none focus:border-blue-500"
            >
              <option value="All Status">All Status</option>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>

          {/* User Table */}
          <div
            className="w-full overflow-x-auto"
            style={{ maxWidth: screenWidth - 40 }}
          >
            <div className="min-w-max">
              <table className="w-full table-auto border-collapse divide-y divide-gray-200">
                <thead className="rounded-lg">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-white uppercase tracking-wider bg-[#4F46E5] rounded-tl-lg border-r border-gray-300">
                      User No
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-white uppercase tracking-wider bg-[#4F46E5] border-r border-gray-300">
                      User ID
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-white uppercase tracking-wider bg-[#4F46E5] border-r border-gray-300">
                      Email
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-white uppercase tracking-wider bg-[#4F46E5] border-r border-gray-300">
                      Joined Date
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-white uppercase tracking-wider bg-[#4F46E5] border-r border-gray-300">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-white uppercase tracking-wider bg-[#4F46E5] rounded-tr-lg">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {currentUsers.map((user) => (
                    <tr key={user.id}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 border-r border-gray-300">
                        {user.id}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 border-r border-gray-300">
                        {user.userId}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 border-r border-gray-300">
                        {user.email}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 border-r border-gray-300">
                        {user.createdAt}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 border-r border-gray-300">
                        <span
                          className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                            user.isActive === "Active"
                              ? "bg-green-100 text-green-800"
                              : "bg-red-100 text-red-800"
                          }`}
                        >
                          {user.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {user.role}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Pagination */}
          <div className="mt-4 flex justify-center items-center min-w-[390px]">
            <div className="flex items-center">
              <div className="inline-flex space-x-2 overflow-x-auto">
                {renderPagination()}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
