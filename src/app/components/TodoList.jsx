"use client";
import React, { useMemo, useState } from "react";
import { BiSolidEdit } from "react-icons/bi";
import { RiDeleteBin6Line } from "react-icons/ri";
import { HiMiniCheck, HiMiniXMark } from "react-icons/hi2";
import {
    useGetAllTodosQuery,
    useEditTodoMutation,
    useDeleteTodoMutation,
    useToggleTodoMutation,
} from "../redux/query/todoApi";
import FilterSearch from "./FilterSearch";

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

  const {data: todosData, isLoading, refetch} = useGetAllTodosQuery();

  const todos = useMemo(() => {
    if (!todosData?.data) return [];
    let filteredTodos = Array.isArray(todosData.data) ? todosData.data : [];

    // status filter
    if (status !== "all" && status !== "") {
      filteredTodos = filteredTodos.filter((todo) => {
        const isComplete = todo.isComplete || todo.name?.isComplete || false;
        return status === "completed" ? isComplete : !isComplete || 
               status === "pending" ? !isComplete : isComplete;
      });
    }

    // search filter
    if (search.trim() !== "") {
      const lowerSearch = search.toLowerCase();
      filteredTodos = filteredTodos.filter((todo) => {
        const title = (todo.title || todo.name?.title || "").toLowerCase();
        const description = (todo.description || todo.name?.description || "").toLowerCase();
        return title.includes(lowerSearch) || description.includes(lowerSearch);
      });
    }
    return filteredTodos;
  }, [todosData, status, search]);

  const startEdit = (todo) => {
    setEditingId(todo._id || todo.id);
    setEditTitle(todo.title || todo.name?.title || "");
    setEditDesc(todo.description || todo.name?.description || "");
  };

  const saveEdit = async (id) => {
    if (editTitle.trim()) {
      try {
        await editTodo({ 
          id,
          editData: {title: editTitle.trim(), description: editDesc.trim()},
        }).unwrap();

        setEditingId(null);
        setEditTitle("");
        setEditDesc("");
        refetch();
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
        refetch();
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
      refetch();
    } catch (error) {
      console.log("Toggle failed:", error);
    }
  };

  const formatDateTime = (dateString) => {
  if (!dateString) return "No date";
  
  try {
    const date = new Date(dateString);
    return date.toLocaleString('en-US', {
      // year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  } catch (error) {
    return "Invalid date";
  }
};

  if (isLoading) {
    return <div className="text-center py-4">Loading...</div>;
  }

  return (
    <div className="space-y-4">

      {/* Filter & Search */}
      <FilterSearch
        status={status} setStatus={setStatus}
        search={search} setSearch={setSearch}
      />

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
                          value={editTitle}
                          onChange={(e) => setEditTitle(e.target.value)}
                          className="w-full p-2 border rounded focus:outline-none focus:border-purple-500"
                        />
                      ) : (
                        <span className={completed ? "line-through text-gray-500" : ""}>
                          {title}
                        </span>
                      )}
                    </h3>
                    <p className="font-normal text-base text-gray-600 mb-2 line-clamp-2">
                      {editingId === id ? (
                        <input
                          type="text"
                          value={editDesc}
                          onChange={(e) => setEditDesc(e.target.value)}
                          className="w-full p-2 border rounded focus:outline-none focus:border-purple-500"
                        />
                      ) : (
                        <span className={completed ? "line-through text-gray-500" : ""}>
                          {description}
                        </span>
                      )}
                    </p>

                    {/* Date & Time */}
                    <div className="flex items-center gap-2 text-sm">
                      <h4 className="text-sm text-gray-500">
                        {formatDateTime(todo.updatedAt || todo.name?.createdAt)}
                      </h4>
                      .
                      <span className={completed ? "text-green-600" : "text-red-600"}>
                        {completed ? "Completed" : "Pending"}
                      </span>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    
                    {/* Edit button */}
                    {editingId === id ? (
                      <div className="flex gap-2">
                        <button
                          onClick={() => saveEdit(id)}
                          disabled={!editTitle.trim()}
                          className="p-2 text-blue-600 hover:bg-green-50 rounded-lg transition duration-200 cursor-pointer"
                        >
                          <HiMiniCheck className="w-6 h-6" />
                        </button>
                        <button onClick={cancelEdit} className="p-2 text-gray-600 hover:bg-gray-50 rounded-lg transition duration-200 cursor-pointer">
                          <HiMiniXMark className="w-6 h-6" />
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => startEdit(todo)}
                        disabled={deletingId === id || completed}
                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition duration-200 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <BiSolidEdit className="w-6 h-6" />
                      </button>
                    )}

                    {/* Delete button */}
                    {deletingId === id ? (
                      <div className="flex gap-2 bg-red-50 p-1 rounded-lg">
                        <button onClick={() => deleteTask(id)} className="p-1 text-red-600 hover:bg-red-100 rounded transition duration-200 text-sm font-medium">
                          Confirm
                        </button>
                        <button onClick={deleteCancel} className="p-1 text-gray-600 hover:bg-gray-100 rounded transition duration-200 text-sm font-medium">
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => deleteConfirm(id)}
                        disabled={editingId === id}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition duration-200"
                      >
                        <RiDeleteBin6Line className="w-6 h-6" />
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