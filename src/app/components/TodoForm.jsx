"use client";
import React, { useEffect, useState } from "react";
import { useAddTodoMutation } from "../redux/query/todoApi";

const TodoForm = () => {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [success, setSuccess] = useState(false);

  const [addTodo, { data, isError}] = useAddTodoMutation();

  useEffect(() => {
    if (data && !isError) {
      setSuccess(true);
      setTimeout(() => {setSuccess(false)}, 2000);
    }
  }, [data, isError]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    try { 
      await addTodo({
        title: title.trim(),
        description: description.trim(),
      })
      setTitle("");
      setDescription("");
    } catch (error) {
      console.error("Failed to add todo:", error);
    }
  };

  const isDisabled = !title.trim() || !description.trim();

  return (
    <div className=" p-6 mb-6 bg-white rounded-lg shadow-lg">
      <form className="space-y-4 relative"  onSubmit={handleSubmit}>
        <div className="relative">
          <input
            id="title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent peer"
          />
          <label 
            htmlFor="title" 
            className={`absolute left-4 transition-all duration-200 ease-linear pointer-events-none
              ${title ? 
                  "top-2 text-sm leading-1.5 text-gray-600 bg-white px-2 -translate-y-2.5" : 
                  "top-3.5 text-gray-400 peer-focus:top-2 peer-focus:text-sm peer-focus:leading-1.5 peer-focus:text-gray-600 peer-focus:bg-white peer-focus:px-2 peer-focus:-translate-y-2.5"
              }`}
          >
            Todo title
          </label>
        </div>

        <div className="relative">
          <textarea
            id="description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none peer"
          />
          <label 
            htmlFor="description" 
            className={`absolute left-4 transition-all duration-200 ease-linear pointer-events-none
              ${description ? 
                  "top-2 text-sm leading-1.5 text-gray-600 bg-white px-2 -translate-y-2.5" : 
                  "top-3.5 text-gray-400 peer-focus:top-2 peer-focus:text-sm peer-focus:leading-1.5 peer-focus:text-gray-600 peer-focus:bg-white peer-focus:px-2 peer-focus:-translate-y-2.5"
              }`}
          >
            Todo description
          </label>
        </div>

        {success && (
          <div className="absolute bottom-8.5 left-1.5 px-3 bg-green-600 text-sm font-medium text-white">
            Todo Added Successfully...!
          </div>
        )}

        <button
          type="submit"
          disabled={isDisabled}
          className={`w-full text-white font-semibold py-3 px-6 rounded-lg transition duration-200 
            ${isDisabled ? 
                "bg-gray-400 cursor-not-allowed" : 
                "bg-purple-600 hover:bg-purple-700 cursor-pointer"
            }`}
        >
            Add Todo
        </button>
      </form>
    </div>
  );
};

export default TodoForm;