import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import apiKey from "@/server/constant";

export const todoApi = createApi({
  reducerPath: "todoApi",
  baseQuery: fetchBaseQuery({ baseUrl: `${apiKey}` }),
  tagTypes: ["Todo"],
  endpoints: (builder) => ({
    getAllTodos: builder.query({
      query: () => "todos",
      providesTags: ["Todo"],
    }),
    getTodosByStatus: builder.query({
      query: (status) => `todos?status=${status}`,
      providesTags: ["Todo"],
    }),
    getTodosBySearch: builder.query({
      query: (search) => `todos?search=${search}`,
      providesTags: ["Todo"],
    }),
    addTodo: builder.mutation({
      query: (addData) => ({
        url: "todos",
        method: "POST",
        headers: { "content-type": "application/json" },
        body: addData,
      }),
      invalidatesTags: ["Todo"],
    }),
    editTodo: builder.mutation({
      query: ({ id, editData }) => ({
        url: `todos/${id}`,
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: editData,
      }),
      invalidatesTags: ["Todo"],
    }),
    deleteTodo: builder.mutation({
      query: (id) => ({
        url: `todos/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Todo"],
    }),
    toggleTodo: builder.mutation({
      query: (id, completed) => ({
        url: `todos/toggle/status/${id}`,
        method: "PATCH",
        body: !completed
      }),
      invalidatesTags: ["Todo"],
    }),
    
  }),
});

export const {
  useGetAllTodosQuery,
  useGetTodosByStatusQuery,
  useGetTodosBySearchQuery,
  useAddTodoMutation,
  useEditTodoMutation,
  useDeleteTodoMutation,
  useToggleTodoMutation,
} = todoApi;
