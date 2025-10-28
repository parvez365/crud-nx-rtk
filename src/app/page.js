import TodoForm from "./components/TodoForm";
import TodoList from "./components/TodoList";

export default function Home() {
  return (
     <div className="bg-gradient-to-br from-purple-100 to-blue-100 min-h-screen py-8 px-4">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-semibold text-gray-800 mb-2">
            Todo Manager
          </h1>
        </div>
        <TodoForm />
        <TodoList />
      </div>
    </div>
    
  );
}
