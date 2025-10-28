"use client";
import React, { useEffect, useMemo, useState } from "react";
import { useEditTodoMutation,
         useDeleteTodoMutation,
         useToggleTodoMutation,
         useGetTodosBySearchQuery,
         useGetTodosByStatusQuery
        } from "../redux/query/todoApi";

const TodoList = () => {
  const [status, setStatus] = useState("all");
  const [search, setSearch] = useState("");

  const [editTitle, setEditTitle] = useState("");
  const [editDesc, setEditDesc] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const [editTodo] = useEditTodoMutation();
  const [deleteTodo] = useDeleteTodoMutation();
  const [toggleTodo] = useToggleTodoMutation();

  // Search Issue
  const {data: statusData,
         isLoading: statusLoading,
         refetch: refetchStatus
        } = useGetTodosByStatusQuery(status,  {
              skip: status === "all" && search !== "",
            });

  const {data: searchData,
         isLoading: searchLoading,
         refetch: refetchSearch
        } = useGetTodosBySearchQuery(search, {
              skip: search === "",
            });

  const todos = useMemo(() => {
    if (search) {
      return searchData?.data || searchData || [];
    } else if (status === "all") {
      return statusData?.data || statusData || [];
    } else {
      return statusData?.data || statusData || [];
    }
  }, [search, status, searchData, statusData]);          

  useEffect(() => {
    if (search === "") refetchStatus();
  }, [search, refetchStatus]);

  useEffect(() => {
    if (search !== "") refetchSearch();
  }, [search, refetchSearch]);

  const handleStatusChange = (newStatus) => {
    setStatus(newStatus);
    if (search !== "") {
      setSearch("");
    }
  };

  const handleSearchChange = (value) => {
    setSearch(value);
  };

  const refetchData = () => {
    search ? refetchSearch() : refetchStatus()
  };

  const startEdit = (todo) => {
    setEditingId(todo._id || todo.id);
    setEditTitle(todo.title || todo.name?.title || "");
    setEditDesc(todo.description || todo.name?.description || "");
  };

  const saveEdit = async (id) => {
    if (editTitle.trim()) {
      try {
        await editTodo({id,
          editData: {
            title: editTitle.trim(),
            description: editDesc.trim(),
          },
        }).unwrap();

        setEditingId(null);
        setEditTitle("");
        setEditDesc("");
        refetchData()
      } catch (error) {
        console.log("Edit error:", error);
      }
    }
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditTitle("");
    setEditDesc("");
  };

  const deleteTask = async (id) => {
    try {
      await deleteTodo(id).unwrap();
        setDeletingId(null);
        refetchData()
    } catch (error) {
      console.log("Delete error:", error);
    }
  };

  const deleteConfirm = (id) => {
    setDeletingId(id);
  };

  const deleteCancel = () => {
    setDeletingId(null);
  };

  const toggleTask = async (id) => {
    try {
      await toggleTodo(id).unwrap();
      refetchData()
    } catch (error) {
      console.log("Toggle failed:", error);
    }
  };

  if (statusLoading || searchLoading) {
    return <div className="text-center py-4">Loading...</div>;
  }

  return (
    <div className="space-y-4">
      {/* Search */}
      <div className="relative">
        <input
          id="search"
          type="text"
          value={search}
          onChange={(e) => handleSearchChange(e.target.value)}
          placeholder=""
          className="w-full px-4 py-3 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent peer"
        />
        <label
          htmlFor="search"
          className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 transition-all duration-200 ease-linear pointer-events-none peer-placeholder-shown:text-base peer-focus:text-sm peer-focus:-top-0 peer-focus:left-4 peer-focus:bg-white peer-focus:px-2 peer-focus:text-gray-600"
        >
          Search todos...
        </label>
      </div>

      {/* Filters */}
      <div className="flex gap-4">
        {["all", "completed", "pending"].map((filter) => (
          <button
            key={filter}
            onClick={() => handleStatusChange(filter)}
            className={`px-4 py-2 border rounded ${ 
              status === filter
                ? "bg-purple-500 text-white border-purple-500"
                : "bg-white text-gray-700 border-gray-300 hover:bg-gray-50 cursor-pointer"
              }`
            }
          >
            {filter.charAt(0).toUpperCase() + filter.slice(1)}
          </button>
        ))}
      </div>

      {/* Todo List */}
      <div className="space-y-3">
        {!todos || todos.length === 0 ? (
          <p className="text-center text-gray-500">
            {search ? "No todos found matching your search" : "No todos found"}
          </p>
        ) : (
          todos.map((todo) => {
            const id = todo._id || todo.id || "";
            const title = todo.title || todo.name?.title || "No Title";
            const description = todo.description || todo.name?.description || "";
            const completed = todo.isComplete || todo.name?.isComplete || false;

            return (
              <div key={id} className="p-4 bg-white rounded-lg shadow">
                <div className="flex items-start gap-3">
                  {/* Checkbox */}
                  <div className="inline-flex items-center mt-1">
                    <input
                      type="checkbox"
                      checked={completed}
                      onChange={() => toggleTask(id)}
                      className="w-5 h-5 rounded border-gray-300 cursor-pointer"
                    />
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <h3 className="font-medium text-base text-gray-800 mb-1">
                      {editingId === id ? (
                        <input
                          type="text"
                          placeholder="Title"
                          value={editTitle}
                          onChange={(e) => setEditTitle(e.target.value)}
                          className="w-full p-2 border rounded focus:outline-none focus:border-purple-500"
                        />
                      ) : (
                        <span
                          className={
                            completed ? "line-through text-gray-500" : ""
                          }
                        >
                          {title}
                        </span>
                      )}
                    </h3>
                    <p className="font-normal text-sm text-gray-600 mb-2 line-clamp-2">
                      {editingId === id ? (
                        <input
                          type="text"
                          placeholder="Description"
                          value={editDesc}
                          onChange={(e) => setEditDesc(e.target.value)}
                          className="w-full p-2 border rounded focus:outline-none focus:border-purple-500"
                        />
                      ) : (
                        <span
                          className={
                            completed ? "line-through text-gray-500" : ""
                          }
                        >
                          {description}
                        </span>
                      )}
                    </p>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2">
                    {editingId === id ? (
                      <div className="flex gap-2">
                        <button
                          onClick={() => saveEdit(id)}
                          disabled={!editTitle.trim()}
                          className="p-2 text-blue-600 hover:bg-green-50 rounded-lg transition duration-200 cursor-pointer"
                        >
                          <svg
                            className="w-5 h-5"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M5 13l4 4L19 7"
                            />
                          </svg>
                        </button>
                        <button
                          onClick={cancelEdit}
                          className="p-2 text-gray-600 hover:bg-gray-50 rounded-lg transition duration-200 cursor-pointer"
                        >
                          <svg
                            className="w-5 h-5"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M6 18L18 6M6 6l12 12"
                            />
                          </svg>
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => startEdit(todo)}
                        disabled={deletingId === id || completed}
                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition duration-200 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <svg
                          className="w-5 h-5"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                          />
                        </svg>
                      </button>
                    )}

                    {deletingId === id ? (
                      <div className="flex gap-2 bg-red-50 p-1 rounded-lg">
                        <button
                          onClick={() => deleteTask(id)}
                          className="p-1 text-red-600 hover:bg-red-100 rounded transition duration-200 text-sm font-medium"
                        >
                          Confirm
                        </button>
                        <button
                          onClick={deleteCancel}
                          className="p-1 text-gray-600 hover:bg-gray-100 rounded transition duration-200 text-sm font-medium"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => deleteConfirm(id)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition duration-200"
                        disabled={editingId === id}
                      >
                        <svg
                          className="w-5 h-5"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                          />
                        </svg>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default TodoList;
